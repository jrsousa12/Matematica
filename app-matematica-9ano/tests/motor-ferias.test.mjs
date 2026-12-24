import test from 'node:test';
import assert from 'node:assert/strict';
import { pausaDe, montarFerias } from '../js/motor/ferias.js';

const PAUSAS = [{ de: '2027-07-12', ate: '2027-07-30', nome: 'Recesso de julho' }, { de: '2027-07-31' }];

test('pausaDe: fora da pausa é null; dentro, o nome e o dia em que volta a contar (pausas coladas somam)', () => {
  assert.equal(pausaDe('2027-07-11', PAUSAS), null);
  assert.equal(pausaDe('2027-07-12'), null);
  assert.deepEqual(pausaDe('2027-07-20', PAUSAS), { nome: 'Recesso de julho', volta: '2027-08-01' });
  assert.deepEqual(pausaDe('2027-07-31', PAUSAS), { nome: 'Pausa', volta: '2027-08-01' });
});

const q = (id) => ({ id, habilidade: 'H1', dificuldade: 'facil' });
const estado = (questoes, respostas = []) => ({
  questoes, respostas, dominio: [], liberadas: [{ codigo: 'H1' }], habilidades: [{ codigo: 'H1', bimestre: 1, ordem: 1 }]
});

test('montarFerias: até 8 questões, primeiro as erradas, depois as acertadas, por último as não vistas', () => {
  const questoes = Array.from({ length: 12 }, (_, i) => q(`q${i}`));
  const r = (id, correta) => ({ questao_id: id, correta, origem: 'missao', respondida_em: '2027-03-01' });
  const plano = montarFerias(estado(questoes, [r('q5', true), r('q9', false)]), () => 0.3);
  assert.equal(plano.itens.length, 8);
  assert.deepEqual(plano.itens.slice(0, 2).map((i) => i.questao_id), ['q9', 'q5']);
  assert.deepEqual(plano.itens[0], { questao_id: 'q9', origem: 'treino', habilidade: 'H1', nivel: 1 });
  assert.equal(montarFerias(estado([])), null);
});
