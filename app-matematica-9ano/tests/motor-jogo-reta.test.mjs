import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montarPartida, prepararItem, conferirToque, itemValido, ordemCerta, aprovado } from '../js/motor/jogo-reta.js';

const dados = JSON.parse(readFileSync(new URL('../js/data/jogos-reta.json', import.meta.url)));

test('todos os itens do arquivo são válidos e têm id único', () => {
  assert.ok(dados.itens.length >= 10);
  for (const it of dados.itens) assert.ok(itemValido(it), it.id);
  assert.equal(new Set(dados.itens.map((i) => i.id)).size, dados.itens.length);
});
test('a ordem certa segue o valor e o sentido pedido', () => {
  const r01 = prepararItem(dados.itens.find((i) => i.id === 'r01'));
  const textos = r01.certa.map((id) => r01.banco.find((x) => x.id === id).texto);
  assert.deepEqual(textos, ['−2', '7/5', '√2', '1,5', '√3']);
  const r03 = prepararItem(dados.itens.find((i) => i.id === 'r03'));
  assert.deepEqual(r03.certa.map((id) => r03.banco.find((x) => x.id === id).texto), ['3,2', '√10', '22/7', 'π', '3,14']);
});
test('o banco nunca começa na ordem certa e tem os 5 números', () => {
  for (const it of dados.itens) {
    for (const rand of [() => 0, () => 0.5, () => 0.99, Math.random]) {
      const p = prepararItem(it, rand);
      assert.equal(p.banco.length, 5);
      assert.ok(!p.banco.every((x, k) => x.id === p.certa[k]), it.id);
    }
  }
});
test('toque certo só na vez do número certo', () => {
  const p = prepararItem(dados.itens[0]);
  assert.ok(conferirToque(p, 0, p.certa[0]));
  assert.ok(!conferirToque(p, 0, p.certa[1]));
  assert.ok(conferirToque(p, 3, p.certa[3]));
});
test('partida só usa habilidades liberadas', () => {
  assert.deepEqual(montarPartida(dados.itens, []), []);
  const so96 = montarPartida(dados.itens, ['9N1.6']);
  assert.equal(so96.length, 2);
  assert.ok(so96.every((t) => t.habilidade === '9N1.6'));
  assert.equal(montarPartida(dados.itens, ['9N1.4', '9N1.6', '9N1.9']).length, 5);
});
test('aprovado com até 2 erros; valor repetido torna o item inválido', () => {
  assert.ok(aprovado(0) && aprovado(2) && !aprovado(3));
  const it = { ...dados.itens[0], valores: dados.itens[0].valores.map((x, k) => (k ? x : { ...x, v: dados.itens[0].valores[1].v })) };
  assert.ok(!itemValido(it));
  assert.deepEqual(ordemCerta([{ id: 'a', v: 2 }, { id: 'b', v: 1 }], 'decrescente'), ['a', 'b']);
});
