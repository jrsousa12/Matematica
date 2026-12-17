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

// Parte 2e: distratores e resumos do schema 2.0.
import { contarDistratores } from './analise-distratores.mjs';

const q4 = [{ id: 'x1', habilidade: '9N1.5', tipo: 'multipla_escolha', dificuldade: 'media', alternativas: ['a', 'b', 'c', 'd'], correta: 'B' }];
const letras = (seq) => [...seq].map((l) => ({ questao_id: 'x1', resposta: l, correta: l === 'B' }));

test('distrator mais escolhido, o que nunca sai e o distrator forte', () => {
  const [l] = contarDistratores(letras('BBBBBCCCCAA'), [], q4, 10);
  assert.deepEqual(l.maisEscolhido, { resposta: 'C', vezes: 4 });
  assert.deepEqual(l.nunca, ['D']);
  assert.equal(l.forte, false);
  const [f] = contarDistratores(letras('BBBBCCCCCA'), [], q4, 10);
  assert.equal(f.forte, true);
});

test('com poucas respostas não diz "nunca"; resposta sem letra é contada à parte', () => {
  const [l] = contarDistratores([...letras('BBC'), { questao_id: 'x1', correta: true }], [], q4, 10);
  assert.deepEqual(l.nunca, []);
  assert.equal(l.semLetra, 1);
  assert.equal(l.n, 3);
});

test('resumos do 2.0 entram nas escolhas e na taxa de acerto', () => {
  const resumo = [{ questao_id: 'x1', habilidade: '9N1.5', vezes: 8, acertos: 5, escolhas: { B: 5, A: 2, D: 1 } }];
  const [l] = contarDistratores(letras('BC'), resumo, q4, 10);
  assert.deepEqual(l.escolhas, { B: 6, C: 1, A: 2, D: 1 });
  assert.deepEqual(l.nunca, []);
  const r = calcular(letras('BC'), q4, 10, resumo);
  assert.equal(r.linhas[0].n, 10);
  assert.equal(r.linhas[0].taxa, 60);
  const { resumos } = juntarRespostas([{ exported_at: '2027-05-01', perfil: { ra: '1' }, respostas: [], resumo_respostas: resumo }]);
  assert.equal(resumos.length, 1);
});

test('numérica e V/F: a certa vem de "resposta" e de V/F, e a resposta que o app marcou certa conta como certa', () => {
  const qs = [{ id: 'n1', tipo: 'numerica', resposta: '3/4' }, { id: 'v1', tipo: 'verdadeiro_falso', correta: false },
    { id: 'v2', tipo: 'verdadeiro_falso', correta: true }];
  const rs = [{ questao_id: 'n1', resposta: '3/4', correta: true }, { questao_id: 'n1', resposta: '0,75', correta: true },
    { questao_id: 'n1', resposta: '4/3', correta: false }, { questao_id: 'v1', resposta: 'F', correta: true },
    { questao_id: 'v1', resposta: 'V', correta: false }, { questao_id: 'v2', resposta: 'V', correta: true }];
  const [n, v1, v2] = contarDistratores(rs, [], qs, 1);
  assert.deepEqual([n.certa, n.certas, n.maisEscolhido], ['3/4', 2, { resposta: '4/3', vezes: 1 }]);
  assert.deepEqual([v1.certa, v1.certas, v1.forte], ['F', 1, true]);
  assert.deepEqual([v2.certa, v2.certas, v2.maisEscolhido], ['V', 1, null]);
});
