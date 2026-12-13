// Cartas colecionáveis (F7.6): regras puras e o arquivo de dados js/data/cartas.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contarAcertos, cartasDesbloqueadas, cartasNovas, proximaCarta } from '../js/motor/cartas.js';
import { EMBLEMAS_DISPONIVEIS } from '../js/ui/cartas-svg.js';

const { cartas } = JSON.parse(readFileSync(new URL('../js/data/cartas.json', import.meta.url), 'utf8'));

test('dados: 15 cartas, ids e metas sem repetir, metas de 10 a 1000, emblema existente', () => {
  assert.equal(cartas.length, 15);
  assert.equal(new Set(cartas.map((c) => c.id)).size, 15);
  assert.equal(new Set(cartas.map((c) => c.meta)).size, 15);
  assert.equal(Math.min(...cartas.map((c) => c.meta)), 10);
  assert.equal(Math.max(...cartas.map((c) => c.meta)), 1000);
  for (const c of cartas) {
    for (const k of ['nome', 'epoca', 'tema', 'fato']) assert.ok(c[k], `${c.id} sem ${k}`);
    assert.ok(EMBLEMAS_DISPONIVEIS.includes(c.emblema), `${c.id}: emblema ${c.emblema} não existe`);
  }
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
