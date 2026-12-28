// Conjuntos de jogos do 3º bimestre (J5): toda habilidade tem jogo e o gabarito das contas confere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (n) => JSON.parse(readFileSync(new URL(`../js/data/${n}`, import.meta.url), 'utf8'));
const decida = ler('jogos-decida.json').modos;
const classif = ler('jogos-classifique.json').conjuntos;
const pistas = ler('jogos-pistas.json').itens;
const HABS = ['9G1.9', '9G1.10', '9G1.5', '9G2.3', '9M2.2', '9G2.5', '9G2.6', '9G2.4', '9G1.8', '9G2.7', '9G1.2', '9G1.3', '9M2.4'];
const num = (t) => t.match(/\d+(,\d+)?/g).map((x) => Number(x.replace(',', '.')));

test('cada habilidade do 3º bimestre sem jogo ganhou um modo no Decida e dois itens no Qual é?', () => {
  for (const h of HABS) {
    const modos = decida.filter((m) => m.habilidade === h);
    assert.ok(modos.some((m) => m.itens.length >= 10), h);
    assert.ok(pistas.filter((i) => i.habilidade === h).length >= 2, h);
    for (const m of modos) {
      assert.equal(new Set(m.itens.map((i) => i.texto)).size, m.itens.length, `${m.id}: item repetido`);
      for (const o of m.opcoes) assert.ok(m.itens.filter((i) => i.certa === o.id).length / m.itens.length <= 0.7, `${m.id} equilibrado`);
    }
  }
});

test('Decida: nas proporções de Tales, "certa" é a que fecha a conta', () => {
  const itens = decida.find((m) => m.id === 'tales').itens.filter((i) => i.texto.includes('x = '));
  assert.ok(itens.length >= 8);
  for (const it of itens) {
    const [a, b, c, x] = num(it.texto);
    assert.equal(it.certa === 'c', Math.abs(a * x - b * c) < 1e-9, it.texto);
  }
});

// Lados de um perímetro escrito em palavras.
function perimetro(t) {
  const v = num(t);
  if (t.startsWith('Quadrado')) return 4 * v[0];
  if (t.startsWith('Retângulo')) return 2 * (v[0] + v[1]);
  if (t.startsWith('Equilátero')) return 3 * v[0];
  if (t.startsWith('Hexágono')) return 6 * v[0];
  if (t.startsWith('Octógono')) return 8 * v[0];
  return v[0] + v[1] + v[2];
}
// Medida em graus de "Complemento de 10°", "3 × 30°"...
function graus(t) {
  if (t.startsWith('Complemento')) return 90 - num(t)[0];
  if (t.startsWith('Suplemento')) return 180 - num(t)[0];
  return Function(`"use strict"; return (${t.replace(/°/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')});`)();
}

test('Classifique: cada item está na caixa que a conta indica, sem repetir', () => {
  const ordenado = (t) => num(t).sort((a, b) => a - b);
  const regra = {
    existe: (t) => { const [a, b, c] = ordenado(t); return a + b > c ? 's' : 'n'; },
    ternas: (t) => { const [a, b, c] = ordenado(t); return a * a + b * b === c * c ? 's' : 'n'; },
    perimetros: (t) => ({ 12: 'a', 18: 'b', 24: 'c' })[perimetro(t)],
    angulos: (t) => { const g = graus(t); return g === 90 ? 'r' : g < 90 ? 'a' : 'o'; }
  };
  for (const [id, caixaDe] of Object.entries(regra)) {
    const c = classif.find((x) => x.id === id);
    assert.equal(c.itens.length, 18, id);
    assert.equal(new Set(c.itens.map((i) => i.texto)).size, 18, `${id}: item repetido`);
    for (const it of c.itens) assert.equal(it.caixa, caixaDe(it.texto), `${id}: ${it.texto}`);
  }
});
