// Acertos visuais de 24/12/2026: nomes curtos da trilha, seta de voltar, expoentes e "Você está aqui".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOMES_CURTOS, nomeCurto } from '../js/ui/nomes-curtos.js';
import { destinoDoVoltar, mostrarVoltar } from '../js/ui/topo-voltar.js';
import { potencias } from '../js/ui/flashcards.js';
import { estrela } from '../js/ui/ceu-mapa.js';

test('toda habilidade tem nome curto, que cabe na trilha', () => {
  const { habilidades } = JSON.parse(readFileSync(new URL('../js/data/2027/indice.json', import.meta.url)));
  for (const h of habilidades) {
    assert.ok(NOMES_CURTOS[h.codigo], h.codigo);
    assert.ok(NOMES_CURTOS[h.codigo].length <= 26, NOMES_CURTOS[h.codigo]);
  }
  assert.equal(nomeCurto('9X9.9', 'Nome inteiro'), 'Nome inteiro');
});

test('a seta de voltar só aparece nas telas de dentro', () => {
  assert.equal(destinoDoVoltar('caderno'), 'praticar');
  assert.equal(destinoDoVoltar('praticar'), '');
  assert.equal(destinoDoVoltar('praticar', ['relampago']), 'praticar');
  assert.equal(destinoDoVoltar('praticar', ['codigo']), '');
  assert.equal(destinoDoVoltar('jogos', ['memoria']), 'jogos');
  assert.equal(destinoDoVoltar('jogos', ['labs']), 'praticar');
  assert.equal(destinoDoVoltar('labs', ['pizza']), 'jogos/labs');
  assert.deepEqual([destinoDoVoltar('colecao'), destinoDoVoltar('colecao', ['selos']), destinoDoVoltar('album'), destinoDoVoltar('cartas')], ['perfil', 'colecao', 'colecao', 'colecao']);
  assert.equal(destinoDoVoltar('home'), '');
  assert.deepEqual(['loja', 'habilidade', 'vespera'].map((t) => destinoDoVoltar(t)), ['perfil', 'mapa', 'home']);
  const el = { hidden: true, innerHTML: '', setAttribute(n, v) { this[n] = v; } };
  globalThis.document = { getElementById: () => el };
  mostrarVoltar('album', []);
  assert.deepEqual([el.hidden, el.href], [false, '#/colecao']);
  assert.match(el.innerHTML, /<svg/);
  mostrarVoltar('home', []);
  assert.equal(el.hidden, true);
  globalThis.document = { getElementById: () => null };
  mostrarVoltar('album', []); // página antiga sem a seta: não quebra
  delete globalThis.document;
});

test('expoente do flashcard vira sobrescrito, com o texto protegido', () => {
  assert.equal(potencias('a^(-n) e 10^n'), 'a<sup>−n</sup> e 10<sup>n</sup>');
  assert.equal(potencias('1 ≤ |a| < 10'), '1 ≤ |a| &lt; 10');
});

test('"Você está aqui" não sai do quadro', () => {
  const de = (x) => estrela({ codigo: '9N1.5' }, { x, y: 20 }, 'apagada', true);
  assert.match(de(10), /x="6" [^>]*text-anchor="start"/);
  assert.match(de(90), /x="94" [^>]*text-anchor="end"/);
  assert.match(de(50), /x="50" [^>]*text-anchor="middle"/);
});
