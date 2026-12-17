// Caminhos raros das regras do painel (regra dos 100%): arquivo 1.0 com listas estragadas e resumo de
// bimestre encerrado que chega repetido para a mesma questão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';
import { valores1 } from '../js/import/regras-1.js';

instalarBancoFalso();
const { snapshotParaLinhas } = await import('../js/db/teacher-repo.js');

test('arquivo 1.0: sessão, resposta e domínio estragados viram erros com o número da linha', () => {
  const s = {
    perfil: { nome: 'Ana' }, exported_at: '2026-03-20T10:00:00-03:00', badges: [],
    progresso: { xp_total: 10, nivel: 1, streak_atual: 0, streak_max: 0, moedas: 0 },
    sessoes: [{ id: 's1', data: '2026-03-20', acertos: 1, total: 2 }, { id: 's2' }],
    respostas: [{ id: 'r1', bloco_id: '1', correta: true, respondida_em: 'x' }],
    dominio_bloco: [{ bloco_id: 1, acertos: 5, total: 3 }]
  };
  const erros = valores1(s).filter((e) => !e.startsWith('progresso.'));
  assert.deepEqual(erros, [
    'Sessão 2 com campos inválidos (id, data, acertos e total).',
    'Resposta 1 com campos inválidos (id, bloco_id, correta e respondida_em).',
    'Domínio 1 com campos inválidos (bloco_id, acertos e total).'
  ]);
});

test('resumo de bimestre encerrado repetido para a mesma questão: soma vezes, acertos e escolhas', () => {
  const s = {
    perfil: { ra: ' 123 ', nome: ' Ana ' }, turma_codigo: 'T', exported_at: '2026-03-20T10:00:00-03:00',
    progresso: { xp_total: 0 }, sessoes: [], respostas: [], dominio_habilidade: [], badges: [],
    resumo_respostas: [
      { questao_id: 'q1', habilidade: '9N1.5', vezes: 2, acertos: 1, escolhas: { A: 1, B: 1 } },
      { questao_id: 'q2', habilidade: '9N1.5', vezes: 1, acertos: 1, escolhas: { C: 1 } },
      { questao_id: 'q1', habilidade: '9N1.5', vezes: 3, acertos: 2, escolhas: { B: 2, D: 1 } }
    ]
  };
  const l = snapshotParaLinhas(s, '2026-03-21');
  assert.equal(l.alunos.ra, '123');
  assert.equal(l.resumo_respostas.length, 2);
  const q1 = l.resumo_respostas.find((r) => r.questao_id === 'q1');
  assert.deepEqual({ vezes: q1.vezes, acertos: q1.acertos, escolhas: q1.escolhas, ra: q1.ra },
    { vezes: 5, acertos: 3, escolhas: { A: 1, B: 3, D: 1 }, ra: '123' });
  assert.deepEqual(s.resumo_respostas[0].escolhas, { A: 1, B: 1 }, 'não mexe no arquivo do aluno');
});
