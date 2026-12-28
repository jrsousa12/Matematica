import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/motor/lab-cartesiano.js';
import * as F from '../js/motor/lab-funcao.js';
import * as G from '../js/motor/lab-segundo-grau.js';

const ab = (a, b) => ({ a, b });
test('plano: médio, distância, limites e frases', () => {
  assert.deepEqual([C.medio(ab([2, 5], [8, 1])), C.distancia(ab([1, 2], [4, 6])), C.distancia(ab([0, 0], [1, 1])), C.par([-0.5, 3])], [[5, 3], '5', '√2 ≈ 1,41', '(−0,5, 3)']);
  assert.deepEqual(C.mover(ab([0, 0], [1, 1]), 'a', 9, -9).a, [6, -6]);
  assert.match(C.fraseMudou(ab([1, 2], [4, 6])), /3² \+ 4² = 25, e a distância é 5\./); assert.match(C.fraseMudou(ab([1, 2], [1, 2])), /mesmo lugar/);
  assert.match(C.fraseMudou(ab([1, 2], [4, 2])), /horizontal: é só contar, 3/); assert.match(C.fraseMudou(ab([1, 2], [1, -2])), /vertical: é só contar, 4/);
});

test('plano: desafios conferidos em todos os pontos do quadro', () => {
  const certas = C.DESAFIOS.map((d) => {
    const r = [];
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) { const p = ab(d.comeco.a, [x, y]); if (d.ok(p)) { r.push(`${x},${y}`); assert.ok(d.certo(p).length > 20); } else assert.ok(d.errado(p).length > 20); }
    assert.equal(d.ok(d.comeco), false);
    return r;
  });
  assert.deepEqual([certas[0], certas[1]], [['3,2'], ['4,5']]);
  assert.deepEqual(certas[2], ['-6,-4', '-6,2', '-5,-5', '-5,3', '1,-5', '1,3', '2,-4', '2,2']);
  assert.match(C.DESAFIOS[0].errado(ab([-3, 2], [-3, -2])), /eixo x/); assert.match(C.DESAFIOS[2].errado(ab([-2, -1], [3, -1])), /mesma linha/);
});

const reta = (a, b) => ({ tipo: 'reta', a, b, c: 0 }); const par = (a, b, c) => ({ tipo: 'parabola', a, b, c });
test('função: lei, raízes e vértice', () => {
  assert.deepEqual([reta(1, 2), reta(-2, 3), reta(0, 0), reta(0, -4), par(1, -4, 3), par(-1, 0, 4), par(2, 1, 0)].map(F.lei), ['f(x) = x + 2', 'f(x) = −2x + 3', 'f(x) = 0', 'f(x) = −4', 'f(x) = x² − 4x + 3', 'f(x) = −x² + 4', 'f(x) = 2x² + x']);
  assert.deepEqual([F.raizes(reta(2, -3)), F.raizes(reta(0, 1)), F.raizes(par(1, -4, 3)), F.raizes(par(1, -2, 1)), F.raizes(par(1, 0, 1))], [[1.5], [], [1, 3], [1], []]);
  assert.deepEqual([F.vertice(par(1, -4, 3)), F.textoRaizes(par(1, 0, 1)), F.textoRaizes(reta(0, 0)), F.textoRaizes(par(1, 0, -2))], [[2, -1], 'não há', 'em todos os pontos', '−1,41 e 1,41']);
  for (let a = -3; a <= 3; a++) for (let b = -6; b <= 6; b++) for (let c = -6; c <= 6; c++) if (a) for (const x of F.raizes(par(a, b, c))) assert.ok(Math.abs(F.valor(par(a, b, c), x)) < 1e-9);
});

test('função: mudar, trocar de tipo e arrastar', () => {
  assert.deepEqual([F.mudar(par(1, 0, 0), 'a', -1).a, F.mudar(reta(1, 0), 'a', -1).a, F.mudar(reta(3, 0), 'a', 1).a, F.mudar(par(-1, 0, 0), 'a', 1).a], [-1, 0, 3, 1]);
  assert.deepEqual([F.trocarTipo(reta(0, 2), 'parabola').a, F.trocarTipo(reta(2, 2), 'parabola').a, F.trocarTipo(par(2, 2, 1), 'reta').a], [1, 2, 2]);
  assert.deepEqual([F.subir(reta(1, 0), 9).b, F.subir(par(1, 0, 0), -2).c], [6, -2]);
});

test('função: frases', () => {
  const f = F.fraseMudou;
  assert.match(f(reta(1, 0), par(1, 0, 0)), /parábola/); assert.match(f(par(1, 0, 0), reta(1, 0)), /reta/);
  assert.match(f(reta(1, 0), reta(0, 0)), /deitada/); assert.match(f(reta(1, 0), reta(2, 0)), /sobe 2/); assert.match(f(reta(1, 0), reta(-1, 0)), /desce 1/);
  assert.match(f(par(1, 0, 0), par(2, 0, 0)), /para cima/); assert.match(f(par(1, 0, 0), par(-1, 0, 0)), /para baixo/);
  assert.match(f(reta(1, 0), reta(1, -3)), /eixo y em −3: é o valor de f\(0\)\.$/); assert.match(f(par(1, 0, 0), par(1, 0, -4)), /Raízes: −2 e 2/);
  assert.match(f(par(1, 0, 1), par(1, 1, 1)), /x = −0,5\. Δ = −3: nenhuma/); assert.match(f(par(1, 1, 1), par(1, 2, 1)), /uma raiz/); assert.match(f(par(1, 2, 1), par(1, 3, 1)), /duas/);
});

test('função: desafios conferidos em todos os valores', () => {
  const certas = F.DESAFIOS.map((d) => {
    const r = [];
    for (let a = -3; a <= 3; a++) for (let b = -6; b <= 6; b++) for (let c = -6; c <= 6; c++) {
      if (d.comeco.tipo === 'parabola' ? a === 0 : c !== 0) continue;
      const p = { ...d.comeco, a, b, c }; if (d.ok(p)) { r.push(F.lei(p)); assert.ok(d.certo(p).length > 20); } else assert.ok(d.errado(p).length > 20);
    }
    assert.equal(d.ok(d.comeco), false);
    return r;
  });
  assert.deepEqual(certas, [['f(x) = −2x + 3'], ['f(x) = 3x − 1'], ['f(x) = −x² + 4x − 3', 'f(x) = x² − 4x + 3']]);
  F.DESAFIOS[1].pontos.forEach(([x, y]) => assert.equal(F.valor(reta(3, -1), x), y));
  assert.match(F.DESAFIOS[0].errado(reta(0, 3)), /fica deitada\.$/); assert.match(F.DESAFIOS[0].errado(reta(1, 3)), /sobe 1 a cada passo\.$/); assert.match(F.DESAFIOS[0].errado(reta(-1, 3)), /desce 1/);
});

test('2º grau: as raízes voltam pela equação que formaram', () => {
  for (let r = -5; r <= 5; r++) for (let s = -5; s <= 5; s++) assert.deepEqual(F.raizes(G.coeficientes({ r, s })), [...new Set([r, s])].sort((a, b) => a - b).map((v) => v || 0));
  assert.deepEqual([G.equacao({ r: -1, s: 3 }), G.equacao({ r: 2, s: -2 }), G.equacao({ r: 0, s: 0 })], ['x² − 2x − 3 = 0', 'x² − 4 = 0', 'x² = 0']);
  assert.match(G.fraseRaizes({ r: 2, s: 2 }), /Δ = 0.*x = 2/); assert.match(G.fraseRaizes({ r: 0, s: -3 }), /Com a = 1, a soma é −3.*produto é 0,.*Δ = 9/);
});
