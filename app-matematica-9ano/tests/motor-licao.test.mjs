import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destacar, montarTelas, ehResposta } from '../js/motor/licao.js';

test('destacar marca o número entre [[ ]]', () => {
  assert.equal(destacar('7 + 5 = [[12]]'), '7 + 5 = <mark class="destaque">12</mark>');
  assert.equal(destacar('[[a]] e [[b]]'), '<mark class="destaque">a</mark> e <mark class="destaque">b</mark>');
  assert.equal(destacar('sem destaque'), 'sem destaque');
});

test('montarTelas: texto vira ideia e o fim vem por último', () => {
  const t = montarTelas({ telas: [{ tipo: 'texto', texto: 'oi' }] });
  assert.deepEqual(t.map((x) => x.tipo), ['ideia', 'fim']);
});

test('montarTelas: questão do banco entra depois do primeiro exemplo só se a lição não tem guiado', () => {
  const q = { id: 'q1' };
  const antiga = { telas: [{ tipo: 'texto' }, { tipo: 'exemplo' }, { tipo: 'exemplo' }] };
  assert.deepEqual(montarTelas(antiga, q).map((x) => x.tipo), ['ideia', 'exemplo', 'guiado', 'exemplo', 'fim']);
  const nova = { telas: [{ tipo: 'exemplo' }, { tipo: 'guiado', questao: {} }] };
  assert.deepEqual(montarTelas(nova, q).map((x) => x.tipo), ['exemplo', 'guiado', 'fim']);
  assert.deepEqual(montarTelas(antiga).map((x) => x.tipo), ['ideia', 'exemplo', 'exemplo', 'fim']);
});

test('ehResposta reconhece o passo final', () => {
  assert.ok(ehResposta('Resposta: 7'));
  assert.ok(!ehResposta('Some 3'));
});
