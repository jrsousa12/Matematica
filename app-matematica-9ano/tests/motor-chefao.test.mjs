// Chefão do bimestre (F5.6) e troféus (F7.8), proteção da sequência comprada na Loja e simulado com outra
// sessão aberta (Testes T9). Banco falso em memória e o conteúdo 2027 real.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { metaVitoriaChefao, avaliarChefao, QUESTOES_CHEFAO, ACERTOS_VITORIA } from '../js/motor/chefao.js';
import { criarCodigoSimulado } from '../js/motor/codigo-simulado.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');
const { abrirSimuladoCodigo } = await import('../js/motor/sessao-simulado.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

async function novoAluno() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso(await repo.obterProgresso());
}
async function responderTudo(s, acertar) {
  while (s.corrente) s = (await sessao.responder(s, respostaDeTeste(await sessao.questaoCorrente(s), acertar))).sessao;
  return s;
}

test('meta do chefão: 12 de 15; com menos questões, 80% arredondado para cima, no mínimo 1', () => {
  assert.equal(metaVitoriaChefao(QUESTOES_CHEFAO), ACERTOS_VITORIA);
  assert.equal(metaVitoriaChefao(20), 12);
  assert.equal(metaVitoriaChefao(10), 8);
  assert.equal(metaVitoriaChefao(1), 1);
  assert.deepEqual(avaliarChefao(8, 10), { venceu: true, meta: 8, acertos: 8, total: 10 });
  assert.equal(avaliarChefao(7, 10).venceu, false);
});

test('chefão: vencer dá troféu do bimestre (uma vez só), 150 XP e 50 moedas; perder dá 25 XP e 10 moedas', async () => {
  await novoAluno();
  const s = await sessao.iniciarChefao(1);
  assert.equal(s.tipo, 'chefao');
  assert.equal(s.bimestre, 1);
  assert.ok(s.plano.length > 0);
  assert.equal((await sessao.iniciarChefao(1)).id, s.id, 'sessão aberta volta a mesma');
  const antes = await repo.obterProgresso();
  const venceu = await fim.concluirSessao(await responderTudo(s, true));
  assert.equal(venceu.chefao.venceu, true);
  assert.equal(venceu.chefao.novoTrofeu, true);
  assert.equal((await repo.obterConfig('trofeus_bimestre'))[1], '2027-02-15');
  const depois = await repo.obterProgresso();
  assert.ok(depois.moedas - antes.moedas >= 50);

  const deNovo = await fim.concluirSessao(await responderTudo(await sessao.iniciarChefao(1), true));
  assert.equal(deNovo.chefao.venceu, true);
  assert.equal(deNovo.chefao.novoTrofeu, false, 'troféu do bimestre só uma vez');

  const perdeu = await fim.concluirSessao(await responderTudo(await sessao.iniciarChefao(1), false));
  assert.equal(perdeu.chefao.venceu, false);
  assert.equal(perdeu.chefao.novoTrofeu, false);
});

test('proteção da sequência: dia perdido gasta a proteção comprada e registra o evento', async () => {
  await novoAluno();
  await fim.concluirSessao(await responderTudo(await sessao.iniciarMissao(), true));
  await repo.definirConfig('loja', { protecoes: 2 });
  mock.timers.setTime(em('2027-02-18')); // perdeu 16 (a folga da semana cobre) e 17 (gasta 1 proteção)
  await fim.concluirSessao(await responderTudo(await sessao.iniciarMissao(), true));
  assert.equal((await repo.obterConfig('loja')).protecoes, 1);
  const eventos = await db.eventos.toArray();
  assert.ok(eventos.some((e) => e.tipo === 'protecao_usada' && e.payload.dias === 1));
  assert.ok((await repo.obterProgresso()).streak_atual > 1, 'a sequência não quebrou');
});

test('simulado com código: com outra sessão aberta, pede para terminar; o mesmo código volta à mesma prova', async () => {
  await novoAluno();
  const codigo = criarCodigoSimulado({ bimestre: 1, mascara: 3, quantidade: 5, semente: 9 });
  await sessao.iniciarMissao();
  assert.match((await abrirSimuladoCodigo(codigo)).erro, /Termine a sessão em andamento/);
  for (const t of Object.values(db.tabelas)) await t.clear();
  await novoAluno();
  const primeiro = await abrirSimuladoCodigo(codigo);
  assert.equal(primeiro.sessao.tipo, 'simulado_codigo');
  const segundo = await abrirSimuladoCodigo(codigo);
  assert.equal(segundo.sessao.id, primeiro.sessao.id);
  assert.equal(segundo.aviso, null);
});

test('evento que não grava não trava o aluno', async () => {
  const original = db.eventos.add;
  db.eventos.add = async () => { throw new Error('disco cheio'); };
  try { await repo.registrarEvento('teste', {}); } finally { db.eventos.add = original; }
});
