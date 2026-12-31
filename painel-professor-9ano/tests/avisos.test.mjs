// Avisos de erro no painel: agrupamento por questão, "Resolvido" que reabre com aviso novo e a conferência do arquivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { agruparAvisos } from '../js/analytics/avisos.js';
import { estrutura2, valores2 } from '../js/import/regras-2.js';

const aluno = (nome, avisos) => ({ aluno: { ra: nome, nome }, avisos });
const a = (questao_id, motivo, em = '2027-02-15T10:00:00-03:00') => ({ questao_id, motivo, em });
const base = [aluno('Bruno', [a('q2', 'gabarito'), a('q1', 'escrita')]), aluno('Ana', [a('q2', 'enunciado', '2027-02-17T10:00:00-03:00')]), aluno('Caio')];

test('junta por questão, com mais alunos em cima e nomes em ordem', () => {
  const [g2, g1] = agruparAvisos(base);
  assert.deepEqual([g2.questao_id, g2.alunos, g2.motivos, g2.ultimo, g2.resolvido], ['q2', ['Ana', 'Bruno'], { gabarito: 1, enunciado: 1 }, '2027-02-17T10:00:00-03:00', false]);
  assert.equal(g1.questao_id, 'q1');
});

test('resolvido vai para o fim; aviso mais novo que o "Resolvido" reabre', () => {
  const l = agruparAvisos(base, { q2: '2027-02-18T09:00:00-03:00', q1: '2027-02-14T09:00:00-03:00' });
  assert.deepEqual(l.map((g) => [g.questao_id, g.resolvido]), [['q1', false], ['q2', true]]);
});

test('o arquivo com aviso fora do formato é recusado', () => {
  const s = { perfil: { nome: 'A', ra: '1' }, turma_codigo: '9A', exported_at: '2027-02-15T10:00:00-03:00', progresso: {}, avisos: [a('q1', 'gabarito'), a('q1', 'xingamento')] };
  assert.match(valores2({ ...s, sessoes: [], respostas: [], dominio_habilidade: [], badges: [] }).join(' '), /Aviso de erro 2/);
  assert.match(estrutura2({ ...s, avisos: 'x', sessoes: [], respostas: [], dominio_habilidade: [], badges: [] }).join(' '), /"avisos" deveria ser uma lista/);
});
