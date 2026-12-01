import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarPadrao, intervalo, buscarId } from './buscar.mjs';

const linhas = ['alfa', 'Beta', 'gama', 'beta de novo', 'delta'];

test('busca padrão sem diferenciar maiúsculas e com contexto', () => {
  const r = buscarPadrao(linhas, 'beta', 1);
  assert.equal(r.total, 2);
  assert.deepEqual(r.saida, ['1: alfa', '2: Beta', '3: gama', '4: beta de novo', '5: delta']);
});

test('limite --max corta a saída mas conta o total', () => {
  const r = buscarPadrao(linhas, 'beta', 0, 1);
  assert.equal(r.total, 2);
  assert.deepEqual(r.saida, ['2: Beta']);
});

test('intervalo devolve linhas numeradas e rejeita valor inválido', () => {
  assert.deepEqual(intervalo(linhas, '2-3'), ['2: Beta', '3: gama']);
  assert.deepEqual(intervalo(linhas, '5-99'), ['5: delta']);
  assert.throws(() => intervalo(linhas, '3-1'));
});

test('busca por id ou bloco_id', () => {
  const itens = [{ id: 'b01_q01', bloco_id: 1 }, { id: 'b02_q01', bloco_id: 2 }, { bloco_id: 1, titulo: 'lição' }];
  assert.equal(buscarId(itens, 'b02_q01').length, 1);
  assert.equal(buscarId(itens, 1).length, 2);
});
