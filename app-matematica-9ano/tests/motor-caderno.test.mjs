// Caderno de erros (F3.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listarErros, totalErros, montarTreinoErros } from '../js/motor/caderno.js';

const q = (id, habilidade, extra = {}) => ({ id, habilidade, dificuldade: 'media', ...extra });
const item = (id, habilidade, proxima, tipo_item = 'questao') => ({ tipo_item, item: id, habilidade, etapa: 1, proxima, tentativas: 0 });
const estado = {
  habilidades: [{ codigo: 'A', titulo: 'Ha', bimestre: 1 }, { codigo: 'B', titulo: 'Hb', bimestre: 2 }],
  questoes: [q('a1', 'A'), q('a2', 'A'), q('b1', 'B'), q('b2', 'B', { ativa: false })],
  fila: [item('b1', 'B', '2026-12-10'), item('a2', 'A', '2026-12-13'), item('a1', 'A', '2026-12-11'),
    item('A', 'A', '2026-12-11', 'habilidade'), item('b2', 'B', '2026-12-10')]
};

test('agrupa por habilidade na ordem do ano, ignora habilidades e questões inativas', () => {
  const g = listarErros(estado);
  assert.deepEqual(g.map((x) => x.habilidade), ['A', 'B']);
  assert.deepEqual(g[0].erros.map((e) => e.questao.id), ['a1', 'a2']);
  assert.equal(totalErros(g), 3);
});

test('treino de erros: origem treino, mais atrasados primeiro, limite de quantidade', () => {
  const p = montarTreinoErros(estado, () => 0.5, 2);
  assert.deepEqual(p.itens.map((i) => i.questao_id), ['b1', 'a1']);
  assert.ok(p.itens.every((i) => i.origem === 'treino'));
  assert.equal(montarTreinoErros({ ...estado, fila: [] }), null);
});
