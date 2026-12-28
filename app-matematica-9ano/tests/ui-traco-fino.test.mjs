// Linha fina nos ícones: o que afina, quanto e o que não muda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afinar } from '../js/ui/traco-fino.js';
import { NOMES_ILUSTRADOS, iconeIlustrado } from '../js/ui/icones-ilustrados.js';
import { ICONES_CEU } from '../js/ui/icones-ceu.js';
import { CODIGOS_COM_SIMBOLO, seloDoEstado, simboloHabilidade } from '../js/ui/simbolos-habilidade.js';
import { miniatura } from '../js/ui/miniaturas.js';
import { JOGOS } from '../js/ui/miniaturas-jogos.js';
import { LABS } from '../js/ui/miniaturas-labs.js';

const K = 'stroke="var(--ic-contorno)"';

test('peça colorida afina com --traco-peca; sinal, com --traco-sinal; a cor não muda', () => {
  assert.equal(afinar(`<path d="M1 1" fill="red" ${K} stroke-width="2.4"/>`),
    `<path d="M1 1" fill="red" ${K} style="stroke-width:calc(0px + 2.4px * var(--traco-peca, 1))"/>`);
  assert.match(afinar(`<path d="M1 1" fill="none" ${K} stroke-width="3"/>`), /0px \+ 3px \* var\(--traco-sinal, 1\)/);
});

test('contorno por baixo de um risco colorido: só a sobra afina', () => {
  const s = afinar(`<path d="M1 1" fill="none" ${K} stroke-width="5"/><path d="M1 1" fill="none" stroke="red" stroke-width="2.2"/>`);
  assert.match(s, /calc\(2.2px \+ 2.8px \* var\(--traco-peca, 1\)\)/);
  assert.match(s, /stroke="red" stroke-width="2.2"/);
});

test('sombra transparente, contorno zero e outras cores ficam como estão', () => {
  for (const s of [`<path d="M1 1" fill="none" ${K} stroke-opacity="0.2" stroke-width="15"/>`, `<circle r="5" fill="red" ${K} stroke-width="0"/>`,
    '<path d="M1 1" fill="none" stroke="var(--ic-branco)" stroke-width="2"/>']) assert.equal(afinar(s), s);
});

test('todos os ícones, símbolos, selos e miniaturas saem finos, sem atributo repetido', () => {
  const todos = [...NOMES_ILUSTRADOS.map((n) => iconeIlustrado(n)), ...Object.values(ICONES_CEU), ...CODIGOS_COM_SIMBOLO.map((c) => simboloHabilidade(c)),
    ...['ouro', 'feito', 'pratica', 'fechada'].map(seloDoEstado), ...[...Object.keys(JOGOS), ...Object.keys(LABS)].map(miniatura)];
  assert.ok(todos.length > 100);
  for (const svg of todos) {
    for (const [peca] of svg.matchAll(/<[a-z][^>]*>/g)) {
      const nomes = [...peca.matchAll(/ ([a-z-]+)="/gi)].map((m) => m[1]);
      assert.equal(new Set(nomes).size, nomes.length, peca);
      if (peca.includes(K) && !peca.includes('stroke-opacity')) assert.doesNotMatch(peca, / stroke-width="(?!0")/, peca);
    }
  }
});
