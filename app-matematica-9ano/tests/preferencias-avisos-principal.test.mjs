// Aviso da passagem para a Constelação (app principal): quem usava Caderno ou Arquipélago vê uma vez só.
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const { mostrarAvisoPassagem, marcarAvisoPassagem, mostrarAvisoVisuais } = await import('../js/db/preferencias.js');

test('principal: sem escolha antiga não há aviso nenhum', () => {
  assert.equal(mostrarAvisoPassagem(), false);
  assert.equal(mostrarAvisoVisuais(), false);
});

test('principal: quem usava um visual antigo vê o aviso uma vez só', () => {
  for (const antigo of ['caderno', 'arquipelago']) {
    for (const k of Object.keys(mem)) delete mem[k];
    mem.mat9_visual = antigo;
    assert.equal(mostrarAvisoPassagem(), true, antigo);
    marcarAvisoPassagem();
    assert.equal(mostrarAvisoPassagem(), false, 'e não volta');
  }
});
