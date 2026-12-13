// Ficha para imprimir (F10.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherQuestoesFolha, htmlQuestaoImpressa, linhasGabarito } from '../js/motor/folha-impressa.js';

const q = (id, dificuldade, extra = {}) => ({ id, habilidade: 'A', dificuldade, tipo: 'multipla_escolha', enunciado: `E${id}`, alternativas: ['1', '2', '3', '4'], correta: 'C', ...extra });

test('escolhe 1 fácil, 2 médias e 1 difícil, sem figura e sem diagnóstica, sempre as mesmas', () => {
  const lista = [q('a5', 'dificil'), q('a1', 'facil'), q('a2', 'media'), q('a3', 'media'), q('a4', 'media'), q('f', 'facil', { figura: {} }),
    q('d', 'facil', { uso: 'diagnostica' }), q('x', 'facil', { habilidade: 'B' })];
  const r = escolherQuestoesFolha(lista, 'A');
  assert.deepEqual(r.map((x) => x.id), ['a1', 'a2', 'a3', 'a5']);
  assert.deepEqual(escolherQuestoesFolha([...lista].reverse(), 'A').map((x) => x.id), ['a1', 'a2', 'a3', 'a5']);
});

test('completa com as outras quando falta dificuldade', () => {
  const r = escolherQuestoesFolha([q('a1', 'media'), q('a2', 'media'), q('a3', 'media'), q('a4', 'media'), q('a5', 'media')], 'A');
  assert.equal(r.length, 4);
});

test('gabarito e formatos de questão', () => {
  const vf = q('v', 'facil', { tipo: 'verdadeiro_falso', correta: false });
  const num = q('n', 'media', { tipo: 'numerica', resposta: '3/4' });
  assert.deepEqual(linhasGabarito([q('a', 'facil'), num, vf]), ['1) C', '2) 3/4', '3) Falso']);
  assert.match(htmlQuestaoImpressa(q('a', 'facil'), 1), /<ol class="folha__alternativas"/);
  assert.match(htmlQuestaoImpressa(vf, 1), /Verdadeiro/);
  assert.match(htmlQuestaoImpressa(num, 1), /Resposta: ____/);
});
