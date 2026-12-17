// Testes das pistas de respostas rápidas (F12.4). Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { pistaRapidas, alunosComPista } from '../js/analytics/pistas.js';
import { montarDetalhe } from '../js/analytics/detalhe-aluno.js';

const resp = (tempo_seg, correta) => ({ tempo_seg, correta });
const varias = (n, tempo, correta) => Array.from({ length: n }, () => resp(tempo, correta));

test('conta rápidas (até 4 s) e chutes (rápidas e erradas)', () => {
  const r = pistaRapidas([resp(2, false), resp(4, true), resp(5, false), resp(30, true), { correta: false }]);
  assert.deepEqual(r, { total: 4, rapidas: 2, chutes: 1, pista: false });
});

test('dá pista só com 10 respostas, 5 chutes e 20% de chutes', () => {
  assert.equal(pistaRapidas([...varias(5, 2, false), ...varias(5, 20, true)]).pista, true);
  assert.equal(pistaRapidas([...varias(5, 2, false), ...varias(4, 20, true)]).pista, false, 'menos de 10 respostas');
  assert.equal(pistaRapidas([...varias(4, 2, false), ...varias(16, 20, true)]).pista, false, 'só 4 chutes');
  assert.equal(pistaRapidas([...varias(5, 2, false), ...varias(30, 20, true)]).pista, false, 'menos de 20%');
  assert.equal(pistaRapidas([...varias(10, 2, true)]).pista, false, 'rápido e certo não é chute');
});

test('lista os alunos com pista, mais chutes primeiro', () => {
  const aluno = (nome, chutes) => ({ aluno: { nome }, respostas: [...varias(chutes, 1, false), ...varias(10, 25, true)] });
  assert.deepEqual(alunosComPista([aluno('Bia', 5), aluno('Ana', 8), aluno('Caio', 2), { aluno: { nome: 'Davi' } }]),
    [{ nome: 'Ana', chutes: 8 }, { nome: 'Bia', chutes: 5 }]);
});

test('a ficha do aluno traz a pista', () => {
  const base = { aluno: { ra: '1', nome: 'Ana', turma_codigo: 'T' }, sessoes: [], dominio_habilidade: [], resumo_respostas: [], badges: [], liberacao: null };
  const calc = { risco: { nivel: 'ok', motivos: [] }, faixa: 'alta' };
  const d = montarDetalhe({ ...base, respostas: [...varias(6, 2, false), ...varias(6, 20, true)] }, calc);
  assert.deepEqual(d.pistaRapidas, { total: 12, rapidas: 6, chutes: 6, pista: true });
});
