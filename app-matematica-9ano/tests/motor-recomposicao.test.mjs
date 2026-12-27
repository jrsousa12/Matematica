// Missão extra (recomposição): quem recebe, as 5 questões, a marca na sessão e o pagamento de 1 vez por dia.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { escolherExtra, montarExtra, MOEDAS_EXTRA } from '../js/motor/recomposicao.js';
import { planoContinuar } from '../js/motor/continuar.js';
import { dominioVazio } from '../js/motor/dominio.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const hab = await import('../js/db/hab-repo.js');
const sessao = await import('../js/motor/sessao.js');
const fim = await import('../js/motor/sessao-fim.js');
const extra = await import('../js/motor/sessao-extra.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const ultimas = (certas, total) => Array.from({ length: total }, (_, i) => ({ questao_id: `q${i}`, correta: i < certas, peso: 1 }));
const fraca = (codigo, n = 5) => ({ ...dominioVazio(codigo), situacao: 'reforco', ultimas: ultimas(1, n), total: n });

async function novoAluno() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Maria', ra: 'K7Q2M9', turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso(await repo.obterProgresso());
}
async function responderTudo(s) {
  while (s.corrente) s = (await sessao.responder(s, respostaDeTeste(await sessao.questaoCorrente(s), true))).sessao;
  return s;
}

test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

test('escolha: abaixo de 50% com 5 respostas, com lição, a mais antiga na ordem do ano, uma por dia', async () => {
  await novoAluno();
  const habilidades = await hab.listarHabilidades();
  const licoes = await hab.listarLicoesHab();
  const [h1, h2] = habilidades.filter((h) => h.bimestre === 1).sort((a, b) => a.ordem - b.ordem);
  const base = { habilidades, licoes, dia: '2027-02-15', abertas: habilidades.map((h) => h.codigo) };
  assert.equal(escolherExtra({ ...base, dominio: [] }), null);
  assert.equal(escolherExtra({ ...base, dominio: [fraca(h1.codigo, 4)] }), null, 'com 4 respostas ainda não');
  assert.equal(escolherExtra({ ...base, dominio: [{ ...fraca(h1.codigo), situacao: 'pratica' }] }), null, 'passou de 50%: some');
  const x = escolherExtra({ ...base, dominio: [fraca(h2.codigo), fraca(h1.codigo)] });
  assert.deepEqual([x.codigo, x.titulo], [h1.codigo, h1.titulo]);
  assert.equal(licoes.find((l) => l.id === x.licao).habilidade, h1.codigo);
  assert.equal(escolherExtra({ ...base, abertas: [h2.codigo], dominio: [fraca(h2.codigo), fraca(h1.codigo)] }).codigo, h2.codigo, 'habilidade ainda fechada fica de fora');
  assert.equal(escolherExtra({ ...base, abertas: [], dominio: [fraca(h1.codigo)], teste: true }), null);
  const semLicao = licoes.filter((l) => l.habilidade !== h1.codigo);
  assert.equal(escolherExtra({ ...base, licoes: semLicao, dominio: [fraca(h2.codigo), fraca(h1.codigo)] }).codigo, h2.codigo);
  const feita = { ...base, dominio: [fraca(h1.codigo)], feitaEm: '2027-02-15' };
  assert.equal(escolherExtra(feita), null, 'uma por dia');
  assert.equal(escolherExtra({ ...feita, dia: '2027-02-16' }).codigo, h1.codigo);
  assert.equal(escolherExtra({ ...feita, dominio: [], teste: true }).codigo, h1.codigo, 'no app de teste aparece sempre');
});

test('5 questões da habilidade: 4 fáceis e 1 média', async () => {
  await novoAluno();
  const estado = await hab.carregarEstado();
  const codigo = estado.liberadas[0].codigo;
  const { itens } = montarExtra(estado, codigo);
  assert.deepEqual(itens.map((i) => i.nivel), [1, 1, 2, 1, 1]);
  assert.ok(itens.every((i) => i.habilidade === codigo && i.origem === 'treino'));
});

test('do convite ao pagamento: 10 moedas, só uma vez por dia', async () => {
  await novoAluno();
  const codigo = (await hab.carregarEstado()).liberadas[0].codigo;
  await db.dominio_habilidade.put(fraca(codigo, 10));
  const x = await extra.situacaoExtra(false);
  assert.deepEqual([x.codigo, x.andamento], [codigo, false]);

  const s = await extra.iniciarExtra(codigo);
  assert.deepEqual([s.tipo, s.extra, s.plano.length], ['treino', codigo, 5]);
  assert.equal((await extra.iniciarExtra(codigo)).id, s.id, 'sessão aberta: continua a mesma');
  assert.deepEqual(await extra.situacaoExtra(false), { codigo, titulo: x.titulo, andamento: true });
  assert.equal(planoContinuar({ sessaoEmAndamento: s }).rotulo, 'Missão extra em andamento');

  const pronta = await responderTudo(s);
  const r = await fim.concluirSessao(pronta);
  assert.equal(r.extra, true);
  assert.equal(r.moedas, pronta.moedas_ganhas + MOEDAS_EXTRA);
  assert.deepEqual(await repo.obterConfig('missao_extra'), { dia: '2027-02-15', habilidade: codigo });
  assert.equal(await extra.situacaoExtra(false), null, 'feita hoje: some');

  const outra = await responderTudo(await extra.iniciarExtra(codigo)); // reabrindo a lição pelo endereço
  assert.equal((await fim.concluirSessao(outra)).moedas, outra.moedas_ganhas, 'a segunda do dia não paga de novo');
});

test('com outra sessão aberta, a missão extra espera', async () => {
  await novoAluno();
  const codigo = (await hab.carregarEstado()).liberadas[0].codigo;
  await db.dominio_habilidade.put(fraca(codigo));
  await sessao.iniciarMissao();
  assert.equal(await extra.situacaoExtra(false), null);
});

test('habilidade fechada: não é oferecida, e pelo endereço nenhuma sessão é criada', async () => {
  await novoAluno();
  const { habilidades, liberadas } = await hab.carregarEstado();
  const fechada = habilidades.find((h) => !liberadas.some((l) => l.codigo === h.codigo)).codigo;
  await db.dominio_habilidade.put(fraca(fechada));
  assert.equal(await extra.situacaoExtra(false), null);
  assert.equal(await extra.iniciarExtra(fechada), null);
  assert.equal(await repo.obterSessaoAtual() ?? null, null);
});

test('rotina do dia: moedas ganhas enquanto ela faz as contas não se perdem', async () => {
  await novoAluno();
  await repo.salvarProgresso({ ...await repo.obterProgresso(), moedas: 10, streak_atual: 5, ultima_missao_data: '2027-02-01' });
  const original = db.badges.toArray; // no meio da rotina, o baú soma 30 moedas
  let somou = false;
  db.badges.toArray = async function (...a) { if (!somou) { somou = true; await repo.salvarProgresso({ ...await repo.obterProgresso(), moedas: 40 }); } return original.apply(this, a); };
  try { await fim.rotinaDiaria(); } finally { db.badges.toArray = original; }
  const p = await repo.obterProgresso();
  assert.deepEqual([somou, p.moedas, p.streak_atual], [true, 40, 0]);
});
