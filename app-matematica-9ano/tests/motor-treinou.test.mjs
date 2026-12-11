// "O que você treinou hoje" e "Para revisar" (V6.3b).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { treinouHoje, paraRevisar } from '../js/motor/treinou.js';

const itens = [
  { habilidade: '9N1.5', correta: true }, { habilidade: '9N1.5', correta: false },
  { habilidade: '9N2.1', correta: true }, { habilidade: '9N1.5', correta: true }
];

test('agrupa por habilidade na ordem em que apareceram', () => {
  assert.deepEqual(treinouHoje(itens), [
    { habilidade: '9N1.5', acertos: 2, total: 3 }, { habilidade: '9N2.1', acertos: 1, total: 1 }]);
  assert.deepEqual(treinouHoje([]), []);
});

test('erros voltam amanhã; sem erro ou na diagnóstica não há revisão', () => {
  assert.deepEqual(paraRevisar(itens, 'missao', '2026-12-11'), { quantidade: 1, quando: '2026-12-12' });
  assert.equal(paraRevisar(itens, 'diagnostica', '2026-12-11'), null);
  assert.equal(paraRevisar([{ habilidade: 'x', correta: true }], 'missao', '2026-12-11'), null);
});

test('resumo do plano: total, revisões e habilidades distintas', async () => {
  const { resumoDoPlano } = await import('../js/motor/treinou.js');
  const plano = [{ origem: 'missao', habilidade: 'A' }, { origem: 'revisao', habilidade: 'B' }, { origem: 'missao', habilidade: 'A' }];
  assert.deepEqual(resumoDoPlano(plano), { total: 3, revisao: 1, habilidades: ['A', 'B'] });
});
