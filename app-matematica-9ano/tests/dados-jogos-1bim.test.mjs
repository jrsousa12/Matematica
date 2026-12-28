// Conjuntos de jogos do 1º bimestre (J1): toda habilidade tem jogo e o gabarito das contas confere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (n) => JSON.parse(readFileSync(new URL(`../js/data/${n}`, import.meta.url), 'utf8'));
const decida = ler('jogos-decida.json').modos;
const classif = ler('jogos-classifique.json').conjuntos;
const pistas = ler('jogos-pistas.json').itens;
const modo = (id) => decida.find((m) => m.id === id).itens;
const conj = (id) => classif.find((c) => c.id === id);

// "3/4", "0,75" e "7" viram número.
const valor = (t) => {
  const [a, b] = t.replace(',', '.').split('/');
  return b ? Number(a) / Number(b) : Number(a);
};
const perto = (a, b) => Math.abs(a - b) < 1e-9;
const primo = (n) => n > 1 && [...Array(n - 2).keys()].every((i) => n % (i + 2) !== 0);

test('cada habilidade do 1º bimestre tem pelo menos um modo no Decida e dois itens no Qual é?', () => {
  for (const h of ['9N2.1', '9N1.1', '9N1.2', '9N1.7', '9N1.8', '9N2.3', '9N1.11', '9N2.4']) {
    assert.ok(decida.some((m) => m.habilidade === h && m.itens.length >= 10), h);
    assert.ok(pistas.filter((i) => i.habilidade === h).length >= 2, h);
  }
});

test('Decida: as contas e as decomposições marcadas como certas são as que conferem', () => {
  const calcular = (s) => Function(`"use strict"; return (${s.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')});`)();
  for (const id of ['contas', 'decompor']) {
    for (const it of modo(id)) {
      const [a, b] = it.texto.split('=');
      assert.equal(it.certa === 'c', perto(calcular(a), calcular(b)), it.texto);
    }
  }
});

test('Decida: frações equivalentes e primos', () => {
  for (const it of modo('equivale')) {
    const [a, b] = it.texto.split(' e ');
    assert.equal(it.certa === 's', perto(valor(a), valor(b)), it.texto);
  }
  for (const it of modo('primo')) assert.equal(it.certa === 'p', primo(Number(it.texto)), it.texto);
});

test('Classifique: cada item está na caixa que a conta indica, e cada conjunto enche uma partida', () => {
  const regra = {
    meio: (t) => (perto(valor(t), 0.5) ? 'b' : valor(t) < 0.5 ? 'a' : 'c'),
    equivalentes: (t) => Object.entries({ a: 1 / 2, b: 2 / 3, c: 3 / 4 }).find(([, v]) => perto(valor(t), v))?.[0],
    primos: (t) => (primo(Number(t)) ? 'p' : 'c'),
    porcentagens: (t) => ({ 0.25: 'a', 0.5: 'b', 0.75: 'c' })[valor(t)]
  };
  for (const [id, caixaDe] of Object.entries(regra)) {
    const c = conj(id);
    assert.equal(c.itens.length, 18, id);
    assert.equal(new Set(c.itens.map((i) => i.texto)).size, 18, `${id}: item repetido`);
    for (const it of c.itens) assert.equal(it.caixa, caixaDe(it.texto), `${id}: ${it.texto}`);
  }
});
