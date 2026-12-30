// Olimpíadas (B2): temas, montagem do simulado, correção, pontos e relógio, com as questões publicadas de verdade.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CADERNOS, PROVAS, SO_TREINO, corrigirSimulado, doSimulado, doTema, idsDoTreino, pontosDe, quantasCertas, textoDuracao, textoRelogio } from '../js/motor/olimpiadas.js';

const lista = JSON.parse(readFileSync(new URL('../js/data/2027/olimpiadas.json', import.meta.url), 'utf8'));
const gabarito = (l) => Object.fromEntries(l.map((q) => [q.id, q.correta]));

test('cada tema tem 8 questões dos simulados e as de treino (2, ou 52 com o lote), das fáceis para as difíceis', () => {
  const COM_LOTE = ['olitef:orcamento', 'olitef:consumo'];
  for (const p of Object.values(PROVAS)) for (const t of p.temas) {
    const l = doTema(lista, p.id, t.id);
    const treino = COM_LOTE.includes(`${p.id}:${t.id}`) ? 52 : 2;
    assert.deepEqual([l.length, l.filter((q) => q.caderno === SO_TREINO).length], [8 + treino, treino], t.id);
    const niveis = l.map((q) => ['facil', 'media', 'dificil'].indexOf(q.dificuldade));
    assert.deepEqual(niveis, [...niveis].sort());
  }
});

test('os dois simulados de cada prova têm 20 questões diferentes; a OLITEF segue o regulamento', () => {
  for (const p of Object.values(PROVAS)) {
    const [a, b] = CADERNOS.map((c) => doSimulado(lista, p.id, c));
    assert.deepEqual([a.length, b.length, new Set([...a, ...b]).size], [20, 20, 40]);
  }
  for (const c of CADERNOS) {
    const l = doSimulado(lista, 'olitef', c);
    assert.equal(l.map((q) => q.parte[0]).join(''), 'bbbbbbbbbbffffffffvv');
    assert.equal(l.map((q) => pontosDe(q)).join(''), '33333444553334445533'); // 6.4 e 6.6 do regulamento de 2025
  }
});

test('correção: certas, em branco, pontos e notas por tema', () => {
  const l = doSimulado(lista, 'olitef', 1), certo = gabarito(l);
  assert.deepEqual({ ...corrigirSimulado(l, certo), temas: 0 }, { acertos: 20, total: 20, pontos: 74, maximo: 74, emBranco: 0, temas: 0 });
  const so = corrigirSimulado(l, { [l[0].id]: certo[l[0].id], [l[8].id]: certo[l[8].id], [l[1].id]: l[1].correta === 'A' ? 'B' : 'A' });
  assert.deepEqual([so.acertos, so.pontos, so.emBranco], [2, 8, 17]);
  assert.deepEqual([so.temas.reduce((t, x) => t + x.acertos, 0), so.temas.map((x) => x.total).join()], [2, '4,4,4,4,4']);
  assert.equal(corrigirSimulado(doSimulado(lista, 'obmep', 2), {}).maximo, 20);
});

test('treino: só as que faltam acertar; com tudo certo, o tema inteiro', () => {
  const l = doTema(lista, 'obmep', 'logica'), certas = { [l[0].id]: true, [l[3].id]: true };
  assert.equal(quantasCertas(l, certas), 2);
  assert.deepEqual(idsDoTreino(l, certas), l.filter((_, i) => i !== 0 && i !== 3).map((q) => q.id));
  assert.equal(idsDoTreino(l, Object.fromEntries(l.map((q) => [q.id, true]))).length, 10);
});

test('treino: rodadas de 10, com 5 fáceis, 3 médias e 2 difíceis, e as erradas depois das novas', () => {
  const l = doTema(lista, 'olitef', 'orcamento'), de = (ids) => ids.map((id) => l.find((q) => q.id === id));
  const niveis = (ids) => ['facil', 'media', 'dificil'].map((d) => de(ids).filter((q) => q.dificuldade === d).length);
  const primeira = idsDoTreino(l, {});
  assert.deepEqual([l.length, niveis(primeira)], [60, [5, 3, 2]]);
  assert.deepEqual(de(primeira).map((q) => q.dificuldade), [...Array(5).fill('facil'), ...Array(3).fill('media'), 'dificil', 'dificil']);
  const depois = idsDoTreino(l, {}, Object.fromEntries(primeira.map((id) => [id, true])));
  assert.ok(depois.length === 10 && !depois.some((id) => primeira.includes(id)), 'as erradas esperam as novas');
  const semFaceis = Object.fromEntries(l.filter((q) => q.dificuldade === 'facil').map((q) => [q.id, true]));
  assert.equal(idsDoTreino(l, semFaceis).length, 10, 'sem fáceis, as outras completam');
  const quase = Object.fromEntries(l.slice(3).map((q) => [q.id, true]));
  assert.equal(idsDoTreino(l, quase).length, 3);
});

test('relógio e duração em texto', () => {
  assert.deepEqual([9000000, 5025000, 59001, 0, -5].map(textoRelogio), ['2:30:00', '1:23:45', '0:01:00', '0:00:00', '0:00:00']);
  assert.deepEqual([150, 100, 60].map(textoDuracao), ['2h30', '1h40', '1h']);
});
