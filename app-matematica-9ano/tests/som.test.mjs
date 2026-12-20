// Sons (V6.3a): plano de notas de cada evento (a parte que não usa o navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planoDoSom, somPermitido } from '../js/ui/som.js';

test('acerto: duas notas, e cada acerto seguido sobe meio tom', () => {
  const a1 = planoDoSom('acerto', 1);
  const a2 = planoDoSom('acerto', 2);
  assert.equal(a1.length, 2);
  assert.ok(Math.abs(a2[0].f / a1[0].f - 2 ** (1 / 12)) < 1e-9);
  assert.equal(planoDoSom('acerto', 99)[0].f, planoDoSom('acerto', 7)[0].f, 'sobe no máximo 6 vezes');
});

test('erro é mais grave que o acerto; eventos desconhecidos ficam em silêncio', () => {
  assert.ok(planoDoSom('erro')[0].f < planoDoSom('acerto')[0].f);
  assert.deepEqual(planoDoSom('nada'), []);
  assert.equal(planoDoSom('nivel').length, 4);
  assert.equal(planoDoSom('moedas').length, 3);
});

test('simulado e diagnóstica nunca tocam', () => {
  for (const tipo of ['diagnostica', 'mini_simulado', 'simulado_codigo']) assert.equal(somPermitido({ tipo }), false);
  assert.equal(somPermitido({ tipo: 'missao' }), true); // sem localStorage vale o padrão: ligado
});

test('V6.8: som do domínio sobe e vibração só no que é bom', async () => {
  const { planoDoSom: p, planoVibracao } = await import('../js/ui/som.js');
  const d = p('dominio');
  assert.equal(d.length, 5);
  assert.ok(d.every((n, i) => i === 0 || n.f > d[i - 1].f));
  assert.deepEqual(planoVibracao('acerto'), [25]);
  assert.deepEqual(planoVibracao('erro'), []);
  assert.ok(planoVibracao('dominio').length > 1);
});

test('P5d: som do baú sobe em 5 notas e vibra em três toques', async () => {
  const { planoDoSom: p, planoVibracao } = await import('../js/ui/som.js');
  const n = p('bau');
  assert.equal(n.length, 5);
  assert.ok(n.every((x, i) => i === 0 || x.f > n[i - 1].f));
  assert.deepEqual(planoVibracao('bau'), [30, 40, 60]);
});
