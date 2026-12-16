// Regras puras do "Decida rápido" (F8.3): junção dos modos, só habilidades liberadas e conferência da opção.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itensDosModos, montarPartida, conferirOpcao, ITENS_POR_PARTIDA } from '../js/motor/jogo-decida.js';

const dados = JSON.parse(readFileSync(new URL('../js/data/jogos-decida.json', import.meta.url), 'utf8'));
const modos = [
  { id: 'a', pergunta: 'A ou B?', habilidade: 'X1', opcoes: [{ id: 'a', rotulo: 'A' }, { id: 'b', rotulo: 'B' }], itens: [{ texto: '1', certa: 'a', porque: 'p' }, { texto: '2', certa: 'b', porque: 'q' }] },
  { id: 'c', pergunta: 'C ou D?', habilidade: 'X2', opcoes: [{ id: 'c', rotulo: 'C' }, { id: 'd', rotulo: 'D' }], itens: [{ texto: '3', certa: 'c', porque: 'r' }] }
];

test('junta os itens dos modos com pergunta, opções e habilidade', () => {
  const t = itensDosModos(modos);
  assert.equal(t.length, 3);
  assert.deepEqual([t[0].id, t[0].pergunta, t[0].habilidade, t[2].id], ['a-1', 'A ou B?', 'X1', 'c-1']);
  assert.deepEqual(itensDosModos(null), []);
});

test('a partida só usa habilidades liberadas e para no tamanho pedido', () => {
  assert.deepEqual(montarPartida(modos, []), []);
  const so1 = montarPartida(modos, [{ codigo: 'X1' }]);
  assert.equal(so1.length, 2);
  assert.ok(so1.every((i) => i.modo === 'a'));
  assert.equal(montarPartida(modos, ['X1', 'X2'], 2).length, 2);
});

test('confere a opção tocada', () => {
  const [item] = itensDosModos(modos);
  assert.equal(conferirOpcao(item, 'a'), true);
  assert.equal(conferirOpcao(item, 'b'), false);
});

test('os dados do jogo estão completos e consistentes', () => {
  assert.ok(dados.modos.length >= 3);
  for (const m of dados.modos) {
    assert.ok(m.pergunta && m.habilidade && m.opcoes.length === 2, `modo ${m.id}`);
    const ids = m.opcoes.map((o) => o.id);
    assert.ok(m.itens.length >= ITENS_POR_PARTIDA, `${m.id} tem itens para uma partida`);
    for (const it of m.itens) {
      assert.ok(it.texto && it.porque && ids.includes(it.certa), `${m.id}: ${it.texto}`);
    }
    // Equilíbrio: nenhuma opção passa de 70% dos itens, para o aluno não acertar só pelo padrão.
    for (const id of ids) assert.ok(m.itens.filter((i) => i.certa === id).length / m.itens.length <= 0.7, `${m.id} equilibrado`);
  }
});
