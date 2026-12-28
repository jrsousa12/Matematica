// Conjuntos de jogos do 4º bimestre (J6): toda habilidade tem jogo e o gabarito das contas confere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (n) => JSON.parse(readFileSync(new URL(`../js/data/${n}`, import.meta.url), 'utf8'));
const decida = ler('jogos-decida.json').modos;
const classif = ler('jogos-classifique.json').conjuntos;
const pistas = ler('jogos-pistas.json').itens;
const HABS = ['9G2.8', '9G1.1', '9G2.1', '9A1.5', '9A2.5', '9A1.6', '9A1.7', '9A2.4', '9G2.2', '9E1.1', '9E1.3', '9E2.3', '9E2.2'];
// Os textos usam o sinal de menos tipográfico (−).
const nums = (t) => t.replaceAll('−', '-').match(/-?\d+(,\d+)?/g).map((x) => Number(x.replace(',', '.')));

test('cada habilidade do 4º bimestre sem jogo ganhou um modo no Decida e dois itens no Qual é?', () => {
  for (const h of HABS) {
    const modos = decida.filter((m) => m.habilidade === h);
    assert.ok(modos.some((m) => m.itens.length >= 10), h);
    assert.ok(pistas.filter((i) => i.habilidade === h).length >= 2, h);
    for (const m of modos) {
      assert.equal(new Set(m.itens.map((i) => i.texto)).size, m.itens.length, `${m.id}: item repetido`);
      for (const o of m.opcoes) assert.ok(m.itens.filter((i) => i.certa === o.id).length / m.itens.length <= 0.7, `${m.id} equilibrado`);
    }
  }
  assert.equal(new Set(pistas.map((i) => i.id)).size, pistas.length, 'id repetido no Qual é?');
});

test('Decida: o par é solução quando fecha a equação', () => {
  const itens = decida.find((m) => m.id === 'equacaoreta').itens;
  assert.ok(itens.length >= 10);
  for (const it of itens) {
    const [x, y] = it.texto.match(/\((.+)\)/)[1].split(',').map((v) => Number(v.replace('−', '-')));
    const equacao = it.texto.split(' de ')[1];
    const [esq, dir] = equacao.split('=').map((lado) => Function('x', 'y',
      `"use strict"; return (${lado.replaceAll('−', '-').replace(/(\d)([xy])/g, '$1*$2')});`)(x, y));
    assert.equal(it.certa === 'c', esq === dir, it.texto);
  }
});

// "x² − 5x + 6 = 0" vira [1, −5, 6].
function coeficientes(t) {
  const [esq, dir] = t.replaceAll('−', '-').replaceAll(' ', '').split('=');
  assert.equal(dir, '0', t);
  const c = [0, 0, 0];
  for (const termo of esq.match(/[+-]?[^+-]+/g)) {
    const grau = termo.includes('x²') ? 0 : termo.includes('x') ? 1 : 2;
    const n = termo.replace(/x²?/, '');
    c[grau] += n === '' || n === '+' ? 1 : n === '-' ? -1 : Number(n);
  }
  return c;
}

test('Decida: o número só é raiz quando zera a equação', () => {
  const itens = decida.find((m) => m.id === 'resolver2').itens;
  assert.ok(itens.length >= 10);
  for (const it of itens) {
    const [, x, equacao] = it.texto.match(/^x = (\S+) é raiz de (.+)$/);
    const [a, b, c] = coeficientes(equacao);
    const v = Number(x.replace('−', '-'));
    assert.equal(it.certa === 'c', a * v * v + b * v + c === 0, it.texto);
  }
});

test('Decida: três lados só formam triângulo quando o maior é menor que a soma dos outros', () => {
  const itens = decida.find((m) => m.id === 'construir').itens.filter((i) => i.texto.startsWith('Lados '));
  assert.ok(itens.length >= 6);
  for (const it of itens) {
    const [a, b, c] = nums(it.texto).sort((x, y) => x - y);
    assert.equal(it.certa === 'c', a + b > c, it.texto);
  }
});

test('Classifique: 18 itens sem repetir, 6 por caixa, e cada um na caixa que a conta indica', () => {
  const regra = {
    distancia: (t) => ({ 25: 'a', 100: 'b', 169: 'c' })[nums(t).reduce((s, v) => s + v * v, 0)],
    raizes: (t) => {
      const [a, b, c] = coeficientes(t);
      const delta = b * b - 4 * a * c;
      return delta > 0 ? 'd' : delta === 0 ? 'u' : 'n';
    }
  };
  for (const id of ['distancia', 'transformacoes', 'raizes', 'variaveis']) {
    const c = classif.find((x) => x.id === id);
    assert.equal(c.itens.length, 18, id);
    assert.equal(new Set(c.itens.map((i) => i.texto)).size, 18, `${id}: item repetido`);
    for (const caixa of c.caixas) assert.equal(c.itens.filter((i) => i.caixa === caixa.id).length, 6, `${id}: ${caixa.id}`);
    if (regra[id]) for (const it of c.itens) assert.equal(it.caixa, regra[id](it.texto), `${id}: ${it.texto}`);
  }
});
