// Testes de sessao.js, sessao-fim.js e resumos com banco falso em memória e o conteúdo 2027 real.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { avaliarResposta } from '../js/motor/avaliar.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const hab = await import('../js/db/hab-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const dia = (iso) => mock.timers.setTime(em(iso));

async function novoAluno() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso(await repo.obterProgresso());
}

// Resposta certa (ou errada de propósito) no formato da questão, em todos os tipos.
const resposta = respostaDeTeste;
async function responderTudo(s, acertar = () => true) {
  for (let i = 0; i < 12 && s.corrente; i++) {
    const q = await sessao.questaoCorrente(s);
    s = (await sessao.responder(s, resposta(q, acertar(i)))).sessao;
  }
  return s;
}

test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

test('missão: 8 questões da 1ª habilidade, XP, streak e registro da sessão', async () => {
  await novoAluno();
  const s = await sessao.iniciarMissao();
  assert.equal(s.plano.length, 8);
  assert.ok(s.plano.every((i) => i.origem === 'missao'));
  const fimS = await responderTudo(s);
  assert.equal(sessao.sessaoTerminada(fimS), true);
  const r = await fim.concluirSessao(fimS);
  assert.equal(r.acertos, 8);
  assert.equal(r.streak, 1);
  assert.ok(r.xp >= 8 * 10 + 20);
  const reg = (await repo.listarSessoes())[0];
  assert.equal(reg.tipo, 'missao');
  assert.equal(reg.content_version.startsWith('2027'), true);
  assert.ok(reg.habilidades.length >= 1);
  assert.equal(await repo.obterSessaoAtual(), null);
});

test('respostas gravam habilidade, tipo, origem e a resposta dada', async () => {
  await novoAluno();
  let s = await sessao.iniciarMissao();
  const q = await sessao.questaoCorrente(s);
  const errada = resposta(q, false);
  s = (await sessao.responder(s, errada)).sessao;
  const [r] = await repo.listarRespostas();
  assert.equal(r.resposta, avaliarResposta(q, errada).resposta); // listas e linha viram texto curto
  assert.equal(r.correta, false);
  assert.equal(r.habilidade, q.habilidade);
  assert.equal(r.tipo, q.tipo);
  assert.equal(r.origem, 'missao');
  assert.equal(s.itens.length, 1);
});

test('retomada: a mesma sessão volta se o app fechar no meio', async () => {
  await novoAluno();
  let s = await sessao.iniciarMissao();
  s = (await sessao.responder(s, resposta(await sessao.questaoCorrente(s), true))).sessao;
  const volta = await sessao.iniciarMissao();
  assert.equal(volta.id, s.id);
  assert.equal(volta.itens.length, 1);
});

test('erro entra na revisão e volta no dia seguinte, em uma das posições de revisão', async () => {
  await novoAluno();
  const s = await responderTudo(await sessao.iniciarMissao(), (i) => i !== 0);
  await fim.concluirSessao(s);
  const fila = await hab.listarRevisao();
  assert.equal(fila.length, 1);
  assert.equal(fila[0].etapa, 1);
  assert.equal(fila[0].proxima, '2027-02-16');
  dia('2027-02-16');
  const amanha = await sessao.iniciarMissao();
  const rev = amanha.plano.filter((i) => i.origem === 'revisao');
  assert.equal(rev.length, 1);
  assert.equal(rev[0].questao_id, fila[0].item);
  assert.equal(amanha.plano.indexOf(rev[0]), 1);
  await responderTudo(amanha);
  const depois = await hab.listarRevisao();
  assert.equal(depois[0].etapa, 3);
  assert.equal(depois[0].proxima, '2027-02-19');
});

test('numérica: texto que não é número não é gravado nem conta erro', async () => {
  await novoAluno();
  await db.questoes_hab.put({ id: 'n1', habilidade: '9N1.5', tipo: 'numerica', dificuldade: 'facil', uso: 'pratica', ativa: true,
    enunciado: 'x', resposta: '0,75', explicacao_acerto: 'ok', explicacao_erro: 'no' });
  const s0 = await sessao.iniciarTreino('9N1.5');
  const s = { ...s0, plano: [{ questao_id: 'n1', origem: 'treino', habilidade: '9N1.5', nivel: 1 }], corrente: { questao_id: 'n1', origem: 'treino', habilidade: '9N1.5', nivel: 1 } };
  await repo.salvarSessaoAtual(s);
  assert.equal(await sessao.responder(s, 'abc'), null);
  assert.equal((await repo.listarRespostas()).length, 0);
  const certa = await sessao.responder(s, '3/4');
  assert.equal(certa.correta, true);
  assert.equal((await repo.listarRespostas())[0].resposta, '3/4');
  assert.equal(certa.certa, '0,75');
});

test('verdadeiro ou falso vale meia questão no domínio', async () => {
  await novoAluno();
  const vf = (await hab.listarQuestoesHab()).find((q) => q.tipo === 'verdadeiro_falso');
  const s0 = await sessao.iniciarTreino(vf.habilidade);
  const item = { questao_id: vf.id, origem: 'treino', habilidade: vf.habilidade, nivel: 1 };
  const s = { ...s0, plano: [item], corrente: item };
  await repo.salvarSessaoAtual(s);
  const r = await sessao.responder(s, vf.correta ? 'V' : 'F');
  assert.equal(r.correta, true);
  const dom = (await hab.listarDominioHab()).find((d) => d.habilidade === vf.habilidade);
  assert.equal(dom.total, 0.5);
});

test('dominar uma habilidade: XP extra, medalha prata e ela entra na fila de revisão', async () => {
  await novoAluno();
  const antes = (await repo.obterProgresso()).xp_total;
  let dominadas = [];
  for (let k = 0; k < 4 && !dominadas.length; k++) {
    const s = await responderTudo(await sessao.iniciarMissao());
    const r = await fim.concluirSessao(s);
    dominadas = r.dominadas;
    if (dominadas.length) assert.equal(r.medalhas.some((m) => m.medalha === 'prata'), true);
  }
  assert.equal(dominadas.length, 1);
  const dom = (await hab.listarDominioHab()).find((d) => d.habilidade === dominadas[0]);
  assert.equal(dom.situacao, 'dominada');
  assert.equal(dom.medalha, 'prata');
  assert.ok((await hab.listarRevisao()).some((f) => f.tipo_item === 'habilidade' && f.item === dominadas[0]));
  assert.ok((await repo.obterProgresso()).xp_total - antes >= 100);
  const prox = await sessao.iniciarMissao();
  assert.ok(prox.plano.every((i) => i.habilidade !== dominadas[0]));
});

test('desafio: uma questão difícil por dia, com XP extra', async () => {
  await novoAluno();
  const s = await sessao.iniciarDesafio();
  assert.equal(s.plano.length, 1);
  const q = await sessao.questaoCorrente(s);
  assert.equal(q.dificuldade, 'dificil');
  const r = await sessao.responder(s, resposta(q, true));
  assert.equal(r.xp, 25);
  await fim.concluirSessao(r.sessao);
  assert.equal(await sessao.iniciarDesafio(), null);
  dia('2027-02-16');
  assert.ok(await sessao.iniciarDesafio());
});

test('treino livre: 8 questões da habilidade escolhida, sem valer streak', async () => {
  await novoAluno();
  const s = await responderTudo(await sessao.iniciarTreino('9N2.1'));
  assert.ok(s.itens.every((i) => i.habilidade === '9N2.1' && i.origem === 'treino'));
  const r = await fim.concluirSessao(s);
  assert.equal(r.streak, 0);
  assert.equal(await sessao.iniciarTreino('9N1.4') !== null, true);
});

test('diagnóstica: sem XP nas respostas, só o bônus; define o ponto de partida', async () => {
  await novoAluno();
  const base = { tipo: 'multipla_escolha', dificuldade: 'facil', uso: 'diagnostica', ativa: true, enunciado: 'x', alternativas: ['a', 'b', 'c', 'd'],
    correta: 'A', explicacao_acerto: 'ok', explicacao_erro: 'no' };
  await db.questoes_hab.bulkPut([
    { ...base, id: 'd1', habilidade: '9N1.5' }, { ...base, id: 'd2', habilidade: '9N1.5' },
    { ...base, id: 'd3', habilidade: '9N2.1' }, { ...base, id: 'd4', habilidade: '9N2.1' }
  ]);
  const s = await responderTudo(await sessao.iniciarDiagnostica(1), (i) => i < 2);
  const r = await fim.concluirSessao(s);
  assert.equal(r.tipo, 'diagnostica');
  assert.equal(r.xp, 30);
  assert.equal((await repo.obterProgresso()).streak_atual, 0);
  const dom = await hab.listarDominioHab();
  assert.ok(['reforco', 'adiantado', 'pratica'].includes(dom.find((d) => d.habilidade === '9N1.5').inicio));
  assert.equal((await repo.listarRespostas()).every((x) => x.origem === 'diagnostica'), true);
  assert.deepEqual((await hab.listarRevisao()), []);
  assert.equal(await sessao.iniciarDiagnostica(1), null); // só uma vez por bimestre
  const m = await sessao.iniciarMissao();
  assert.ok(m.plano.every((i) => !i.questao_id.startsWith('d')));
});

test('sem habilidade liberada não há missão', async () => {
  await novoAluno();
  await db.config.put({ key: 'calendario', value: { versao: 'x', habilidades: [] } });
  assert.equal(await sessao.iniciarMissao(), null);
});

const erroAntigo = (q, n, origem = 'missao') => ({ id: `ra${q}${n}`, sessao_id: `sa${n}`, questao_id: q, habilidade: '9N1.5',
  tipo: 'escolha', origem, correta: false, resposta: 'x', tempo_seg: 5, respondida_em: '2027-02-10T10:00:00-03:00' });

test('P5e: "Virou o jogo" ao acertar uma questão que já tinha 2 erros', async () => {
  await novoAluno();
  const s = await sessao.iniciarMissao();
  const alvo = s.plano[0].questao_id;
  await db.respostas.bulkPut([erroAntigo(alvo, 1), erroAntigo(alvo, 2)]);
  const r = await fim.concluirSessao(await responderTudo(s));
  assert.ok(r.badges.includes('virou_o_jogo'));
});

// Uma questão na última etapa da revisão, vencida hoje; as outras 9 já saíram do caderno antes.
async function quaseLimpo(antes = 9) {
  await novoAluno();
  const alvo = (await sessao.iniciarMissao()).plano[0];
  await repo.salvarSessaoAtual(null);
  await db.revisao_hab.put({ tipo_item: 'questao', item: alvo.questao_id, habilidade: alvo.habilidade, etapa: 21, proxima: '2027-02-15', tentativas: 3 });
  await repo.definirConfig('feitos', { caderno: Array.from({ length: antes }, (_, i) => `x${i}`) });
  return alvo.questao_id;
}

test('"Caderno limpo": a 10ª questão que sai do caderno dá a conquista', async () => {
  const alvo = await quaseLimpo();
  const s = await sessao.iniciarMissao();
  assert.ok(s.plano.some((i) => i.origem === 'revisao' && i.questao_id === alvo));
  const r = await fim.concluirSessao(await responderTudo(s));
  assert.ok((await repo.obterConfig('feitos')).caderno.includes(alvo));
  assert.ok(r.badges.includes('caderno_limpo'));
});

test('"Caderno limpo": com a 9ª, ou errando a revisão, ainda não', async () => {
  await quaseLimpo(8);
  assert.ok(!(await fim.concluirSessao(await responderTudo(await sessao.iniciarMissao()))).badges.includes('caderno_limpo'));
  const alvo = await quaseLimpo();
  const r = await fim.concluirSessao(await responderTudo(await sessao.iniciarMissao(), () => false));
  assert.ok(!r.badges.includes('caderno_limpo') && !(await repo.obterConfig('feitos')).caderno.includes(alvo));
});
