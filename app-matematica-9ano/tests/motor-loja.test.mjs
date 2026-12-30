import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITENS, lojaVazia, podeComprar, comprar, escolherTema, dicaPermitida, alternativasRiscadas, ofertaDoDia, precoHoje, gastar, AVATARES, avatarTem, avatarAtual, escolherAvatar, creditarGratis, gastarDica, totalDicas, LIMITE_DICAS_GRATIS } from '../js/motor/loja.js';

const item = (id) => ITENS.find((i) => i.id === id);
const dia = '2027-02-15';

test('comprar desconta as moedas e guarda no estoque', () => {
  const preco = precoHoje(item('dica'), dia);
  const r = comprar(item('dica'), { moedas: 100 }, lojaVazia(), { nivel: 1, dia, quando: 'x' });
  assert.equal(r.progresso.moedas, 100 - preco);
  assert.equal(r.loja.dicas, 1);
  assert.equal(r.loja.compras.length, 1);
});

test('não compra sem moedas, acima do máximo, tema repetido ou tema de nível alto', () => {
  assert.equal(podeComprar(item('protecao'), { moedas: 10, nivel: 1, dia }).motivo, 'Moedas insuficientes');
  assert.match(podeComprar(item('dica'), { moedas: 999, nivel: 1, loja: { dicas: 5 }, dia }).motivo, /Máximo/);
  assert.equal(podeComprar(item('aurora'), { moedas: 999, nivel: 1, loja: { temas: ['aurora'] }, dia }).motivo, 'Você já tem');
  assert.equal(podeComprar(item('por-do-sol'), { moedas: 999, nivel: 2, dia }).motivo, 'Abre no nível 5');
  assert.throws(() => comprar(item('protecao'), { moedas: 0 }, lojaVazia(), { nivel: 1, dia }));
});

test('tema comprado vira o tema do céu; só escolhe tema que tem', () => {
  const r = comprar(item('aurora'), { moedas: 500 }, lojaVazia(), { nivel: 1, dia, quando: 'x' });
  assert.equal(r.loja.tema, 'aurora');
  assert.equal(escolherTema(r.loja, null).tema, null);
  assert.equal(escolherTema(r.loja, 'nebulosa').tema, 'aurora');
});

test('oferta do dia: mesmo item no mesmo dia, 20% mais barato', () => {
  const id = ofertaDoDia(dia);
  assert.equal(ofertaDoDia(dia), id);
  assert.equal(precoHoje(item(id), dia), Math.round(item(id).preco * 0.8));
});

test('dica só em difícil de múltipla escolha, fora do simulado, com estoque', () => {
  const q = { id: 'q1', tipo: 'multipla_escolha', dificuldade: 'dificil', correta: 'B' };
  assert.ok(dicaPermitida(q, 'missao', { dicas: 1 }));
  assert.ok(!dicaPermitida(q, 'simulado', { dicas: 1 }));
  assert.ok(!dicaPermitida(q, 'missao', { dicas: 0 }));
  assert.ok(!dicaPermitida({ ...q, dificuldade: 'media' }, 'missao', { dicas: 1 }));
  const r = alternativasRiscadas(q);
  assert.equal(r.length, 1);
  assert.notEqual(r[0], 'B');
  assert.deepEqual(alternativasRiscadas(q), r);
  assert.equal(gastar({ dicas: 1 }, 'dicas').dicas, 0);
});

test('dica numa questão de 5 alternativas: risca 2 erradas diferentes e sobram 3', () => {
  const vistas = new Set();
  for (let i = 0; i < 40; i++) {
    const r = alternativasRiscadas({ id: `q${i}`, correta: 'E', alternativas: ['1', '2', '3', '4', '5'] });
    assert.equal(new Set(r).size, 2);
    assert.ok(!r.includes('E'));
    r.forEach((l) => vistas.add(l));
  }
  assert.deepEqual([...vistas].sort(), ['A', 'B', 'C', 'D']);
});

test('símbolos do perfil: 3 de graça, os outros se compram; só usa o que tem', () => {
  const av = (id) => AVATARES.find((a) => a.id === id);
  assert.equal(AVATARES.length, 8);
  assert.equal(AVATARES.filter((a) => a.preco === 0).length, 3);
  assert.equal(avatarAtual(lojaVazia()), 'foguete');
  assert.ok(avatarTem(lojaVazia(), 'lua') && !avatarTem(lojaVazia(), 'cometa'));
  assert.equal(escolherAvatar(lojaVazia(), 'cometa').avatar, null);
  assert.equal(escolherAvatar(lojaVazia(), 'lua').avatar, 'lua');
  assert.throws(() => comprar(av('cometa'), { moedas: 10 }, lojaVazia(), { nivel: 1, dia, quando: 'x' }));
  const r = comprar(av('cometa'), { moedas: 100 }, lojaVazia(), { nivel: 1, dia, quando: 'x' });
  assert.equal(r.progresso.moedas, 40);
  assert.equal(avatarAtual(r.loja), 'cometa');
  assert.ok(!podeComprar(av('cometa'), { moedas: 100, nivel: 1, loja: r.loja, dia }).ok);
  assert.ok(!ITENS.some((i) => i.tipo === 'avatar'));
});

test('dicas grátis: 1 por dia, uma vez por dia, acumulam até 3, grátis gastam primeiro', () => {
  assert.equal(LIMITE_DICAS_GRATIS, 3);
  let l = creditarGratis(lojaVazia(), '2027-02-15');
  assert.equal(l.dicas_gratis, 1);
  assert.equal(creditarGratis(l, '2027-02-15').dicas_gratis, 1);
  l = creditarGratis(l, '2027-02-16');
  assert.equal(l.dicas_gratis, 2);
  assert.equal(creditarGratis({ ...l, dicas_gratis: 6 }, '2027-02-17').dicas_gratis, 3, 'quem tinha 6 (regra antiga) fica com 3');
  for (let d = 17; d < 25; d++) l = creditarGratis(l, `2027-02-${d}`);
  assert.equal(l.dicas_gratis, LIMITE_DICAS_GRATIS);
  const g = gastarDica({ ...l, dicas: 3 });
  assert.equal(g.dicas_gratis, LIMITE_DICAS_GRATIS - 1);
  assert.equal(g.dicas, 3);
  assert.equal(gastarDica({ dicas: 3, dicas_gratis: 0 }).dicas, 2);
  assert.equal(totalDicas({ dicas: 3, dicas_gratis: 2 }), 5);
});
