// Resolução passo a passo (F10.2): regra do quadro. Rodar: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { temPassos, ehUltimo, figuraNoPasso, passoAnterior, ladosDaConta } from '../js/motor/passos.js';
import { desenhar } from '../js/figuras/figuras.js';

const passos = [{ texto: 'a' }, { texto: 'b', figura: { molde: 'x' } }, { texto: 'c' }, { texto: 'd', figura: { molde: 'y' } }];

test('só há passo a passo com 2 passos ou mais', () => {
  assert.equal(temPassos({ resolucao: passos }), true);
  [undefined, {}, { resolucao: [] }, { resolucao: [{ texto: 'a' }] }, { resolucao: 'a' }].forEach((q) => assert.equal(temPassos(q), false));
});

test('a figura fica até outro passo trazer uma nova', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => figuraNoPasso(passos, i)?.molde ?? null), [null, 'x', 'x', 'y']);
});

test('voltar: um passo antes, parado no primeiro, e do último recomeça', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => passoAnterior(passos, i)), [0, 0, 1, 0]);
  assert.equal(ehUltimo(passos, 3), true);
  assert.equal(ehUltimo(passos, 2), false);
});

test('a conta com um só igual é alinhada por ele', () => {
  assert.deepEqual(ladosDaConta('3x = 15'), ['3x', '15']);
  assert.equal(ladosDaConta('x = √100 = 10'), null);
  assert.equal(ladosDaConta('20 + 30'), null);
  assert.equal(ladosDaConta(undefined), null);
});

test('balança: com muitos itens, caixas e pratos continuam dentro da figura', () => {
  for (const n of [1, 3, 4, 5, 8]) {
    const { svg } = desenhar({ molde: 'balanca', dados: { esquerda: Array(n).fill('x'), direita: [2 * n], valorX: 2 } });
    const larg = Number(svg.match(/viewBox="0 0 ([\d.]+)/)[1]);
    const caixas = [...svg.matchAll(/<rect[^>]*? x="(-?[\d.]+)"[^>]*? width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
    assert.equal(caixas.length, n);
    assert.ok(caixas.every(([a, b]) => a >= 1 && b <= larg - 1), `${n} caixas`);
    const linhas = [...svg.matchAll(/<line[^>]*?x1="(-?[\d.]+)"[^>]*?x2="(-?[\d.]+)"/g)].flatMap((m) => [Number(m[1]), Number(m[2])]);
    assert.ok(linhas.length && linhas.every((x) => x >= 1 && x <= larg - 1), `${n}: pratos`);
  }
});
