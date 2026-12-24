// Cartas colecionáveis (F7.6): regras puras e o arquivo de dados js/data/cartas.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { contarAcertos, cartasDesbloqueadas, cartasNovas, cartasQueFaltam, proximaCarta, rankingAparelho } from '../js/motor/cartas.js';

const { cartas } = JSON.parse(readFileSync(new URL('../js/data/cartas.json', import.meta.url), 'utf8'));

test('dados: 15 cartas, ids e metas sem repetir, metas de 10 a 1000, desenho existente e diferente', () => {
  assert.equal(cartas.length, 15);
  assert.equal(new Set(cartas.map((c) => c.id)).size, 15);
  assert.equal(new Set(cartas.map((c) => c.meta)).size, 15);
  assert.equal(Math.min(...cartas.map((c) => c.meta)), 10);
  assert.equal(Math.max(...cartas.map((c) => c.meta)), 1000);
  for (const c of cartas) {
    for (const k of ['nome', 'epoca', 'tema', 'fato']) assert.ok(c[k], `${c.id} sem ${k}`);
    assert.ok(existsSync(new URL(`../${c.imagem}`, import.meta.url)), `${c.id}: falta o desenho ${c.imagem}`);
  }
  assert.equal(new Set(cartas.map((c) => c.imagem)).size, 15);
});

test('contarAcertos ignora erros e a diagnóstica', () => {
  assert.equal(contarAcertos([{ correta: true, origem: 'missao' }, { correta: false }, { correta: true, origem: 'diagnostica' }, { correta: true, origem: 'treino' }]), 2);
});

test('cartasDesbloqueadas marca as ganhas pela meta', () => {
  const l = cartasDesbloqueadas(cartas, 25);
  assert.deepEqual(l.filter((c) => c.ganha).map((c) => c.meta), [10, 25]);
});

test('cartasNovas: só as metas cruzadas nesta sessão', () => {
  assert.deepEqual(cartasNovas(cartas, 5, 12).map((c) => c.meta), [10]);
  assert.deepEqual(cartasNovas(cartas, 10, 24).map((c) => c.meta), []);
  assert.deepEqual(cartasNovas(cartas, 20, 50).map((c) => c.meta), [25, 50]);
});

test('proximaCarta diz quantos faltam e some com todas', () => {
  assert.deepEqual({ id: proximaCarta(cartas, 7).carta.id, faltam: proximaCarta(cartas, 7).faltam }, { id: 'c01', faltam: 3 });
  assert.equal(proximaCarta(cartas, 1000), null);
});

test('rankingAparelho: 5 melhores por XP, 3 melhores aproveitamentos (só sessões de 5+ questões)', () => {
  const sessoes = [
    { id: 1, xp_ganho: 10, acertos: 5, total: 5, data: 'a' },
    { id: 2, xp_ganho: 40, acertos: 2, total: 4, data: 'b' },
    { id: 3, xp_ganho: 30, acertos: 9, total: 10, data: 'c' },
    { id: 4, xp_ganho: 20, acertos: 10, total: 10, data: 'd' },
    { id: 5, xp_ganho: 5, acertos: 4, total: 5, data: 'e' },
    { id: 6, xp_ganho: 1, acertos: 3, total: 4, data: 'f' },
    { id: 7, xp_ganho: 0, acertos: 5, total: 5, data: 'g' }
  ];
  const r = rankingAparelho(sessoes, { xp_total: 300, streak_recorde: 7 }, { acertos: 12 });
  assert.deepEqual(r.topXp.map((s) => s.id), [2, 3, 4, 1, 5]);
  assert.deepEqual(r.melhorPct.map((s) => s.id), [4, 1, 7]);
  assert.equal(r.melhorPct[0].pct, 100);
  assert.equal(r.xpTotal, 300);
  assert.equal(r.maiorSequencia, 7);
  assert.equal(r.recordeRelampago, 12);
});

test('rankingAparelho: sem dados mostra zeros e listas vazias', () => {
  const r = rankingAparelho();
  assert.deepEqual(r, { xpTotal: 0, maiorSequencia: 0, recordeRelampago: 0, topXp: [], melhorPct: [] });
});

test('P5d: carta que veio do baú conta como ganha, não volta como "Carta nova!" e sai da lista do baú', () => {
  const ordem = [...cartas].sort((a, b) => a.meta - b.meta);
  const [c1, c2, c3] = ordem;
  const doBau = [c3.id];
  assert.equal(cartasDesbloqueadas(cartas, 0, doBau).find((c) => c.id === c3.id).ganha, true);
  assert.equal(cartasDesbloqueadas(cartas, 0).find((c) => c.id === c3.id).ganha, false);
  assert.ok(!cartasNovas(cartas, 0, c3.meta, doBau).some((c) => c.id === c3.id));
  assert.ok(cartasNovas(cartas, 0, c3.meta).some((c) => c.id === c3.id));
  const faltam = cartasQueFaltam(cartas, c1.meta, doBau);
  assert.ok(!faltam.includes(c1.id) && !faltam.includes(c3.id) && faltam.includes(c2.id));
  assert.equal(faltam.length, cartas.length - 2);
  assert.equal(proximaCarta(cartas, c2.meta, doBau).carta.id, ordem[3].id, 'a próxima pula a que veio do baú');
});
