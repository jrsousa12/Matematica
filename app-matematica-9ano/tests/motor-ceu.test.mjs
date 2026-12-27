import { test } from 'node:test';
import assert from 'node:assert/strict';
import { constelacao, estadoEstrela, linhaLigada, contagemBimestre, ritmo } from '../js/motor/ceu.js';

test('constelacao: n estrelas dentro da caixa e sempre iguais', () => {
  for (const n of [1, 11, 14, 17]) {
    const p = constelacao(n, 3);
    assert.equal(p.length, n);
    p.forEach(({ x, y }) => { assert.ok(x >= 0 && x <= 100, `x ${x}`); assert.ok(y >= 0 && y <= 60, `y ${y}`); });
  }
  assert.deepEqual(constelacao(17, 2), constelacao(17, 2));
  assert.notDeepEqual(constelacao(17, 2), constelacao(17, 3));
});

test('estadoEstrela segue a situação da habilidade', () => {
  assert.equal(estadoEstrela({ aberta: false }), 'apagada');
  assert.equal(estadoEstrela({ aberta: true, situacao: 'nova' }), 'contorno');
  assert.equal(estadoEstrela({ aberta: true, situacao: 'em_breve' }), 'contorno');
  assert.equal(estadoEstrela({ aberta: true, situacao: 'reforco' }), 'brilhando');
  assert.equal(estadoEstrela({ aberta: true, situacao: 'dominada', medalha: 'prata' }), 'acesa');
  assert.equal(estadoEstrela({ aberta: true, situacao: 'dominada', medalha: 'ouro' }), 'ouro');
});

test('linha liga só entre dominadas; contagem do bimestre', () => {
  assert.ok(linhaLigada('acesa', 'ouro'));
  assert.ok(!linhaLigada('acesa', 'brilhando'));
  const c = contagemBimestre([{ aberta: false }, { aberta: true, situacao: 'dominada' }, { aberta: true, situacao: 'nova' }]);
  assert.deepEqual(c, { total: 3, abertas: 2, acesas: 1 });
});

test('ritmo: cada estrela no seu tempo, sempre o mesmo', () => {
  const lista = Array.from({ length: 17 }, (_, i) => ritmo(i, 2));
  lista.forEach(({ t, a }) => { assert.ok(t >= 2.6 && t <= 4.8, `t ${t}`); assert.ok(a <= 0 && a >= -8, `a ${a}`); });
  assert.ok(new Set(lista.map((r) => r.t)).size > 10);
  assert.deepEqual(ritmo(3, 2), ritmo(3, 2));
  assert.notDeepEqual(ritmo(3, 2), ritmo(3, 1));
});
