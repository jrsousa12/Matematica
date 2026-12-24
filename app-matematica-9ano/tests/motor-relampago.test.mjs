// Treino relâmpago (F5.4) e meta de treino (F5.3): regras puras.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ehRapida, montarRelampago, habilidadesRelampago, novoRecorde, descontar, segundosRestantes } from '../js/motor/relampago.js';
import { feitasNoDia, progressoMeta } from '../js/motor/meta.js';

const q = (id, extra = {}) => ({ id, habilidade: 'A', tipo: 'multipla_escolha', dificuldade: 'facil', uso: 'pratica', ativa: true,
  enunciado: 'Quanto é 2 + 2?', ...extra });

test('questão rápida: escolha ou V/F, enunciado curto, sem figura e sem ser difícil', () => {
  assert.equal(ehRapida(q('a')), true);
  assert.equal(ehRapida(q('a', { tipo: 'verdadeiro_falso' })), true);
  assert.equal(ehRapida(q('a', { tipo: 'numerica' })), false);
  assert.equal(ehRapida(q('a', { dificuldade: 'dificil' })), false);
  assert.equal(ehRapida(q('a', { figura: { molde: 'x' } })), false);
  assert.equal(ehRapida(q('a', { enunciado: 'x'.repeat(141) })), false);
  assert.equal(ehRapida(q('a', { enunciado: '<span class="frac"><span>1</span><span>2</span></span> '.repeat(2) })), true); // tags não contam
  assert.equal(ehRapida(q('a', { ativa: false })), false);
  assert.equal(ehRapida(q('a', { uso: 'diagnostica' })), false);
});

test('o campo "rapida" da questão manda mais que a regra', () => {
  assert.equal(ehRapida(q('a', { rapida: false })), false);
  assert.equal(ehRapida(q('a', { tipo: 'numerica', rapida: true })), true);
  assert.equal(ehRapida(q('a', { ativa: false, rapida: true })), false);
});

test('montar relâmpago: só abertas, origem treino, mínimo de 3, filtro por habilidade', () => {
  const estado = { liberadas: [{ codigo: 'A' }, { codigo: 'B' }], questoes: [q('1'), q('2'), q('3'), q('4', { habilidade: 'B' }),
    q('5', { habilidade: 'C' }), q('6', { dificuldade: 'dificil' })] };
  const p = montarRelampago(estado, null, () => 0.5);
  assert.deepEqual(p.itens.map((i) => i.questao_id).sort(), ['1', '2', '3', '4']);
  assert.ok(p.itens.every((i) => i.origem === 'treino'));
  assert.equal(montarRelampago(estado, 'B', () => 0.5), null); // só 1 rápida em B
  assert.equal(montarRelampago(estado, 'A', () => 0.5).itens.length, 3);
});

test('recorde e relógio', () => {
  assert.equal(novoRecorde(5, null), true);
  assert.equal(novoRecorde(5, { acertos: 5 }), false);
  assert.equal(novoRecorde(0, null), false);
  assert.equal(descontar(1000, 400), 600);
  assert.equal(descontar(1000, 5000), 0);
  assert.equal(segundosRestantes(59001), 60);
  assert.equal(segundosRestantes(0), 0);
});

test('meta de treino: conta só treino do dia e limita a barra', () => {
  const rs = [{ origem: 'treino', respondida_em: '2027-03-01T10:00:00' }, { origem: 'treino', respondida_em: '2027-03-01T11:00:00' },
    { origem: 'missao', respondida_em: '2027-03-01T09:00:00' }, { origem: 'treino', respondida_em: '2027-02-28T10:00:00' }];
  assert.equal(feitasNoDia(rs, '2027-03-01'), 2);
  assert.deepEqual(progressoMeta(5, 2), { meta: 5, feitas: 2, percentual: 40, batida: false });
  assert.deepEqual(progressoMeta(5, 9), { meta: 5, feitas: 9, percentual: 100, batida: true });
  assert.equal(progressoMeta(null, 3).meta, null);
  assert.equal(progressoMeta(7, 3).meta, null);
});

test('lista do relâmpago na aba Praticar: só abertas com 3+ rápidas, a última praticada primeiro', () => {
  const qs = (hab, n, extra = {}) => Array.from({ length: n }, (_, i) => q(`${hab}${i}`, { habilidade: hab, ...extra }));
  const estado = {
    habilidades: [{ codigo: 'A', titulo: 'Ana', bimestre: 1 }, { codigo: 'B', titulo: 'Bia', bimestre: 1 },
      { codigo: 'C', titulo: 'Cid', bimestre: 1 }, { codigo: 'D', titulo: 'Dan', bimestre: 2 }, { codigo: 'E', titulo: 'Eva', bimestre: 2 }],
    liberadas: [{ codigo: 'A' }, { codigo: 'B' }, { codigo: 'C' }, { codigo: 'E' }],
    questoes: [...qs('A', 3), ...qs('B', 4), ...qs('C', 2), ...qs('D', 5), ...qs('E', 3, { tipo: 'numerica' })],
    respostas: [{ habilidade: 'A', respondida_em: '2027-03-01T10:00' }, { habilidade: 'B', respondida_em: '2027-03-02T09:00' },
      { habilidade: 'A', respondida_em: '2027-02-20T10:00' }, { habilidade: 'X' }]
  };
  const lista = habilidadesRelampago(estado);
  assert.deepEqual(lista.map((h) => h.codigo), ['B', 'A'], 'C tem só 2 rápidas, D está fechada e E não tem rápidas');
  assert.deepEqual(lista[0], { codigo: 'B', titulo: 'Bia', bimestre: 1, praticada: true });
  estado.respostas = [];
  assert.deepEqual(habilidadesRelampago(estado).map((h) => [h.codigo, h.praticada]), [['A', false], ['B', false]], 'sem prática: ordem do ano');
});
