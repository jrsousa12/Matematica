import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temSimuladoAFazer, SESSOES_DE_SIMULADO } from '../js/motor/aviso-simulado.js';

const nada = { sessaoAtual: null, miniLivre: false, missoesHoje: 0, desafiosAbertos: 0 };

test('sem nada a fazer: apagada', () => assert.equal(temSimuladoAFazer(nada), false));

test('mini da semana só acende depois da missão do dia', () => {
  assert.equal(temSimuladoAFazer({ ...nada, miniLivre: true }), false);
  assert.equal(temSimuladoAFazer({ ...nada, miniLivre: true, missoesHoje: 1 }), true);
  assert.equal(temSimuladoAFazer({ ...nada, missoesHoje: 1 }), false);
});

test('desafio digitado que ainda dá para tentar acende', () => assert.equal(temSimuladoAFazer({ ...nada, desafiosAbertos: 1 }), true));

test('simulado em andamento acende até concluir', () => {
  for (const tipo of SESSOES_DE_SIMULADO) assert.equal(temSimuladoAFazer({ ...nada, sessaoAtual: { tipo } }), true, tipo);
});

test('com outra sessão aberta não dá para começar: apagada', () => {
  assert.equal(temSimuladoAFazer({ sessaoAtual: { tipo: 'missao' }, miniLivre: true, missoesHoje: 1, desafiosAbertos: 1 }), false);
});
