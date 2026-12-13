// Texto de compartilhar o resultado (F7.3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoResultado } from '../js/motor/compartilhar.js';

test('missão com sequência, treino simples e relâmpago', () => {
  assert.equal(textoResultado({ tipo: 'missao', acertos: 7, total: 8, streak: 5 }), 'Fiz 7 de 8 na missão do dia de Matemática do 9º ano! Já são 5 dias seguidos.');
  assert.equal(textoResultado({ tipo: 'treino', acertos: 3, total: 5, streak: 9 }), 'Fiz 3 de 5 num treino de Matemática do 9º ano!');
  assert.match(textoResultado({ tipo: 'treino', acertos: 4, total: 4, relampago: { acertos: 4, novoRecorde: true } }), /4 acertos em 60 segundos.*Recorde novo/);
});

test('provas, diagnóstica, simulado já feito e sessão vazia não compartilham', () => {
  for (const tipo of ['diagnostica', 'mini_simulado', 'simulado_codigo']) assert.equal(textoResultado({ tipo, acertos: 5, total: 10 }), null);
  assert.equal(textoResultado({ tipo: 'missao', acertos: 0, total: 0 }), null);
  assert.equal(textoResultado({ tipo: 'missao', acertos: 1, total: 2, jaFeito: '2027-03-01' }), null);
  assert.equal(textoResultado(null), null);
});
