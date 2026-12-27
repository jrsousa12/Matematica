// Peças do brasão: abrem por nível e a escolha guardada nunca vira um desenho inválido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PECAS, GANHOS, normalizarBrasao } from '../js/motor/brasao.js';
import { CURVA_NIVEIS } from '../js/motor/gamification.js';

test('um ganho descrito para cada nível da curva', () => {
  assert.equal(CURVA_NIVEIS.length, 15);
  assert.equal(GANHOS.length, CURVA_NIVEIS.length);
});

test('toda peça abre até o último nível e há opções desde o nível 1', () => {
  for (const { itens } of Object.values(PECAS)) {
    assert.equal(itens[0].de, 1);
    assert.ok(itens.filter((i) => i.de === 1).length >= 2);
    assert.ok(itens.every((i) => i.de <= CURVA_NIVEIS.length));
  }
});

test('escolha guardada: vale quando aberta, senão volta à primeira', () => {
  const escolha = { forma: 'ogiva', cor: 'noite', simbolo: 'planeta' };
  assert.deepEqual(normalizarBrasao(escolha, 15), escolha);
  assert.deepEqual(normalizarBrasao(escolha, 1), { forma: 'escudo', cor: 'anil', simbolo: 'pi' });
  assert.deepEqual(normalizarBrasao({ forma: 'x' }, 15), { forma: 'escudo', cor: 'anil', simbolo: 'pi' });
});
