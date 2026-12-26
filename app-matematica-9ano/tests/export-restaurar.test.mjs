// Exportação 2.0 de verdade e troca de celular: o arquivo do app passa no validador do painel e, restaurado
// num celular vazio, devolve o aluno ao ponto em que estava. Banco falso em memória e conteúdo 2027 real.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { validarSnapshot } from '../../painel-professor-9ano/js/import/validator.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const hab = await import('../js/db/hab-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');
const snap = await import('../js/export/snapshot.js');
const { lerExportacao, paraBanco } = await import('../js/export/restaurar-2.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

const resposta = respostaDeTeste; // responde todos os tipos, inclusive os da Etapa 6

async function alunoComHistorico() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await db.meta.put({ key: 'app_version', value: '1.4.0' });
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01T08:00:00-03:00' });
  await repo.salvarProgresso(await repo.obterProgresso());
  let s = await sessao.iniciarMissao();
  for (let i = 0; s.corrente; i++) s = (await sessao.responder(s, resposta(await sessao.questaoCorrente(s), i !== 2))).sessao;
  await fim.concluirSessao(s);
}

test('o arquivo exportado pelo app é um 2.1 válido para o painel', async () => {
  await alunoComHistorico();
  const s = await snap.gerarSnapshot();
  assert.equal(s.schema_version, '2.1');
  assert.equal(s.respostas.length, 8);
  assert.ok(s.respostas.every((r) => r.habilidade && r.tipo && r.origem && r.resposta != null));
  assert.equal(s.sessoes[0].tipo, 'missao');
  assert.equal(s.progresso.habilidade_atual, '9N1.5');
  assert.equal(s.revisao.length, 1);
  assert.equal(s.liberacao.origem, 'calendario');
  assert.ok(s.liberacao.habilidades.length >= 8);
  const v = validarSnapshot(snap.serializar(s), { turma_codigo: '9A-2027', agora: new Date('2027-02-16T12:00:00-03:00') });
  assert.equal(v.ok, true, (v.erros || []).join(' | '));
  assert.match(snap.nomeArquivo(s), /^9A-2027_K7Q2M9_2027-02-15\.json$/);
});

test('troca de celular: restaurar o arquivo devolve progresso, domínio e revisão', async () => {
  await alunoComHistorico();
  const antes = await snap.gerarSnapshot();
  const texto = snap.serializar(antes);
  for (const t of Object.values(db.tabelas)) await t.clear(); // celular novo, vazio
  await carregarConteudo2027(db);
  const lido = lerExportacao(texto);
  assert.equal(lido.ok, true);
  await hab.restaurarProgresso(paraBanco(lido.snapshot, await hab.listarHabilidades()));
  const depois = await snap.gerarSnapshot();
  for (const campo of ['perfil', 'sessoes', 'respostas', 'dominio_habilidade', 'revisao', 'badges']) {
    assert.deepEqual(depois[campo], antes[campo], campo);
  }
  assert.equal(depois.progresso.xp_total, antes.progresso.xp_total);
  assert.equal(depois.progresso.streak_atual, 1);
  assert.equal(await repo.obterSessaoAtual(), null);
  mock.timers.setTime(em('2027-02-16')); // e segue de onde parou: a revisão do erro volta no dia seguinte
  const m = await sessao.iniciarMissao();
  assert.equal(m.plano.filter((i) => i.origem === 'revisao').length, 1);
});

test('restaurar mantém a diagnóstica já feita', async () => {
  await alunoComHistorico();
  await repo.definirConfig('diagnostica_feita', { 1: '2027-02-15' });
  await db.sessoes.put({ id: 'sd', data: '2027-02-15T09:00:00-03:00', tipo: 'diagnostica', habilidades: ['9N1.5'], questoes_ids: [], xp_ganho: 30, acertos: 1, total: 2 });
  const texto = snap.serializar(await snap.gerarSnapshot());
  const lido = lerExportacao(texto);
  const reg = paraBanco(lido.snapshot, await hab.listarHabilidades());
  assert.deepEqual(reg.config.diagnostica_feita, { 1: '2027-02-15' });
});

test('mensagens claras para arquivo ruim', () => {
  assert.match(lerExportacao('{nao é json').erro, /não é válido/);
  assert.match(lerExportacao('{"a":1}').erro, /não é um arquivo de progresso/);
  assert.match(lerExportacao('{"schema_version":"1.0"}').erro, /versão antiga do app \(1\.0\)/);
  assert.match(lerExportacao('{"schema_version":"2.0","perfil":{}}').erro, /incompleto/);
  assert.equal(lerExportacao('').ok, false);
});

test('desafios (P6c): vão no arquivo, passam no validador do painel e voltam na troca de celular', async () => {
  await alunoComHistorico();
  const desafios = await import('../js/db/desafio-repo.js');
  const { criarCodigoDesafio, lerCodigoDesafio } = await import('../js/motor/desafio.js');
  assert.equal('desafios' in (await snap.gerarSnapshot()), false);
  const lido = lerCodigoDesafio(criarCodigoDesafio({ bimestre: 1, mascara: 3, quantidade: 10, semente: 5 }));
  await desafios.abrirDesafio(lido);
  await desafios.gravarTentativa(lido.codigo, { acertos: 6, total: 10 });
  await desafios.gravarTentativa(lido.codigo, { acertos: 9, total: 10 });
  const antes = await snap.gerarSnapshot();
  assert.deepEqual(antes.desafios, [{ codigo: lido.codigo, bimestre: 1, tentativas: [
    { acertos: 6, total: 10, dia: '2027-02-15' }, { acertos: 9, total: 10, dia: '2027-02-15' }] }]);
  const v = validarSnapshot(snap.serializar(antes), { turma_codigo: '9A-2027', agora: new Date('2027-02-16T12:00:00-03:00') });
  assert.equal(v.ok, true, (v.erros || []).join(' | '));
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await hab.restaurarProgresso(paraBanco(lerExportacao(snap.serializar(antes)).snapshot, await hab.listarHabilidades()));
  assert.deepEqual((await snap.gerarSnapshot()).desafios, antes.desafios);
  assert.equal((await desafios.obterDesafio(lido.codigo)).tentativas.length, 2);
});

test('arquivo adulterado (texto onde o app mostra número ou medalha) não é restaurado', () => {
  const base = { schema_version: '2.0', turma_codigo: '9A', perfil: { nome: 'A', ra: '1' }, progresso: { xp_total: 10, habilidade_atual: '9N1.1' },
    sessoes: [{ xp_ganho: 5, acertos: 1, total: 2 }], respostas: [], dominio_habilidade: [{ medalha: 'ouro' }, { medalha: null }], badges: [] };
  assert.equal(lerExportacao(JSON.stringify(base)).ok, true);
  const mau = '<img src=x onerror=alert(1)>';
  for (const estraga of [(s) => { s.progresso.moedas = mau; }, (s) => { s.sessoes[0].total = mau; },
    (s) => { s.export_log = { total_exportacoes: mau }; }, (s) => { s.dominio_habilidade[0].medalha = mau; }]) {
    const s = structuredClone(base); estraga(s);
    assert.match(lerExportacao(JSON.stringify(s)).erro, /foi alterado/);
  }
});
