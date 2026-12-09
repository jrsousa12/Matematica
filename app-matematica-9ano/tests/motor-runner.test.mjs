// Testes de session-runner e resumos com banco falso em memoria e conteudo real do app.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const runner = await import('../js/motor/session-runner.js');
const resumos = await import('../js/motor/resumos.js');

const quando = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const LETRAS = 'ABCD';

async function novoAluno(diaInicio = '2026-02-16') {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo(db);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2026', criado_em: diaInicio });
  const p = await repo.obterProgresso();
  await repo.salvarProgresso({ ...p, bloco_inicio: diaInicio });
}

// Responde a sessao inteira; acertar(i) diz se o item i deve estar certo.
async function responderTudo(sessao, acertar = () => true) {
  let s = sessao;
  for (let i = 0; i < 10 && s.corrente; i++) {
    const q = await runner.questaoCorrente(s);
    const certa = LETRAS.indexOf(q.correta);
    const r = await runner.responder(s, acertar(i) ? certa : (certa + 1) % 4);
    s = r.sessao;
  }
  return s;
}

test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: quando('2026-02-16') }));
test.afterEach(() => mock.timers.reset());

test('missão do 1º dia: 5 questões do bloco novo, XP, streak e badges', async () => {
  await novoAluno();
  await runner.rotinaDiaria();
  const sessao = await runner.iniciarMissao();
  assert.deepEqual(sessao.fontes, ['atual', 'atual', 'atual', 'atual', 'atual']);
  const fim = await responderTudo(sessao);
  assert.equal(runner.sessaoTerminada(fim), true);
  const r = await runner.concluirSessao(fim);
  assert.equal(r.acertos, 5);
  assert.equal(r.total, 5);
  assert.equal(r.streak, 1);
  assert.equal(r.xp, 5 * 10 + 20 + 5); // acertos + missão + bônus de streak (1 x 5)
  assert.ok(r.badges.includes('primeiro_passo') && r.badges.includes('pratica_perfeita'));
  assert.equal((await repo.listarSessoes()).length, 1);
  assert.equal((await repo.listarRespostas()).length, 5);
  assert.equal(await repo.obterSessaoAtual(), null);
  const dom = (await repo.listarDominio()).find((d) => d.bloco_id === 1);
  assert.deepEqual([dom.total, dom.percentual], [5, 100]);
});

test('retomada: reabrir a missão devolve a mesma sessão, na questão em que parou', async () => {
  await novoAluno();
  const sessao = await runner.iniciarMissao();
  const q = await runner.questaoCorrente(sessao);
  await runner.responder(sessao, LETRAS.indexOf(q.correta));
  const retomada = await runner.iniciarMissao();
  assert.equal(retomada.id, sessao.id);
  assert.equal(retomada.itens.length, 1);
  assert.ok(retomada.corrente);
});

test('erro: dá 2 XP de participação e coloca a questão na fila de revisão em +3 dias', async () => {
  await novoAluno();
  const sessao = await runner.iniciarMissao();
  const q = await runner.questaoCorrente(sessao);
  const errada = LETRAS[(LETRAS.indexOf(q.correta) + 1) % 4];
  const r = await runner.responder(sessao, LETRAS.indexOf(errada));
  assert.equal(r.correta, false);
  assert.equal(r.xp, 2);
  const gravada = (await repo.listarRespostas()).find((x) => x.questao_id === q.id);
  assert.equal(gravada.resposta, errada, 'a letra escolhida fica gravada na resposta (schema 2.0, parte 2c)');
  const fila = (await repo.listarFila()).find((f) => f.questao_id === q.id);
  assert.equal(fila.proxima_revisao, '2026-02-19');
});

test('desafio diário: questão difícil, +15 XP ao acertar e só uma vez por dia', async () => {
  await novoAluno();
  assert.equal(await runner.desafioDisponivel(), true);
  const sessao = await runner.iniciarDesafio();
  const q = await runner.questaoCorrente(sessao);
  assert.equal(q.dificuldade, 'dificil');
  const r = await runner.responder(sessao, LETRAS.indexOf(q.correta));
  assert.equal(r.xp, 10 + 15);
  await runner.concluirSessao(r.sessao);
  assert.equal(await runner.desafioDisponivel(), false);
  assert.equal(await runner.iniciarDesafio(), null);
});

test('rotina diária avança o bloco depois de 7 dias', async () => {
  await novoAluno();
  mock.timers.setTime(quando('2026-02-20'));
  await runner.rotinaDiaria();
  assert.equal((await repo.obterProgresso()).bloco_atual, 1);
  mock.timers.setTime(quando('2026-02-23'));
  const r = await runner.rotinaDiaria();
  assert.equal((await repo.obterProgresso()).bloco_atual, 2);
  assert.deepEqual(r.concluidos.map((c) => c.bloco_id), [1]);
});

test('resumoHome: primeiro nome, sessões de hoje e dias restantes no bloco', async () => {
  await novoAluno();
  let h = await resumos.resumoHome();
  assert.equal(h.nome, 'Maria');
  assert.equal(h.sessoesHoje, 0);
  assert.equal(h.nuncaExportou, true);
  assert.equal(h.diasRestantesBloco, 7);
  const fim = await responderTudo(await runner.iniciarMissao());
  await runner.concluirSessao(fim);
  h = await resumos.resumoHome();
  assert.equal(h.sessoesHoje, 1);
  assert.equal(h.dominioBloco, 100);
});

test('resumoTrilha: bloco atual, blocos seguintes liberados para lição e percentual do domínio', async () => {
  await novoAluno();
  await responderTudo(await runner.iniciarMissao());
  const trilha = await resumos.resumoTrilha();
  assert.equal(trilha.length, 10);
  assert.equal(trilha[0].estado, 'atual');
  assert.equal(trilha[0].percentual, 100);
  assert.ok(trilha.every((b) => b.temLicao));
  assert.equal(trilha[1].estado, 'bloqueado');
});

test('resumoPerfil: estatísticas e os 12 badges', async () => {
  await novoAluno();
  const fim = await responderTudo(await runner.iniciarMissao(), (i) => i !== 0);
  await runner.concluirSessao(fim);
  const p = await resumos.resumoPerfil();
  assert.equal(p.estatisticas.questoes, 5);
  assert.equal(p.estatisticas.percentual, 80);
  assert.equal(p.estatisticas.missoes, 1);
  assert.equal(p.badges.length, 12);
  assert.equal(p.badges.find((b) => b.id === 'primeiro_passo').conquistada, true);
  assert.equal(p.badges.find((b) => b.id === 'pratica_perfeita').conquistada, false);
});
