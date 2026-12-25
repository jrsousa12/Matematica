// Miniaturas de "Jogos e laboratórios": uma por laboratório, só cores de token e nada solto no desenho.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { miniatura } from '../js/ui/miniaturas.js';
import { LABS } from '../js/ui/labs-jogos.js';

// jogos.js abre o banco (Dexie); aqui basta a lista de ids escrita nele.
const idsJogos = [...readFileSync(new URL('../js/ui/jogos.js', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)', cod:/g)].map((m) => m[1]);
const todos = [...idsJogos, ...LABS.map((l) => l.id)];

test('todo jogo e todo laboratório tem a sua miniatura, com o fundo certo', () => {
  assert.equal(idsJogos.length, 6);
  assert.equal(LABS.length, 12);
  for (const id of todos) assert.match(miniatura(id), new RegExp(`^<svg class="mini mini--${idsJogos.includes(id) ? 'jogo' : 'lab'}"`), id);
  assert.equal(new Set(todos.map(miniatura)).size, 18, 'nenhum desenho repetido');
});

test('só cores de token, escondida do leitor de tela e sem conta que falhou', () => {
  for (const id of todos) {
    const svg = miniatura(id);
    assert.doesNotMatch(svg, /#[0-9a-f]{3,6}\b|NaN|undefined/i, id);
    assert.match(svg, /aria-hidden="true"/, id);
    for (const [, cor] of svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)) assert.match(cor, /^(none|var\(--(ic|mini)-[\w-]+\))$/, `${id}: ${cor}`);
  }
});

test('os desenhos mostram a atividade de verdade', () => {
  assert.match(miniatura('equacao'), />2x<.*>6<.*>14</);
  assert.match(miniatura('mercadinho'), /R\$ 30/);
  assert.match(miniatura('medidas'), /150 km.*1,5×10/);
  assert.doesNotMatch(miniatura('mitos'), /=\s*a²/, 'o mito não aparece como regra');
});
