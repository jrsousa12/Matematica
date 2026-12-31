// Olimpíadas no aparelho (B2): config "olimpiadas" com banco falso. Treino que continua, moedas uma vez, simulado que guarda
// tempo e respostas, entrega dupla e nada disso no banco de questões. As telas são conferidas no e2e-olimpiadas.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const lista = JSON.parse(readFileSync(new URL('../js/data/2027/olimpiadas.json', import.meta.url), 'utf8'));
globalThis.fetch = async (url) => ({ ok: String(url).endsWith('2027/olimpiadas.json'), json: async () => lista });
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const O = await import('../js/db/olimpiadas-repo.js');
const { doSimulado } = await import('../js/motor/olimpiadas.js');

const moedas = async () => (await repo.obterProgresso()).moedas || 0;
const estado = async () => (await O.obterOlimpiadas()).estado;
const errada = (q) => (q.correta === 'A' ? 'B' : 'A');
async function zerar() { for (const t of Object.values(db.tabelas)) await t.clear(); await repo.salvarProgresso(await repo.obterProgresso()); }
async function treinar(acertar) {
  let t = await O.abrirTreino('obmep', 'numeros'), r;
  while (!t.fim) { const q = lista.find((x) => x.id === t.ids[t.respostas.length]); r = await O.responderTreino(q, acertar(q) ? q.correta : errada(q)); t = r.treino; }
  return t;
}

test('treino: continua no meio, volta só com as erradas e dá moedas uma vez', async () => {
  await zerar();
  const antes = await moedas(), t = await O.abrirTreino('obmep', 'numeros'), q = lista.find((x) => x.id === t.ids[0]);
  assert.equal((await O.responderTreino(q, errada(q))).certa, false);
  assert.equal((await O.abrirTreino('obmep', 'numeros')).respostas.length, 1);
  assert.deepEqual((await treinar(() => true)).fim, { acertos: 9, total: 10, certas: 9, doTema: 10, moedas: 0 });
  const so = await treinar(() => true);
  assert.deepEqual([so.ids, so.fim.moedas], [[q.id], 10]);
  assert.equal(await moedas(), antes + 10);
  assert.deepEqual((await treinar(() => false)).fim, { acertos: 0, total: 10, certas: 10, doTema: 10, moedas: 0 }); // já completo: errar não tira
  assert.equal(await moedas(), antes + 10);
});

test('simulado: guarda respostas e tempo, entrega uma vez, melhor nota e moedas só na primeira', async () => {
  await zerar();
  const antes = await moedas(), qs = doSimulado(lista, 'olitef', 1), certo = Object.fromEntries(qs.map((q) => [q.id, q.correta]));
  assert.deepEqual(await O.abrirSimulado('olitef', 1), { respostas: {}, usado: 0, atual: 0 });
  await O.guardarSimulado('olitef', 1, { respostas: certo, usado: 1234 });
  await O.guardarSimulado('olitef', 1, { atual: 5 });
  assert.deepEqual(await O.abrirSimulado('olitef', 1), { respostas: certo, usado: 1234, atual: 5 });
  assert.equal((await O.entregarSimulado('olitef', 1)).moedas, 20);
  assert.deepEqual(await O.entregarSimulado('olitef', 1), {}); // toque duplo
  await O.guardarSimulado('olitef', 1, { usado: 99 }); // relógio atrasado
  let s = (await estado()).simulados['olitef:1'];
  assert.deepEqual([s.aberto, s.melhor, s.ultimo.pontos, s.ultimo.usado], [null, 74, 74, 1234]);
  await O.abrirSimulado('olitef', 1);
  await O.entregarSimulado('olitef', 1);
  s = (await estado()).simulados['olitef:1'];
  assert.deepEqual([s.melhor, s.ultimo.pontos, s.ultimo.emBranco, s.ultimo.moedas], [74, 0, 20, 0]);
  assert.equal(await moedas(), antes + 20);
  assert.equal(Object.keys((await estado()).certas).length, 20); // acerto do simulado também conta no treino
});

test('as questões de olimpíada não entram no banco comum', () => {
  for (const b of [1, 2, 3, 4]) assert.ok(!readFileSync(new URL(`../js/data/2027/bimestre-${b}.json`, import.meta.url), 'utf8').includes('"prova":'));
});

test('treino no meio com uma questão que saiu do banco: começa outra rodada', async () => {
  await zerar();
  const t = await O.abrirTreino('obmep', 'numeros'), e = await estado();
  await repo.definirConfig('olimpiadas', { ...e, treinos: { 'obmep:numeros': { ...t, ids: ['obmep_q999', ...t.ids.slice(1)] } } });
  const novo = await O.abrirTreino('obmep', 'numeros');
  assert.ok(novo.ids.every((id) => lista.some((q) => q.id === id)) && novo.respostas.length === 0);
});
