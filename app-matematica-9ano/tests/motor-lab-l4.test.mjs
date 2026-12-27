import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../js/motor/lab-espaco.js';
import * as S from '../js/motor/lab-sorte.js';
import * as B from '../js/motor/lab-barras.js';

test('espaço amostral: tamanhos, marcar e desmarcar, probabilidade', () => {
  assert.deepEqual(Object.keys(A.EXPERIMENTOS).map((e) => A.total({ experimento: e })), [4, 6, 12, 36]);
  let p = { experimento: 'dado', marcados: [] };
  p = A.alternar(A.alternar(p, 5), 1); assert.deepEqual(p.marcados, [1, 5]); assert.deepEqual(A.alternar(p, 5).marcados, [1]);
  assert.deepEqual([A.probabilidade(3, 12), A.probabilidade(1, 6), A.probabilidade(0, 4), A.probabilidade(1, 8)], ['3/12 = 1/4 = 25%', '1/6 ≈ 16,7%', '0/4 = 0%', '1/8 = 12,5%']);
  assert.match(A.fraseMudou({ experimento: 'dado', marcados: [] }), /impossível/); assert.match(A.fraseMudou({ experimento: 'moedas', marcados: [0, 1, 2, 3] }), /certo.*100%/);
  assert.match(A.fraseMudou(p), /^2 favoráveis em 6 possíveis: 2\/6 = 1\/3 ≈ 33,3%/); assert.match(A.fraseMudou({ ...p, marcados: [0] }), /^1 favorável/);
  assert.equal(A.nomeResultado(['C', 4]), 'cara e 4');
});

test('espaço amostral: desafios conferidos com a contagem direta', () => {
  const certas = [[0, 1, 2], [1, 3, 5], [11, 16, 21, 26, 31]]; // 2+6, 3+5, 4+4, 5+3, 6+2 na grade de 6 em 6
  A.DESAFIOS.forEach((d, i) => {
    const com = (marcados) => ({ ...d.comeco, marcados });
    assert.ok(d.ok(com(certas[i]))); assert.equal(d.ok(d.comeco), false);
    assert.match(d.errado(d.comeco), /Toque/); assert.match(d.errado(com(certas[i].slice(1))), /ainda falta/);
    assert.match(d.errado(com([...certas[i], A.total(d.comeco) - 1])), /não serve/);
  });
  assert.match(A.DESAFIOS[2].certo(), /5\/36 ≈ 13,9%/); assert.match(A.DESAFIOS[0].errado({ experimento: 'moedas', marcados: [3] }), /"coroa e coroa"/);
});

// Sorteio previsível: o 6 (ou a cara) sai uma vez a cada "de" lançamentos
const cada = (de) => { let i = 0; return () => (i++ % de === 0 ? 0 : 0.99); };
test('sorte: lançar soma, guarda o caminho e respeita o limite', () => {
  let p = S.lancar(S.zerar('moeda'), 10, cada(2));
  assert.deepEqual([p.vezes, p.certos, S.frequencia(p), p.linha.length, S.frequencia(S.zerar('moeda'))], [10, 5, 50, 10, 0]);
  p = S.lancar(p, 9999, cada(2));
  assert.equal(p.vezes, S.MAXIMO); assert.equal(p.linha.length, 270); assert.deepEqual(p.linha.slice(0, 3), [[1, 1], [2, 1], [3, 2]]); assert.deepEqual(p.linha.at(-1), [p.vezes, p.certos]);
  assert.equal(S.lancar(p, 10, cada(2)).vezes, S.MAXIMO);
  const q = S.lancar(S.lancar(S.zerar('moeda'), 100, cada(2)), 1, cada(2)); // o último ponto aparece sempre, mas não se acumula
  assert.deepEqual([q.linha.length, S.lancar(q, 1, cada(2)).linha.length], [101, 101]);
  let e = 7; const acaso = () => { e = (e * 16807) % 2147483647; return e / 2147483647; };
  assert.ok(Math.abs(S.frequencia(S.lancar(S.zerar('dado'), 5000, acaso)) - 100 / 6) < 2);
});

test('sorte: frases conforme a quantidade e a distância', () => {
  assert.match(S.fraseMudou(S.zerar('dado')), /probabilidade de sair o 6 é 1\/6/);
  assert.match(S.fraseMudou(S.lancar(S.zerar('moeda'), 1, cada(2))), /1 de 1: 100%\. Com poucos/);
  assert.match(S.fraseMudou(S.lancar(S.zerar('moeda'), 100, cada(2))), /chega perto/); assert.match(S.fraseMudou(S.lancar(S.zerar('moeda'), 100, cada(3))), /Lance mais/);
});

test('sorte: desafios', () => {
  const [a, b, c] = S.DESAFIOS;
  S.DESAFIOS.forEach((d) => assert.equal(d.ok(d.comeco), false));
  const boa = S.lancar(a.comeco, 100, cada(2)); assert.ok(a.ok(boa)); assert.match(a.certo(boa), /50% dos 100/);
  assert.match(a.errado(S.lancar(a.comeco, 99, cada(2))), /Foram 99/); assert.match(a.errado(S.lancar(a.comeco, 100, cada(3))), /está em 34%/);
  assert.deepEqual([S.mudarPalpite(b.comeco, 1).palpite, S.mudarPalpite(b.comeco, -1).palpite], [5, 0]);
  assert.ok(b.ok({ ...b.comeco, palpite: 10 })); assert.match(b.certo(), /60 ÷ 6 = 10/); assert.match(b.errado({ palpite: 5 }), /pouco/); assert.match(b.errado({ palpite: 30 }), /muito/);
  for (const [vezes, certos, vale] of [[300, 41, true], [310, 61, true], [300, 40, false], [310, 62, false], [299, 50, false]]) assert.equal(c.ok({ ...c.comeco, vezes, certos }), vale, `${certos} em ${vezes}`);
  const seis = S.lancar(c.comeco, 300, cada(6)); assert.ok(c.ok(seis)); assert.match(c.certo(seis), /16,7%/); assert.equal(c.ok(S.lancar(c.comeco, 300, cada(2))), false);
});

const v = (...valores) => ({ valores });
test('barras: média, mediana e moda', () => {
  assert.deepEqual([B.media(v(6, 8, 5, 8, 8)), B.mediana(v(6, 8, 5, 8, 8)), B.modas(v(6, 8, 5, 8, 8))], [7, 8, [8]]);
  assert.deepEqual([B.textoModa(v(1, 2, 3, 4, 5)), B.textoModa(v(4, 4, 2, 2, 9))], ['não há', '2 e 4']);
  assert.deepEqual([B.mudar(v(1, 2, 3, 4, 5), 2, 14).valores, B.mudar(v(1, 2, 3, 4, 5), 0, -3).valores], [[1, 2, 10, 4, 5], [0, 2, 3, 4, 5]]);
  assert.equal(B.fraseMudou(v(4, 7, 3, 9, 7), v(4, 7, 3, 10, 7)), 'Média: 31 ÷ 5 = 6,2. A mediana continuou 7: o valor do meio não mudou.');
  assert.match(B.fraseMudou(v(1, 2, 3, 4, 5), v(1, 2, 9, 4, 5)), /foi de 3 para 4, o valor do meio de 1, 2, 4, 5, 9/);
});

test('barras: desafios têm resposta e explicam o erro', () => {
  const [a, b, c] = B.DESAFIOS;
  B.DESAFIOS.forEach((d) => assert.equal(d.ok(d.comeco), false));
  assert.ok(a.ok(v(6, 6, 6, 6, 6)) && b.ok(v(2, 3, 5, 8, 9)) && c.ok(v(8, 8, 7, 4, 3)));
  assert.equal(c.ok(v(8, 8, 7, 7, 0)), false); // duas modas
  [a, b, c].forEach((d) => assert.ok(d.certo(v(8, 8, 7, 4, 3)).length > 20));
  assert.match(a.errado(a.comeco), /soma é 25/); assert.match(b.errado(b.comeco), /do meio é 4/); assert.match(b.errado(v(1, 2, 5, 6, 7)), /média é 4,2/);
  assert.match(c.errado(c.comeco), /não há/); assert.match(c.errado(v(8, 8, 1, 2, 3)), /moda está certa/);
});
