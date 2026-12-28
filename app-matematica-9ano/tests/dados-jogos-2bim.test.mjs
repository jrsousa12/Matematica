// Conjuntos de jogos do 2º bimestre (J4): toda habilidade tem jogo e o gabarito das contas confere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (n) => JSON.parse(readFileSync(new URL(`../js/data/${n}`, import.meta.url), 'utf8'));
const decida = ler('jogos-decida.json').modos;
const classif = ler('jogos-classifique.json').conjuntos;
const pistas = ler('jogos-pistas.json').itens;
const modo = (id) => decida.find((m) => m.id === id).itens;
const perto = (a, b) => Math.abs(a - b) < 1e-9;
// "x + 3" com os valores dados.
const calcular = (s, v = {}) => Function(...Object.keys(v), `"use strict"; return (${s
  .replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)([a-z])/g, '$1*$2').replace(/−/g, '-').replace(/×/g, '*')
  .replace(/²/g, '**2').replace(/³/g, '**3')});`)(...Object.values(v));

test('cada habilidade do 2º bimestre sem jogo ganhou um modo no Decida e dois itens no Qual é?', () => {
  for (const h of ['9N1.10', '9M2.1', '9A2.2', '9A1.3', '9A1.2', '9A2.3', '9A2.1', '9N2.2', '9E2.4', '9E1.2', '9E2.1', '9E1.5', '9E1.4']) {
    assert.ok(decida.some((m) => m.habilidade === h && m.itens.length >= 10), h);
    assert.ok(pistas.filter((i) => i.habilidade === h).length >= 2, h);
  }
  for (const m of decida) {
    for (const o of m.opcoes) assert.ok(m.itens.filter((i) => i.certa === o.id).length / m.itens.length <= 0.7, `${m.id} equilibrado`);
  }
});

test('Decida: a fração geratriz certa é a que gera a dízima mostrada', () => {
  for (const it of modo('geratriz')) {
    const [dizima, fracao] = it.texto.split(' = ');
    const mostrado = dizima.replace('...', '').replace(',', '.');
    assert.equal(it.certa === 'c', calcular(fracao).toFixed(12).startsWith(mostrado), it.texto);
  }
});

test('Decida: valor de expressão e sistema conferem', () => {
  for (const it of modo('valornum')) {
    const [dados, conta] = it.texto.split(': ');
    const v = Object.fromEntries(dados.split(' e ').map((d) => d.split(' = ')).map(([n, x]) => [n, calcular(x)]));
    const [expr, res] = conta.split(' = ');
    assert.equal(it.certa === 'c', perto(calcular(expr, v), calcular(res)), it.texto);
  }
  for (const it of modo('sistema')) {
    const [eqs, vals] = it.texto.split(', com ');
    const v = Object.fromEntries(vals.split(' e ').map((d) => d.split(' = ')).map(([n, x]) => [n, Number(x)]));
    const ok = eqs.split(' e ').every((e) => { const [a, b] = e.split(' = '); return perto(calcular(a, v), calcular(b, v)); });
    assert.equal(it.certa === 's', ok, it.texto);
  }
});

test('Decida: média, moda e mediana conferem', () => {
  const calc = {
    Média: (l) => l.reduce((a, b) => a + b, 0) / l.length,
    Mediana: (l) => { const o = [...l].sort((a, b) => a - b); const m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; },
    Moda: (l) => [...l].sort((a, b) => l.filter((x) => x === b).length - l.filter((x) => x === a).length)[0]
  };
  for (const it of modo('medidas')) {
    const [, nome, lista, res] = it.texto.match(/^(\S+) de (.+): (\S+)$/);
    const l = lista.split(/, | e /).map(Number);
    assert.equal(it.certa === 'c', perto(calc[nome](l), Number(res)), it.texto);
  }
});

test('Classifique: cada item está na caixa que a conta indica', () => {
  const unidade = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, dam: 10, hm: 100, km: 1000 };
  const exato = (t) => { let d = Number(t.split('/')[1]); for (const p of [2, 5]) while (d % p === 0) d /= p; return d === 1; };
  const regra = {
    decimais: (t) => (exato(t) ? 'e' : 'd'),
    metro: (t) => { const [n, u] = t.split(' '); const m = Number(n.replace(',', '.')) * unidade[u]; return perto(m, 1) ? 'b' : m < 1 ? 'a' : 'c'; },
    expressoes: (t) => ({ 4: 'a', 8: 'b', 10: 'c' })[calcular(t, { x: 2 })]
  };
  for (const c of classif.filter((x) => ['decimais', 'metro', 'expressoes', 'chances'].includes(x.id))) {
    assert.equal(c.itens.length, 18, c.id);
    assert.equal(new Set(c.itens.map((i) => i.texto)).size, 18, `${c.id}: item repetido`);
    if (regra[c.id]) for (const it of c.itens) assert.equal(it.caixa, regra[c.id](it.texto), `${c.id}: ${it.texto}`);
  }
});
