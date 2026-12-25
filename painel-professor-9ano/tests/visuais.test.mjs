// Testes do visual do aluno no painel (parte D do V6). Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { visualDoAluno, nomeDoVisual, contarVisuais } from '../js/analytics/visuais.js';
import { montarDetalhe } from '../js/analytics/detalhe-aluno.js';

const comVisual = (visual) => ({ liberacao: { preferencias: { visual } } });

test('lê o visual das preferências e ignora valor desconhecido ou ausente', () => {
  assert.equal(visualDoAluno(comVisual('arquipelago')), 'arquipelago');
  assert.equal(visualDoAluno(comVisual('xadrez')), null);
  assert.equal(visualDoAluno(comVisual('caderno')), null, 'o Caderno foi excluído: arquivo antigo vira não informado');
  assert.equal(visualDoAluno({ liberacao: { preferencias: null } }), null);
  assert.equal(visualDoAluno({ liberacao: null }), null);
  assert.equal(nomeDoVisual('arquipelago'), 'Arquipélago');
  assert.equal(nomeDoVisual(null), 'Não informado');
});

test('conta a turma e acha o visual mais usado', () => {
  const v = contarVisuais([comVisual('ceu'), comVisual('arquipelago'), comVisual('arquipelago'), { liberacao: null }]);
  assert.deepEqual(v, { ceu: 1, arquipelago: 2, sem: 1, maisUsado: 'arquipelago' });
  assert.equal(contarVisuais([{ liberacao: null }]).maisUsado, null);
});

test('a ficha do aluno traz o nome do visual (e "Não informado" no arquivo antigo)', () => {
  const base = { aluno: { ra: '1', nome: 'Ana', turma_codigo: 'T' }, sessoes: [], respostas: [], dominio_habilidade: [], resumo_respostas: [], badges: [] };
  const calc = { risco: { nivel: 'ok', motivos: [] }, faixa: 'alta' };
  assert.equal(montarDetalhe({ ...base, ...comVisual('arquipelago') }, calc).visual, 'Arquipélago');
  assert.equal(montarDetalhe({ ...base, liberacao: null }, calc).visual, 'Não informado');
});
