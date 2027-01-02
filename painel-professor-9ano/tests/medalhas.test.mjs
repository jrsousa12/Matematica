// Quadro da turma por medalha (P5e). Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { contarMedalhas, COLUNAS_MEDALHAS } from '../js/analytics/medalhas.js';

// esc() de comum.js usa o DOM: um document mínimo basta para montar o HTML aqui.
globalThis.document = { createElement: () => ({ set textContent(v) { this.t = String(v); },
  get innerHTML() { return this.t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); } }) };
const { htmlQuadroMedalhas } = await import('../js/ui/quadro-medalhas.js');

const aluno = (...ids) => ({ badges: ids.map((id) => ({ id, conquistada: true })) });

test('conta alunos por coluna; sequência maior vale também para as menores', () => {
  const q = contarMedalhas([aluno('streak_7'), aluno('streak_30', 'virou_o_jogo'), aluno('streak_60', 'caderno_limpo'), aluno('streak_3'), aluno()]);
  const por = Object.fromEntries(q.colunas.map((c) => [c.id, c.alunos]));
  assert.equal(q.total, 5);
  assert.deepEqual(por, { constancia7: 3, constancia30: 2, virou_o_jogo: 1, caderno_limpo: 1 });
  assert.equal(q.colunas.length, COLUNAS_MEDALHAS.length);
});

test('ignora medalha não conquistada e aluno sem lista de badges', () => {
  const q = contarMedalhas([{ badges: [{ id: 'streak_7', conquistada: false }] }, {}]);
  assert.ok(q.colunas.every((c) => c.alunos === 0));
  assert.equal(contarMedalhas([]).total, 0);
});

test('quadro em HTML: nome da turma, contagens e singular/plural', () => {
  const um = htmlQuadroMedalhas([aluno('streak_7')], '9A-2027');
  assert.match(um, /9A-2027 \(1 aluno\)/);
  assert.match(um, /data-medalha="constancia7" data-rotulo="[^"]+">1</);
  assert.match(htmlQuadroMedalhas([aluno(), aluno()]), /Turma \(2 alunos\)/);
  assert.match(um, /Não ordena nem compara alunos/);
});
