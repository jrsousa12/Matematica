// Desafio do bimestre no app (P6d): código D- → tentativa como sessão "desafio_bimestre", fim da tentativa,
// venceu, faltou, fim das tentativas, prazo e outra sessão aberta. Banco falso em memória e o conteúdo 2027 real.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { criarCodigoDesafio } from '../js/motor/desafio.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');
const dz = await import('../js/motor/sessao-desafio.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const codigo = criarCodigoDesafio({ bimestre: 1, mascara: 3, quantidade: 10, semente: 5 });
const outro = criarCodigoDesafio({ bimestre: 1, mascara: 1, quantidade: 5, semente: 9 });

test.beforeEach(async () => {
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-10') });
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso(await repo.obterProgresso());
});
test.afterEach(() => mock.timers.reset());

// Faz uma tentativa inteira acertando `certas` questões e conclui.
async function tentativa(cod, certas) {
  let { sessao: s } = await dz.iniciarTentativa(cod);
  let n = 0;
  while (s.corrente) {
    const q = await sessao.questaoCorrente(s);
    s = (await sessao.responder(s, respostaDeTeste(q, n++ < certas))).sessao;
  }
  return fim.concluirSessao(s);
}

test('reconhece o código D- e recusa o que não é código', async () => {
  assert.equal(dz.ehDesafio(' d-7qk2'), true);
  assert.equal(dz.ehDesafio('S-7QK2-M9PA'), false);
  assert.match((await dz.situacaoDesafio('D-0000')).erro, /não reconhecido/);
  assert.match((await dz.iniciarTentativa('qualquer')).erro, /não reconhecido/);
});

test('desafio novo: pode tentar; a tentativa é uma sessão sem correção, sem XP e sem moedas, que retoma', async () => {
  const s0 = await dz.situacaoDesafio(codigo);
  assert.deepEqual([s0.estado, s0.tentativa, s0.restantes, s0.quantidade, s0.fim], ['pode', 1, 3, 10, null]);
  const { sessao: s } = await dz.iniciarTentativa(codigo);
  assert.deepEqual([s.tipo, s.codigo, s.bimestre, s.tentativa, s.plano.length], ['desafio_bimestre', codigo, 1, 1, 10]);
  assert.equal(sessao.semCorrecao(s), true);
  const r = await sessao.responder(s, respostaDeTeste(await sessao.questaoCorrente(s), true));
  assert.deepEqual([r.xp, r.sessao.moedas_ganhas], [0, 0]);
  assert.equal((await dz.iniciarTentativa(codigo)).sessao.id, s.id, 'continua a mesma tentativa');
  const s1 = await dz.situacaoDesafio(codigo);
  assert.deepEqual([s1.estado, s1.emAndamento, s1.tentativa], ['pode', true, 1]);
  const ocupado = await dz.situacaoDesafio(outro);
  assert.equal(ocupado.estado, 'ocupado');
  assert.match((await dz.iniciarTentativa(outro)).erro, /não pode ser feito agora/);
});

test('faltou pouco: grava a tentativa, mostra as erradas e deixa a próxima com questões novas', async () => {
  const xpAntes = (await repo.obterProgresso()).xp;
  const r = await tentativa(codigo, 7);
  assert.deepEqual([r.acertos, r.total, r.xp, r.moedas], [7, 10, 0, 0]);
  assert.equal((await repo.obterProgresso()).xp, xpAntes);
  assert.deepEqual([r.desafio.venceu, r.desafio.restantes, r.desafio.prazo, r.desafio.treinadas, r.desafio.tentativa], [false, 2, true, 10, 1]);
  assert.equal(r.simulado.erradas.length, 3);
  const abertos = await dz.desafiosAbertos();
  assert.deepEqual(abertos.map((d) => [d.codigo, d.feitas, d.tentativa, d.melhor, d.perto]), [[codigo, 1, 2, 0.7, false]]);
  const primeira = (await repo.listarSessoes()).find((x) => x.tipo === 'desafio_bimestre').questoes_ids;
  const { sessao: s2 } = await dz.iniciarTentativa(codigo);
  assert.equal(s2.tentativa, 2);
  assert.equal(s2.plano.filter((i) => primeira.includes(i.questao_id)).length, 0, 'questões novas na 2ª tentativa');
});

test('venceu: 80% libera o par, o desafio sai da lista e não abre outra tentativa', async () => {
  await tentativa(codigo, 5);
  const r = await tentativa(codigo, 8);
  assert.deepEqual([r.desafio.venceu, r.desafio.melhor, r.desafio.tentativas.length], [true, 0.8, 2]);
  const s = await dz.situacaoDesafio(codigo);
  assert.deepEqual([s.estado, s.vitoria.acertos, s.vitoria.dia], ['venceu', 8, '2027-03-10']);
  assert.deepEqual(await dz.desafiosAbertos(), []);
  assert.match((await dz.iniciarTentativa(codigo)).erro, /não pode/);
});

test('três tentativas sem 80%: acabou, com a melhor nota', async () => {
  for (const certas of [3, 7, 6]) await tentativa(codigo, certas);
  const s = await dz.situacaoDesafio(codigo);
  assert.deepEqual([s.estado, s.restantes, s.melhor], ['acabou', 0, 0.7]);
  assert.deepEqual(await dz.desafiosAbertos(), []);
});

test('prazo: perto da prova marca o aviso; depois da prova o desafio fecha', async () => {
  await repo.definirConfig('calendario', { provas: [{ bimestre: 1, data: '2027-03-15' }] });
  await tentativa(codigo, 2);
  const [d] = await dz.desafiosAbertos();
  assert.deepEqual([d.fim, d.perto], ['2027-03-15', true]);
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-16') });
  assert.equal((await dz.situacaoDesafio(codigo)).estado, 'prazo');
  assert.equal((await dz.situacaoDesafio(outro)).estado, 'prazo', 'nem o que nunca foi aberto começa');
  assert.deepEqual(await dz.desafiosAbertos(), []);
});

test('tentativa que acaba depois do prazo: a nota vale, mas não sobra próxima', async () => {
  await repo.definirConfig('calendario', { provas: [{ bimestre: 1, data: '2027-03-10' }] });
  let { sessao: s } = await dz.iniciarTentativa(codigo);
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-11') });
  assert.equal((await dz.situacaoDesafio(codigo)).estado, 'pode', 'a tentativa aberta continua');
  while (s.corrente) s = (await sessao.responder(s, respostaDeTeste(await sessao.questaoCorrente(s), false))).sessao;
  const r = await fim.concluirSessao(s);
  assert.deepEqual([r.desafio.prazo, r.desafio.restantes], [false, 2]);
});

test('sem questões no app para o código: avisa e não abre nada', async () => {
  await db.questoes_hab.clear();
  const r = await dz.iniciarTentativa(codigo);
  assert.match(r.erro, /ainda não tem questões/);
  assert.equal(await repo.obterSessaoAtual(), null);
  assert.deepEqual(await dz.desafiosAbertos(), []);
});
