import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, juntarRespostas } from './analisar-questoes.mjs';

const questoes = [
  { id: 'b01_q01', bloco_id: 1, dificuldade: 'facil' },
  { id: 'b01_q02', bloco_id: 1, dificuldade: 'dificil' },
  { id: 'b01_q03', bloco_id: 1, dificuldade: 'media' },
];
const resp = (qid, certas, total) => Array.from({ length: total }, (_, i) => ({ questao_id: qid, correta: i < certas, tempo_seg: 30 }));

test('fácil com acerto baixo e difícil com acerto alto geram aviso e inversão', () => {
  const r = calcular([...resp('b01_q01', 4, 10), ...resp('b01_q02', 9, 10), ...resp('b01_q03', 6, 10)], questoes, 10);
  assert.deepEqual(r.avisos.map((a) => a.id).sort(), ['b01_q01', 'b01_q02']);
  assert.equal(r.inversoes.length, 1);
  assert.equal(r.linhas.find((l) => l.id === 'b01_q03').taxa, 60);
});

test('questões com poucas respostas são ignoradas e as sem resposta são contadas', () => {
  const r = calcular(resp('b01_q01', 1, 5), questoes, 10);
  assert.equal(r.avisos.length, 0);
  assert.equal(r.poucas, 1);
  assert.equal(r.semDados, 2);
});

test('usa só a exportação mais recente de cada RA, sem repetir respostas', () => {
  const velha = { exported_at: '2026-03-01', perfil: { ra: '1' }, respostas: [{ id: 'a', questao_id: 'b01_q01', correta: true }] };
  const nova = { exported_at: '2026-03-08', perfil: { ra: '1' }, respostas: [{ id: 'a', questao_id: 'b01_q01', correta: true }, { id: 'b', questao_id: 'b01_q01', correta: false }] };
  const { respostas, alunos } = juntarRespostas([velha, nova]);
  assert.equal(alunos, 1);
  assert.equal(respostas.length, 2);
});
