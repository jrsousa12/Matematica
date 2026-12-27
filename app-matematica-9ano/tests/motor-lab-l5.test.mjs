import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/motor/lab-pitagoras.js';
import * as Q from '../js/motor/lab-quem-e.js';

test('Pitágoras: conta, raiz exata e aproximada, limites', () => {
  assert.deepEqual([P.quadrado({ b: 6, c: 8 }), P.hipotenusa({ b: 6, c: 8 }), P.hipotenusa({ b: 1, c: 1 }), P.ajustar(0, 40)], [100, '= 10', '≈ 1,41', { b: 1, c: 12 }]);
  assert.equal(P.fraseMudou({ b: 3, c: 4 }), '3² + 4² = 9 + 16 = 25. A raiz é exata: a hipotenusa mede 5.');
  assert.equal(P.fraseMudou({ b: 2, c: 4 }), '2² + 4² = 4 + 16 = 20. A hipotenusa mede √20, cerca de 4,47.');
});

test('Pitágoras: trocar etapas e desafios', () => {
  assert.deepEqual([P.trocar([2, 0, 1], 0, 1), P.trocar([2, 0, 1], 0, -1), P.trocar([2, 0, 1], 2, 1)], [[0, 2, 1], [2, 0, 1], [2, 0, 1]]);
  for (const d of P.DESAFIOS) {
    assert.equal(d.etapas.length, 4); assert.equal(d.ok(d.comeco), false); assert.ok(d.ok({ ordem: [0, 1, 2, 3] })); assert.ok(d.certo().length > 20);
    assert.match(d.errado({ ordem: [1, 0, 2, 3] }), /primeira etapa/); assert.match(d.errado({ ordem: [0, 2, 1, 3] }), /^A 1ª etapa está no lugar\. Confira a 2ª/);
    assert.match(d.errado({ ordem: [0, 1, 3, 2] }), /^As 2 primeiras.*Confira a 3ª/);
  }
});

test('Quem é este: o tipo bate com o gráfico, e o recorte fica em cima da curva', () => {
  const tipos = Q.FIGURAS.map(Q.tipo);
  assert.deepEqual(new Set(tipos), new Set(['sobe', 'desce', 'cima', 'baixo']));
  for (const f of [...Q.FIGURAS, Q.DESAFIOS[0].figura, Q.DESAFIOS[1].figura]) {
    assert.equal(Q.valor(f, f.centro[0]), f.centro[1]);
    const [a, b, c] = [-1, 0, 1].map((x) => Q.valor(f, x)); const curva = a + c - 2 * b;
    assert.equal(Q.tipo(f), curva > 0 ? 'cima' : curva < 0 ? 'baixo' : c > a ? 'sobe' : 'desce');
  }
});

test('Quem é este: respostas, dicas e desafios', () => {
  assert.match(Q.fraseResposta({ figura: 0, resposta: 'cima' }), /^Isso: parábola para cima/); assert.match(Q.fraseResposta({ figura: 0, resposta: 'sobe' }), /inclinação muda/);
  assert.match(Q.dica('sobe', 'cima'), /igual no pedaço todo/); assert.match(Q.dica('sobe', 'desce'), /sobe ou desce/); assert.match(Q.dica('cima', 'baixo'), /que lado/);
  assert.deepEqual([0, 1, 3].map((z) => Q.fraseZoom(z).slice(0, 8)), ['De perto', 'Mais lon', 'De longe']);
  assert.deepEqual(Q.DESAFIOS.map((d) => d.opcoes.filter(([v]) => d.ok({ resposta: v })).map(([v]) => v).join()), ['desce', 'baixo', 'certa']);
  for (const d of Q.DESAFIOS) { assert.equal(d.ok(d.comeco), false); assert.match(d.errado(d.comeco), /Toque/); assert.ok(d.certo().length > 20); for (const [v] of d.opcoes) if (!d.ok({ resposta: v })) assert.ok(d.errado({ resposta: v }).length > 30); }
});
