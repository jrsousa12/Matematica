import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montarPartida, sortearItens, conferirColocacao, aprovado, conjuntosValidos } from '../js/motor/jogo-classifique.js';

const dados = JSON.parse(readFileSync(new URL('../js/data/jogos-classifique.json', import.meta.url)));

test('todos os conjuntos do arquivo são válidos e cada caixa tem itens', () => {
  assert.equal(conjuntosValidos(dados.conjuntos).length, dados.conjuntos.length);
  for (const c of dados.conjuntos) for (const cx of c.caixas) assert.ok(c.itens.filter((i) => i.caixa === cx.id).length >= 2, `${c.id}/${cx.id}`);
});
test('tabuleiro tem 6 itens e reparte entre as caixas', () => {
  for (const c of dados.conjuntos) {
    const it = sortearItens(c);
    assert.equal(it.length, 6);
    for (const cx of c.caixas) assert.ok(it.some((i) => i.caixa === cx.id), `${c.id} sem item em ${cx.id}`);
  }
});
test('partida só usa habilidades liberadas', () => {
  assert.deepEqual(montarPartida(dados.conjuntos, []), []);
  const p = montarPartida(dados.conjuntos, ['9A1.8']);
  assert.equal(p.length, 3);
  assert.ok(p.every((t) => t.habilidade === '9A1.8'));
});
test('conferir e aprovar', () => {
  assert.ok(conferirColocacao({ caixa: 'a' }, 'a'));
  assert.ok(!conferirColocacao({ caixa: 'a' }, 'b'));
  assert.ok(aprovado(2)); assert.ok(!aprovado(3));
});
