import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/motor/lab-equacao.js';
import * as M from '../js/motor/lab-medidas.js';

const eq = (a, b, c, d) => ({ a, b, c, d });
test('equação: escrita com sinais certos', () => {
  assert.deepEqual([eq(2, 6, 0, 14), eq(1, 0, 0, 4), eq(-1, -7, 3, 0), eq(0, 0, -2, 5)].map(E.escrever), ['2x + 6 = 14', 'x = 4', '−x − 7 = 3x', '0 = −2x + 5']);
  assert.deepEqual(E.OPERACOES.map((o) => E.nomeOp(o, 2)), ['− 2', '+ 2', '− 2x', '+ 2x', '÷ 2']);
});

test('equação: nenhuma operação muda a solução', () => {
  for (const p of [...E.EXEMPLOS, ...E.DESAFIOS.map((d) => d.comeco)]) {
    const x = E.solucao(p); assert.ok(Number.isInteger(x));
    for (const op of E.OPERACOES) for (let n = 1; n <= 12; n++) if (E.pode(p, op, n)) {
      const q = E.aplicar(p, op, n);
      assert.equal(E.solucao(q), x); assert.ok(Object.values(q).every(Number.isInteger)); assert.equal(q.a * x + q.b, q.c * x + q.d);
    }
  }
  assert.deepEqual([E.pode(eq(2, 6, 0, 14), '/', 2), E.pode(eq(2, 6, 0, 14), '/', 1), E.pode(eq(2, 6, 0, 13), '/', 2), E.pode(eq(1, 95, 0, 3), '+', 5)], [true, false, false, false]);
});

test('equação: frases de cada passo', () => {
  const f = (p, op, n) => E.fraseOp(p, E.aplicar(p, op, n), op, n);
  assert.equal(f(eq(2, 6, 0, 14), '-', 6), 'Tirou 6 dos dois lados. Um termo sumiu: está mais perto do x sozinho.');
  assert.equal(f(eq(2, 6, 0, 14), '+', 1), 'Somou 1 aos dois lados. Continua equilibrada, mas nenhum termo sumiu.');
  assert.equal(f(eq(2, 6, 0, 14), '/', 2), 'Dividiu os dois lados por 2. Os números ficaram menores.');
  assert.equal(f(eq(3, 0, 2, 5), '-x', 2), 'Tirou 2x dos dois lados. Pronto: x = 5.');
  assert.match(E.oQueFalta(eq(3, 0, 0, 15)), /multiplicado por 3/); assert.match(E.oQueFalta(eq(-1, 0, 0, 5)), /negativo/);
  assert.match(E.oQueFalta(eq(0, 5, 2, -7)), /O − 7 ainda/); assert.match(E.oQueFalta(eq(2, 1, 1, 5)), /dos dois lados/);
});

test('equação: desafios não começam prontos; servem os dois lados', () => {
  assert.deepEqual(E.DESAFIOS.map((d) => E.solucao(d.comeco)), [5, 4, 6]);
  E.DESAFIOS.forEach((d) => { assert.equal(d.ok(d.comeco), false); assert.ok(d.ok(eq(1, 0, 0, E.solucao(d.comeco))) && d.ok(eq(0, E.solucao(d.comeco), 1, 0))); });
  assert.match(E.DESAFIOS[1].certo(), /Prova: 5 × 4 \+ 3 = 23 e 2 × 4 \+ 15 = 23/); assert.match(E.DESAFIOS[2].certo(), /4 × 6 − 7 = 17/);
});

test('medidas: ler o número do jeito brasileiro', () => {
  const casos = { '2,4': 2.4, '2.400': 2400, '1.234,5': 1234.5, '2.4': 2.4, '0.350': 0.35, ' 150 ': 150, '7,': 7, '': null, abc: null, '-3': null, '1.2.3': null, '1.2,3': null, 9999999999999: null };
  for (const [t, v] of Object.entries(casos)) assert.equal(M.ler(t), v, t);
});

const de = (grandeza, a, b) => ({ grandeza, de: a, para: b, texto: '1', resposta: '' });
test('medidas: conversões conferidas na ida e na volta', () => {
  assert.deepEqual([M.converter(de('comprimento', 0, 1), 2.4), M.converter(de('capacidade', 2, 1), 350), M.converter(de('area', 1, 2), 3), M.converter(de('tempo', 0, 2), 1.5), M.converter(de('massa', 3, 0), 5e9)], [2400, 0.35, 30000, 5400, 5]);
  for (const [g, { unidades, fatores }] of Object.entries(M.GRANDEZAS)) {
    assert.equal(fatores.length, unidades.length - 1);
    unidades.forEach((_, a) => unidades.forEach((__, b) => assert.ok(Math.abs(M.converter(de(g, b, a), M.converter(de(g, a, b), 7.25)) - 7.25) < 1e-6)));
  }
  assert.deepEqual([M.cientifica(2400), M.cientifica(0.00035), M.cientifica(0), M.cientifica(5)], ['2,4 × 10³', '3,5 × 10⁻⁴', '0', '5 × 10⁰']);
  assert.deepEqual([M.porExtenso(1e-9), M.porExtenso(0), M.porExtenso(2500)], ['1 × 10⁻⁹', '0', '2.500']);
  assert.deepEqual([M.conta(de('tempo', 0, 1)), M.conta(de('area', 2, 1)), M.conta(de('area', 1, 1))], ['× 60', '÷ 10.000', 'mesma unidade']);
});

test('medidas: o resultado é exato, ou diz que é aproximado', () => {
  const r = (g, a, b, texto) => Object.values(M.resultado({ ...de(g, a, b), texto })).join(' | ');
  assert.equal(r('comprimento', 0, 1, '123,456'), '= | 123.456 | 1,23456 × 10⁵');
  assert.equal(r('comprimento', 0, 1, '99,99999'), '= | 99.999,99 | 9,999999 × 10⁴');
  assert.equal(r('comprimento', 3, 0, '1,23456'), '= | 0,00000123456 | 1,23456 × 10⁻⁶');
  assert.equal(r('tempo', 1, 0, '100'), '≈ | 1,667 | 1,667 × 10⁰'); assert.equal(r('tempo', 1, 0, '90'), '= | 1,5 | 1,5 × 10⁰');
});

test('medidas: frases e desafios', () => {
  assert.match(M.fraseMudou(de('comprimento', 0, 1)), /m é menor que km.*multiplica por 1\.000/); assert.match(M.fraseMudou(de('comprimento', 1, 0)), /km é maior que m.*divide/);
  assert.match(M.fraseMudou({ ...de('tempo', 0, 1), texto: '' }), /Digite/); assert.match(M.fraseMudou(de('tempo', 1, 1)), /não muda/);
  const [a, b, c] = M.DESAFIOS; const r = (d, resposta) => ({ ...d.comeco, resposta });
  assert.ok(a.ok(r(a, '3.500')) && a.ok(r(a, '3500,0')) && b.ok(r(b, '0,75')) && b.ok(r(b, '.75')) === false && c.ok(r(c, '20.000')));
  M.DESAFIOS.forEach((d) => { assert.equal(d.ok(d.comeco), false); assert.ok(d.certo().length > 20); assert.match(d.errado(d.comeco), /Digite a resposta/); });
  assert.match(a.errado(r(a, '3,5')), /repetiu/); assert.match(c.errado(r(c, '2')), /repetiu/); assert.match(a.errado(r(a, '350')), /× 100/); assert.match(a.errado(r(a, '0,0035')), /tem de ficar maior/); assert.match(a.errado(r(a, '35000')), /casas/);
  assert.match(b.errado(r(b, '7,5')), /÷ 100/); assert.match(b.errado(r(b, '750000')), /tem de ficar menor/); assert.match(c.errado(r(c, '200')), /quadrado de 100/);
});
