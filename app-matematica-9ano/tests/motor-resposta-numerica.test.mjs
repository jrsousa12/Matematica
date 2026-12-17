import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerNumero, conferirNumerica } from '../js/motor/resposta-numerica.js';

const valor = (t) => { const l = lerNumero(t); return l && `${l.valor.n}/${l.valor.d}`; };

test('lê inteiros, decimais (vírgula ou ponto), frações e negativos', () => {
  assert.equal(valor('7'), '7/1');
  assert.equal(valor(' 0,5 '), '1/2');
  assert.equal(valor('0.5'), '1/2');
  assert.equal(valor('-3/4'), '-3/4');
  assert.equal(valor('−3/4'), '-3/4');
  assert.equal(valor('6/8'), '3/4');
  assert.equal(valor('1.250,5'), '2501/2');
  assert.equal(valor('1.250'), '5/4');
});

test('recusa texto que não é número', () => {
  for (const t of ['', 'abc', '3/', '/4', '1/2/3', '3/0', '1,2,3', '--2', '2x']) assert.equal(lerNumero(t), null, t);
});

test('aceita formas equivalentes quando a questão não pede forma', () => {
  const q = { resposta: '1/2' };
  for (const t of ['1/2', '2/4', '0,5', '0.50']) assert.equal(conferirNumerica(t, q).certa, true, t);
  assert.equal(conferirNumerica('1/3', q).certa, false);
});

test('respeita a forma pedida', () => {
  const irred = { resposta: '3/4', forma: 'fracao_irredutivel' };
  assert.equal(conferirNumerica('3/4', irred).certa, true);
  const r = conferirNumerica('6/8', irred);
  assert.equal(r.certa, false);
  assert.match(r.motivo, /irredutível/);
  assert.equal(conferirNumerica('0,75', irred).certa, false);
  assert.equal(conferirNumerica('2', { resposta: '4/2', forma: 'fracao_irredutivel' }).certa, true);
  const dec = { resposta: '0,25', forma: 'decimal' };
  assert.equal(conferirNumerica('0.25', dec).certa, true);
  assert.equal(conferirNumerica('1/4', dec).certa, false);
});

test('mostra o motivo do erro previsto e avisa quando não leu', () => {
  const q = { resposta: '-1/4', erros_previstos: [{ resposta: '1/4', motivo: 'O sinal ficou de fora.' }] };
  assert.deepEqual(conferirNumerica('0,25', q), { lida: true, certa: false, motivo: 'O sinal ficou de fora.' });
  assert.deepEqual(conferirNumerica('5', q), { lida: true, certa: false, motivo: '' });
  assert.equal(conferirNumerica('um quarto', q).lida, false);
});

test('forma pedida desconhecida nunca vale como certa', () => {
  assert.equal(conferirNumerica('3', { resposta: '3', forma: 'outra' }).certa, false);
});
