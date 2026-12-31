// Missões do dia guardadas e contadas (P5b): config "missoes_dia" com banco falso e o conteúdo 2027 real.
// Confere o sorteio na 1ª vez do dia, a contagem nos pontos do app (resposta, erro do caderno, missão, relâmpago,
// estudo) e que nada conta no chefão (prova sem correção na hora, como a diagnóstica e o simulado).
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const hab = await import('../js/db/hab-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');
const { iniciarRelampago } = await import('../js/motor/sessao-relampago.js');
const missoes = await import('../js/db/missoes-repo.js');
const { contexto } = await import('../js/motor/missoes-dia.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const guardado = () => repo.obterConfig('missoes_dia');

async function novoAluno(desde) {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db, desde);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso(await repo.obterProgresso());
}
async function responderTudo(s, acertar = () => true) {
  for (let i = 0; i < 40 && s.corrente; i++) {
    const q = await sessao.questaoCorrente(s);
    s = (await sessao.responder(s, respostaDeTeste(q, acertar(i)))).sessao;
  }
  return s;
}

test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

test('contexto: o que o aluno consegue fazer hoje sai do estado e das lições', async () => {
  await novoAluno();
  const estado = await hab.carregarEstado();
  const ctx = contexto(estado, await hab.listarLicoesHab());
  assert.deepEqual(ctx, { semLiberacao: false, podeMissao: true, errosNoCaderno: 0, temEstudo: true, podeRelampago: true, podeContas: true });
  const vazio = contexto({ ...estado, liberadas: [] });
  assert.deepEqual(vazio, { semLiberacao: true, podeMissao: false, errosNoCaderno: 0, temEstudo: false, podeRelampago: false, podeContas: true });
});

test('1ª vez do dia sorteia e grava; no mesmo dia devolve o mesmo; no dia seguinte sorteia de novo', async () => {
  await novoAluno();
  const a = await missoes.obterMissoesHoje();
  assert.equal(a.lista.length, 3);
  assert.equal(a.cumpridas, 0);
  assert.equal(a.lista.some((m) => m.id === 'erros'), false); // caderno vazio
  const g = await guardado();
  assert.equal(g.dia, '2027-02-15');
  assert.deepEqual((await missoes.obterMissoesHoje()).lista, a.lista);
  mock.timers.setTime(em('2027-02-16'));
  await missoes.obterMissoesHoje();
  assert.equal((await guardado()).dia, '2027-02-16');
});

test('sem nada liberado, só sobram as missões que não dependem de habilidade aberta', async () => {
  await novoAluno('2099-01-01');
  const r = await missoes.obterMissoesHoje();
  assert.deepEqual(r.lista.map((m) => m.id), ['contas']); // aberta desde o primeiro dia
  assert.equal(r.todas, false);
});

test('missão da trilha: cada resposta conta na corrida de acertos e o fim conta a missão', async () => {
  await novoAluno();
  await missoes.obterMissoesHoje();
  const s = await responderTudo(await sessao.iniciarMissao(), (i) => i !== 2); // erra a 3ª: corrida de 5
  await fim.concluirSessao(s);
  const c = (await guardado()).contagem;
  assert.equal(c.trilha, 1);
  assert.equal(c.seguidas, 5);
  assert.equal(c.atual, 5);
});

test('o evento conta mesmo sem abrir a Início antes (sorteio na hora) e revisar erro do caderno conta', async () => {
  await novoAluno();
  const s1 = await responderTudo(await sessao.iniciarMissao(), () => false); // 8 erros vão ao caderno
  await fim.concluirSessao(s1);
  mock.timers.setTime(em('2027-02-16'));
  await repo.definirConfig('missoes_dia', null);
  const t = await sessao.iniciarTreinoErros();
  const s2 = await sessao.responder(t, respostaDeTeste(await sessao.questaoCorrente(t), true));
  const g = await guardado();
  assert.equal(g.dia, '2027-02-16');
  assert.equal(g.contagem.erros, 1);
  assert.equal(g.contagem.seguidas, 1);
  assert.ok(s2.correta);
});

test('relâmpago conta ao terminar; durante, as respostas não entram na corrida', async () => {
  await novoAluno();
  const s = await responderTudo(await iniciarRelampago(), () => true);
  assert.equal((await guardado())?.contagem.seguidas ?? 0, 0);
  await fim.concluirSessao(s);
  assert.equal((await guardado()).contagem.relampago, 1);
});

test('chefão não conta nada; estudo soma pelo contador', async () => {
  await novoAluno();
  const d = await responderTudo(await sessao.iniciarChefao(1));
  await fim.concluirSessao(d);
  const c = (await guardado())?.contagem;
  assert.equal(c?.seguidas ?? 0, 0);
  assert.equal(c?.trilha ?? 0, 0);
  const r = await missoes.contarMissao({ tipo: 'estudo' }, { tipo: 'estudo' });
  assert.equal((await guardado()).contagem.estudo, 2);
  assert.equal(r.lista.length, 3);
});
