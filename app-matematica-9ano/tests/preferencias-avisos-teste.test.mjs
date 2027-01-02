// Aviso dos visuais (app de teste): aparece até o aluno ver, e nunca para quem já escolheu um visual.
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.location = { pathname: '/Matematica/teste/' };
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const { mostrarAvisoVisuais, marcarAvisoVisuais, mostrarAvisoPassagem } = await import('../js/db/preferencias.js');

test('teste: o aviso dos visuais aparece até ser visto', () => {
  assert.equal(mostrarAvisoVisuais(), true);
  marcarAvisoVisuais();
  assert.equal(mostrarAvisoVisuais(), false, 'depois de visto, não volta');
});

test('teste: quem já escolheu um visual não vê o aviso, nem o da passagem', () => {
  for (const k of Object.keys(mem)) delete mem[k];
  mem.teste_mat9_visual = 'arquipelago';
  assert.equal(mostrarAvisoVisuais(), false);
  assert.equal(mostrarAvisoPassagem(), false);
});
