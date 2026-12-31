// Contas do dia no aparelho (A3): config "contas" com banco falso. Ponto de partida, rodada que continua, moedas uma vez
// por dia, virada do dia e subida de degrau. As telas são conferidas no e2e-contas.mjs.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const C = await import('../js/db/contas-repo.js');
const { comFracoes, semQuebra, contaEmPe, htmlConta, htmlResolvida } = await import('../js/ui/contas-desenho.js');
const { contaDe } = await import('../js/motor/contas.js');

const em = (iso) => mock.timers.setTime(new Date(`${iso}T10:00:00-03:00`).getTime());
const moedas = async () => (await repo.obterProgresso()).moedas;
async function novoAluno() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await repo.salvarPerfil({ nome: 'Maria', ra: 'K7Q2M9' });
  await repo.salvarProgresso(await repo.obterProgresso());
}
// Responde até a rodada acabar; acertar(conta, i)
async function fazer(acertar = () => true) {
  let r = { rodada: await C.abrirRodada() };
  for (let i = r.rodada.respostas.length; !r.rodada.fim; i += 1) { const c = C.contaDaVez(r.rodada); r = await C.responderConta(acertar(c, i) ? c.certa : '99999'); }
  return r.rodada;
}

test.beforeEach(async () => { mock.timers.enable({ apis: ['Date'], now: new Date('2027-03-01T10:00:00-03:00').getTime() }); await novoAluno(); });
test.afterEach(() => mock.timers.reset());

test('primeira vez: sondagem, com pular, põe o aluno no degrau e não dá moedas', async () => {
  assert.equal((await C.obterContas()).treino.comecou, false);
  const a = await C.abrirRodada();
  assert.deepEqual([a.tipo, a.ids.length], ['sondagem', 1]);
  assert.equal(await C.responderConta('abc'), null);
  assert.equal((await C.abrirRodada()).respostas.length, 0, 'texto que não é número não gasta a conta');
  await C.responderConta(C.contaDaVez(a).certa);
  em('2027-03-02'); // fechou o app e voltou no outro dia: continua a sondagem
  const b = await C.abrirRodada();
  assert.deepEqual([b.respostas.length, C.contaDaVez(b).degrau], [1, 2]);
  await C.responderConta(null);
  const fim = await C.responderConta(null);
  assert.deepEqual([fim.rodada.fim, fim.correcao.certa], [{ degrau: 2 }, false]);
  const g = await C.obterContas();
  assert.deepEqual([g.treino.comecou, g.treino.degrau, await moedas()], [true, 2, 0]);
});

test('rodada do dia: continua no meio, 10 moedas só na primeira, e outra rodada traz outras contas', async () => {
  await C.irParaDegrau(3);
  const a = await C.abrirRodada();
  await C.responderConta(C.contaDaVez(a).certa);
  const b = await C.abrirRodada();
  assert.deepEqual([b.ids, b.respostas.length], [a.ids, 1]);
  const fim = await fazer((c, i) => i !== 4);
  assert.deepEqual([fim.fim.acertos, fim.fim.moedas, fim.fim.bom, await moedas()], [9, 10, true, 10]);
  assert.deepEqual((await C.obterContas()).treino.voltam, [fim.ids[4]]);
  const outra = await fazer();
  assert.deepEqual([outra.numero, outra.fim.moedas, outra.fim.bom, await moedas()], [2, 0, false, 10]);
  assert.notDeepEqual(outra.ids, a.ids);
});

test('dia seguinte: a rodada pela metade some e o 2º dia bom sobe de degrau', async () => {
  await C.irParaDegrau(3);
  await fazer();
  em('2027-03-02');
  assert.equal((await C.obterContas()).rodada, null);
  const meio = await C.abrirRodada();
  await C.responderConta('99999');
  em('2027-03-03');
  assert.equal((await C.obterContas()).rodada, null);
  const fim = await fazer();
  assert.notDeepEqual(fim.ids, meio.ids);
  assert.deepEqual([fim.fim.subiu, fim.fim.degrau, (await C.obterContas()).treino.degrau, await moedas()], [true, 3, 4, 20]);
});

test('desenho: frações empilhadas, algarismo por coluna, "vai um", parcelas e texto protegido', () => {
  assert.equal((comFracoes('1/2 + 1/3').match(/class="frac"/g)).length, 2);
  assert.equal(comFracoes('<b>'), '&lt;b&gt;');
  assert.equal(semQuebra('Decimais: + e −'), 'Decimais: +\u00a0e\u00a0−');
  assert.equal(comFracoes('Depois a soma: 4 + 15 = 19.'), 'Depois a soma: 4\u00a0+\u00a015 = 19.');
  const soma = htmlResolvida(contaDe('soma:47:38'));
  assert.match(soma, /repeat\(3,/);
  assert.match(soma, /<span class="pe__vai">1<\/span>/);
  assert.match(soma, /<span class="pe__res">8<\/span><span class="pe__res">5<\/span>/);
  assert.equal((htmlResolvida(contaDe('vezes:24:13')).match(/pe__risco/g)).length, 2, 'as parcelas ficam entre dois traços');
  assert.match(contaEmPe({ sinal: '+', linhas: ['4   ', '1,25'] }, 'x'), /<span class="">4<\/span><span class="">&nbsp;<\/span>/);
  assert.match(htmlConta(contaDe('soma:47:38')), /aria-label="47 \+ 38"/);
  assert.match(htmlConta(contaDe('tabuada:7:8')), /conta-deitada/);
  assert.doesNotMatch(htmlResolvida(contaDe('tabuada:7:8')), /class="pe"/);
});

test('sondagem no meio e o treino chega do outro celular: vale o degrau que ele já tinha', async () => {
  const rodada = await C.abrirRodada();
  await C.responderConta(C.contaDaVez(rodada).certa);
  const daNuvem = { ...(await C.obterContas()).treino, comecou: true, degrau: 7 };
  await repo.definirConfig('contas', { ...await repo.obterConfig('contas'), treino: daNuvem });
  // quem estava com a sondagem aberta na tela termina, sem trocar o degrau
  const guardado = await repo.obterConfig('contas');
  let r = guardado;
  while (!r.rodada.fim) r = await C.responderConta(null);
  assert.deepEqual([r.rodada.fim.degrau, (await C.obterContas()).treino.degrau], [7, 7]);
  // e quem abre depois já recebe as contas do dia
  await repo.definirConfig('contas', guardado);
  assert.equal((await C.obterContas()).rodada, null);
  assert.equal((await C.abrirRodada()).tipo, 'dia');
});
