import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/motor/lab-porcentagem.js';
import * as K from '../js/motor/lab-mercadinho.js';
import { mdc, numero, plural, reais } from '../js/motor/lab-numeros.js';

test('números: vírgula, milhar, menos de verdade e centavos só quando há', () => {
  assert.deepEqual([numero(1234.5), numero(-3), numero(-0.001), numero(0.35), mdc(-8, 12)], ['1.234,5', '−3', '0', '0,35', 4]);
  assert.deepEqual([reais(6000), reais(6050), reais(123400), plural(1, 'mês', 'meses'), plural(0, 'mês', 'meses')], ['R$ 60', 'R$ 60,50', 'R$ 1.234', '1 mês', '0 meses']);
});

const base = { tipo: 'desconto', preco: 80, taxa: 25, meses: 1 };
test('porcentagem: desconto, acréscimo e juros simples', () => {
  assert.deepEqual([P.mudanca(base), P.final(base), P.porcentoFinal(base)], [2000, 6000, 75]);
  assert.equal(P.final({ ...base, tipo: 'acrescimo' }), 10000);
  assert.deepEqual([P.mudanca({ tipo: 'juros', preco: 500, taxa: 2, meses: 6 }), P.final({ tipo: 'juros', preco: 500, taxa: 2, meses: 6 })], [6000, 56000]);
  assert.deepEqual(P.ajustar({ tipo: 'juros', preco: 900, taxa: 40, meses: 0 }), { tipo: 'juros', preco: 500, taxa: 10, meses: 1 });
  assert.equal(P.ajustar({ ...base, taxa: 7 }).taxa, 5);
});

test('porcentagem: arrastar leva a taxa (ou os meses) para debaixo do dedo, sem passar do limite', () => {
  assert.deepEqual([P.aoArrastar(base, 60).taxa, P.aoArrastar(base, -9).taxa, P.aoArrastar(base, 130).taxa], [40, 100, 0]);
  assert.equal(P.aoArrastar({ ...base, tipo: 'acrescimo' }, 131).taxa, 30);
  const j = { tipo: 'juros', preco: 100, taxa: 10, meses: 1 };
  assert.deepEqual([P.aoArrastar(j, 151).meses, P.aoArrastar(j, 20).meses], [5, 1]);
  for (const [t] of P.TIPOS) for (const m of [1, 12]) { const p = P.ajustar({ tipo: t, preco: 100, taxa: 100, meses: m }); assert.ok(P.porcentoFinal(p) >= 0 && P.porcentoFinal(p) <= P.escala(t), t); }
});

test('porcentagem: "O que mudou?" mostra a conta', () => {
  assert.equal(P.fraseMudou(base), '25% de R$ 80 são R$ 20. Tirar 25% é pagar 75% do preço: 0,75 × 80 = 60.');
  assert.match(P.fraseMudou({ ...base, tipo: 'acrescimo' }), /Somar 25% é pagar 125% do preço: 1,25 × 80 = 100/);
  assert.match(P.fraseMudou({ ...base, taxa: 0 }), /não muda/); assert.match(P.fraseMudou({ ...base, taxa: 100 }), /de graça/);
  assert.equal(P.fraseMudou({ tipo: 'juros', preco: 500, taxa: 2, meses: 1 }), '2% de R$ 500 são R$ 10 por mês. Em 1 mês: R$ 10 de juros.');
});

test('porcentagem: cada desafio tem uma resposta só e explica o erro', () => {
  const certas = P.DESAFIOS.map((d) => {
    const chave = d.mexe[0]; const l = chave === 'meses' ? P.MESES : P.limitesTaxa(d.comeco.tipo); const r = [];
    for (let v = l.min; v <= l.max; v += l.passo) { const p = { ...d.comeco, [chave]: v }; if (d.ok(p)) { r.push(v); d.certo(p); } else assert.ok(d.errado(p).length > 30); }
    return r.join();
  });
  assert.deepEqual(certas, ['25', '15', '6']);
  assert.match(P.DESAFIOS[1].errado(P.DESAFIOS[1].comeco), /em reais, não em porcentagem/);
  assert.match(P.DESAFIOS[1].errado({ ...P.DESAFIOS[1].comeco, taxa: 10 }), /10% de 200/);
  P.DESAFIOS.forEach((d) => assert.equal(d.ok(d.comeco), false));
});

const c = (orcamento, ...q) => ({ orcamento, q });
test('mercadinho: gasto, saldo, conta e frases', () => {
  assert.deepEqual([K.gasto(c(60, 2, 6, 0, 0)), K.saldo(c(30, 1, 0, 0, 1)), K.conta(c(60, 2, 6, 0, 0)), K.conta(c(60, 0, 0, 0, 0))], [60, -10, '2 × 18 + 6 × 4 = 60', 'Carrinho vazio']);
  assert.deepEqual([K.mudar(c(60, 0, 9, 1, 0), 0, -1).q, K.mudar(c(60, 0, 9, 1, 0), 1, 1).q, K.mudar(c(60, 0, 9, 1, 0), 2, 1).q], [[0, 9, 1, 0], [0, 9, 1, 0], [0, 9, 2, 0]]);
  assert.match(K.fraseMudou(c(60, 1, 0, 0, 0)), /60 − 18 = 42\. Sobram R\$ 42/); assert.match(K.fraseMudou(c(30, 1, 0, 0, 1)), /Passou R\$ 10/);
  assert.match(K.fraseMudou(c(60, 2, 6, 0, 0)), /sem sobrar nada/); assert.match(K.fraseMudou(c(60, 0, 0, 0, 0)), /vazio/);
});

test('mercadinho: respostas certas dos 3 desafios, conferidas em todas as compras possíveis', () => {
  const certas = K.DESAFIOS.map((d) => {
    const r = [];
    for (let a = 0; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let e = 0; e <= 9; e++) for (let f = 0; f <= 9; f++) {
      const p = c(d.comeco.orcamento, a, b, e, f);
      if (d.ok(p)) { r.push(p.q.join('')); assert.ok(d.certo(p).length > 20); } else assert.ok(d.errado(p).length > 10);
    }
    return r;
  });
  assert.deepEqual([certas[0], certas[2]], [['2600'], ['0550']]);
  assert.ok(certas[1].length > 3 && certas[1].includes('1230'));
  const [a, b, k] = K.DESAFIOS;
  assert.match(a.errado(c(60, 2, 0, 1, 0)), /só cadernos e lápis/); assert.match(a.errado(c(60, 1, 1, 0, 0)), /1 caderno\. O pedido/); assert.match(a.errado(c(60, 2, 5, 0, 0)), /Sobram R\$ 4/);
  assert.match(b.errado(c(50, 1, 8, 0, 0)), /com 2 produtos/); assert.match(b.errado(c(50, 1, 0, 0, 0)), /Sobram R\$ 32/);
  assert.match(k.errado(c(70, 1, 0, 0, 0)), /só tem/); assert.match(k.errado(c(70, 0, 2, 1, 0)), /2 lápis e 1 régua/); assert.match(k.errado(c(70, 0, 6, 6, 0)), /Passou/); assert.match(k.errado(c(70, 0, 4, 4, 0)), /Ainda dá/);
});
