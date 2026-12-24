import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PELES, CABELOS, APARENCIA_PADRAO, normalizarAparencia, coresDaAparencia, estiloDaAparencia } from '../js/motor/aparencia.js';
import { telasDoTour } from '../js/motor/tour.js';
import { POSES } from '../js/motor/falas.js';

test('5 peles e 4 cabelos, com id, cor e nome únicos', () => {
  assert.equal(PELES.length, 5);
  assert.equal(CABELOS.length, 4);
  for (const lista of [PELES, CABELOS]) {
    assert.equal(new Set(lista.map((o) => o.id)).size, lista.length);
    assert.equal(new Set(lista.map((o) => o.cor)).size, lista.length);
    for (const o of lista) assert.match(o.cor, /^#[0-9a-f]{6}$/);
  }
});

test('o padrão é o desenho original (pele morena, cabelo preto)', () => {
  assert.deepEqual(coresDaAparencia(APARENCIA_PADRAO), { pele: '#a8683f', cabelo: '#1a0f05' });
});

test('normalizar troca o que não existe pelo padrão e mantém o que existe', () => {
  assert.deepEqual(normalizarAparencia({ pele: 'p5', cabelo: 'c4', acessorio: 'capa' }), { pele: 'p5', cabelo: 'c4', acessorio: 'capa' });
  assert.deepEqual(normalizarAparencia({ pele: 'p9', cabelo: 'c2', acessorio: 'coroa' }), { pele: 'p3', cabelo: 'c2', acessorio: null });
  for (const lixo of [null, undefined, 7, 'x', {}, []]) assert.deepEqual(normalizarAparencia(lixo), APARENCIA_PADRAO);
});

test('estilo vira as duas variáveis de CSS', () => {
  assert.equal(estiloDaAparencia({ pele: 'p1', cabelo: 'c3' }), '--pele:#f3d2b3;--cabelo:#d9a441');
});

test('tour: 3 telas, poses oficiais, nome só na primeira', () => {
  const t = telasDoTour('Ana Clara Souza');
  assert.equal(t.length, 3);
  assert.match(t[0].titulo, /^Oi, Ana!/);
  assert.equal(telasDoTour('')[0].titulo, 'Oi! Eu sou o seu guia.');
  for (const tela of t) { assert.ok(POSES.includes(tela.pose)); assert.ok(tela.titulo && tela.texto); }
  assert.ok(!t[1].titulo.includes('Ana') && !t[2].titulo.includes('Ana'));
});
