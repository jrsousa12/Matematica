import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montarPartida, prepararItem, conferirOpcao, itemValido, pistasVisiveis, acabouAsPistas } from '../js/motor/jogo-pistas.js';
import { acharItem } from './item-das-pistas.mjs';

const dados = JSON.parse(readFileSync(new URL('../js/data/jogos-pistas.json', import.meta.url)));

test('todos os itens do arquivo são válidos, sem opção repetida', () => {
  assert.ok(dados.itens.length >= 12);
  for (const it of dados.itens) {
    assert.ok(itemValido(it), it.id);
    assert.equal(new Set(it.opcoes).size, 4, `${it.id}: opção repetida`);
  }
  assert.equal(new Set(dados.itens.map((i) => i.id)).size, dados.itens.length);
});
test('a opção certa continua certa depois de embaralhar', () => {
  for (const it of dados.itens) {
    const p = prepararItem(it);
    assert.equal(p.opcoes.length, 4);
    assert.equal(p.opcoes.find((o) => o.id === p.certa).rotulo, it.opcoes[0]);
    assert.ok(conferirOpcao(p, p.certa));
    assert.ok(!conferirOpcao(p, p.opcoes.find((o) => o.id !== p.certa).id));
  }
});
test('partida só usa habilidades liberadas', () => {
  assert.deepEqual(montarPartida(dados.itens, []), []);
  const p = montarPartida(dados.itens, ['9A1.8']);
  assert.equal(p.length, 2);
  assert.ok(p.every((t) => t.habilidade === '9A1.8'));
  assert.equal(montarPartida(dados.itens, ['9N1.3', '9G1.6', '9G1.4', '9A1.8', '9A1.4', '9A1.1']).length, 8);
});
test('pistas: começa com 1, cada erro ou pedido mostra mais uma, no máximo 3', () => {
  assert.equal(pistasVisiveis(0), 1);
  assert.equal(pistasVisiveis(1), 2);
  assert.equal(pistasVisiveis(1, 1), 3);
  assert.equal(pistasVisiveis(5, 5), 3);
  assert.ok(!acabouAsPistas(2)); assert.ok(acabouAsPistas(3));
});
test('apoio dos testes de tela: opções e 1ª pista apontam um item só (Moda e Amplitude têm as mesmas opções)', () => {
  for (const it of dados.itens) assert.equal(acharItem(dados.itens, [...it.opcoes].reverse(), `Pista 1 ${it.pistas[0]}`).id, it.id);
});
