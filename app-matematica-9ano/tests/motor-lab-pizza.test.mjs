import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/motor/lab-pizza.js';
import { DESAFIOS_POR_LAB, idDesafio, proximoDesafio, situacaoDesafios } from '../js/motor/lab-desafios.js';

const p = (n, d) => ({ n, d });
const todas = [];
for (let d = M.MINIMO; d <= M.MAXIMO; d++) for (let n = 0; n <= d; n++) todas.push(p(n, d));

test('ajustar: total de 2 a 12 e nunca mais fatias do que cabem', () => {
  assert.deepEqual([M.ajustar(5, 3), M.ajustar(-1, 1), M.ajustar(4, 13)], [p(3, 3), p(0, 2), p(4, 12)]);
});

test('decimal e porcentagem: igual quando exato, aproximado quando arredonda', () => {
  assert.deepEqual([M.emDecimal(p(3, 4)), M.emDecimal(p(1, 3)), M.emDecimal(p(5, 8)), M.emDecimal(p(0, 7))], ['= 0,75', '≈ 0,333', '= 0,625', '= 0']);
  assert.deepEqual([M.emPorcento(p(3, 4)), M.emPorcento(p(1, 3)), M.emPorcento(p(5, 8)), M.emPorcento(p(9, 9))], ['= 75%', '≈ 33,3%', '= 62,5%', '= 100%']);
});

test('comparar e cortar ao meio conferem com a conta em todas as pizzas', () => {
  for (const a of todas) for (const b of todas) {
    const dif = a.n / a.d - b.n / b.d;
    assert.equal(M.sinal(a, b), Math.abs(dif) < 1e-9 ? '=' : dif > 0 ? '>' : '<');
  }
  for (const a of todas.filter(M.podeCortar)) assert.equal(M.sinal(a, M.cortarAoMeio(a)), '=');
  assert.deepEqual([M.podeCortar(p(1, 6)), M.podeCortar(p(1, 7))], [true, false]);
  assert.match(M.fraseCorte(p(3, 4), p(6, 8)), /^3\/4 = 6\/8\./);
  assert.match(M.fraseComparar(p(3, 4), p(2, 3)), /maior que 2\/3.*esquerda/);
  assert.match(M.fraseComparar(p(1, 2), p(2, 3)), /menor que 2\/3.*direita/);
  assert.match(M.fraseComparar(p(1, 2), p(2, 4)), /equivalentes/);
});

test('"O que mudou?" explica cada toque', () => {
  const casos = [[p(1, 4), p(1, 5), /ficou menor.*1\/5/], [p(1, 5), p(1, 4), /ficou maior.*1\/4/], [p(1, 4), p(0, 4), /vale 0/],
    [p(3, 4), p(4, 4), /inteira.*100%/], [p(5, 8), p(6, 8), /mesma quantidade que 3\/4/], [p(2, 5), p(3, 5), /vale 1\/5\. Com 3, você tem 3\/5/]];
  for (const [a, b, texto] of casos) assert.match(M.fraseMudou(a, b), texto);
});

test('dedo: o meio de cada fatia cai nela; o alto não salta de cheia para vazia', () => {
  for (let d = 2; d <= 12; d++) for (let i = 0; i < d; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / d;
    assert.equal(M.fatiaNoPonto(80 * Math.sin(a), -80 * Math.cos(a), d), i + 1);
  }
  assert.deepEqual([M.fatiaNoPonto(0, -80, 4), M.fatiaNoPonto(-1e-20, -80, 4) <= 4], [1, true]);
  assert.deepEqual([M.aoTocar(p(1, 4), 1), M.aoTocar(p(3, 4), 1), M.aoTocar(p(1, 4), 3)], [0, 1, 3]);
  assert.deepEqual([M.salto(8, 1, 8), M.salto(3, 4, 8)], [true, false]);
});

test('desafios: só passam as respostas certas, e o começo nunca já vem certo', () => {
  const certas = M.DESAFIOS.map((d) => todas.filter(d.ok).map(M.fracao));
  assert.deepEqual(certas[0], ['3/4', '6/8', '9/12']);
  assert.deepEqual(certas[1], ['8/12']);
  assert.deepEqual(certas[2], todas.filter((x) => x.n / x.d > 0.5 + 1e-9 && x.n / x.d < 0.75 - 1e-9).map(M.fracao));
  assert.equal(M.DESAFIOS.length, DESAFIOS_POR_LAB);
  for (const d of M.DESAFIOS) { assert.equal(d.ok(d.comeco), false); for (const x of todas) assert.ok((d.ok(x) ? d.certo(x) : d.errado(x)).length > 20); }
  const [a, b, c] = M.DESAFIOS;
  assert.match(a.errado(p(2, 4)), /em 50%\. Falta/); assert.match(a.errado(p(4, 4)), /demais/); assert.match(a.errado(p(1, 3)), /cerca de 33,3%.*outro total/);
  assert.match(b.errado(p(2, 3)), /está em 3/); assert.match(b.errado(p(7, 12)), /menos/); assert.match(b.errado(p(9, 12)), /mais/);
  assert.match(c.errado(p(1, 2)), /1\/2 é 50%/);
});

test('situação dos desafios: qual falta e quando acabou', () => {
  assert.equal(idDesafio('pizza', 0), 'pizza-1');
  assert.deepEqual(situacaoDesafios({ labs: ['pizza-1', 'pizza-3', 'outro-2'] }, 'pizza'), [true, false, true]);
  assert.deepEqual(situacaoDesafios(null, 'pizza'), [false, false, false]);
  assert.deepEqual([proximoDesafio([true, false, true]), proximoDesafio([true, true, true])], [1, 3]);
});
