import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progressoBanco } from '../js/motor/banco.js';

const qs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
const r = (q, correta, t) => ({ questao_id: q, correta, respondida_em: t });

test('banco: conta só a primeira resposta de cada questão', () => {
  const p = progressoBanco(qs, [r('a', true, '1'), r('b', false, '2'), r('b', true, '3'), r('a', false, '4')]);
  assert.deepEqual([p.total, p.acertadas, p.percentual, p.completo], [4, 1, 25, false]);
});
test('banco: ignora questões de fora da habilidade e completa em 100%', () => {
  const p = progressoBanco(qs, [...qs.map((q, i) => r(q.id, true, String(i))), r('x', true, '9')]);
  assert.deepEqual([p.acertadas, p.percentual, p.completo], [4, 100, true]);
});
test('banco: sem questões ou sem respostas', () => {
  assert.equal(progressoBanco([], []).percentual, 0);
  assert.equal(progressoBanco(qs, []).completo, false);
});
