import test from 'node:test';
import assert from 'node:assert/strict';
import { montarMissao, montarTreino, escolherDesafio, montarDiagnostica, bimestresComDiagnostica, resultadoDiagnostica } from '../js/motor/missao.js';
import { novoErro, novaHabilidade } from '../js/motor/revisao.js';

const HABS = [
  { codigo: 'A', bimestre: 1, ordem: 1 }, { codigo: 'B', bimestre: 1, ordem: 2 }, { codigo: 'C', bimestre: 2, ordem: 1 }
];
const DIFS = ['facil', 'media', 'dificil'];
function questoes(hab, n, extra = {}) {
  return Array.from({ length: n }, (_, i) => ({
    id: `${hab}_q${i + 1}`, habilidade: hab, tipo: 'multipla_escolha', dificuldade: DIFS[i % 3], uso: 'pratica', ativa: true, ...extra
  }));
}
// Gerador pseudoaleatório fixo, para o teste ser repetível.
const semente = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const base = (extra = {}) => ({
  questoes: [...questoes('A', 12), ...questoes('B', 12), ...questoes('C', 12)], habilidades: HABS,
  liberadas: [{ codigo: 'A' }, { codigo: 'B' }], dominio: [], fila: [], respostas: [], dia: '2027-02-10', ...extra
});

test('missão sem revisão: 8 questões da habilidade atual, sem repetir', () => {
  const m = montarMissao(base(), semente());
  assert.equal(m.itens.length, 8);
  assert.equal(new Set(m.itens.map((i) => i.questao_id)).size, 8);
  assert.ok(m.itens.every((i) => i.habilidade === 'A' && i.origem === 'missao'));
  assert.equal(m.habilidade_atual, 'A');
});

test('nunca traz habilidade que ainda não foi liberada', () => {
  const m = montarMissao(base(), semente());
  assert.ok(m.itens.every((i) => i.habilidade !== 'C'));
});

test('revisão: até 3 vencidas, nas posições 2, 5 e 7, a mais atrasada primeiro', () => {
  const fila = [
    { ...novoErro('A_q1', 'A', '2027-02-01'), proxima: '2027-02-05' },
    { ...novoErro('B_q2', 'B', '2027-02-01'), proxima: '2027-02-03' },
    { ...novoErro('A_q3', 'A', '2027-02-01'), proxima: '2027-02-08' },
    { ...novoErro('B_q4', 'B', '2027-02-01'), proxima: '2027-02-09' },
    { ...novoErro('A_q5', 'A', '2027-02-01'), proxima: '2027-03-01' }
  ];
  const m = montarMissao(base({ fila }), semente());
  assert.equal(m.itens.length, 8);
  const rev = m.itens.map((i, p) => [p, i]).filter(([, i]) => i.origem === 'revisao');
  assert.deepEqual(rev.map(([p]) => p), [1, 4, 6]);
  assert.deepEqual(rev.map(([, i]) => i.questao_id), ['B_q2', 'A_q1', 'A_q3']);
  const novas = m.itens.filter((i) => i.origem !== 'revisao').map((i) => i.questao_id);
  assert.ok(!novas.includes('B_q4') && !novas.includes('A_q5')); // erros na fila não voltam como prática
});

test('item de habilidade dominada vira uma questão daquela habilidade', () => {
  const fila = [{ ...novaHabilidade('B', '2027-01-01'), proxima: '2027-02-09' }];
  const dominio = [{ habilidade: 'B', situacao: 'dominada', ultimas: [] }];
  const m = montarMissao(base({ fila, dominio }), semente());
  const rev = m.itens.filter((i) => i.origem === 'revisao');
  assert.equal(rev.length, 1);
  assert.equal(rev[0].habilidade, 'B');
  assert.equal(rev[0].revisao_item, 'B');
  assert.ok(m.itens.filter((i) => i.origem !== 'revisao').every((i) => i.habilidade === 'A'));
});

test('habilidade dominada some da prática: a missão passa para a próxima', () => {
  const dominio = [{ habilidade: 'A', situacao: 'dominada', ultimas: [] }];
  const m = montarMissao(base({ dominio }), semente());
  assert.ok(m.itens.every((i) => i.habilidade === 'B'));
  assert.equal(m.habilidade_atual, 'B');
});

test('tudo dominado: a missão ainda existe (começa pela mais antiga)', () => {
  const dominio = [{ habilidade: 'A', situacao: 'dominada', ultimas: [] }, { habilidade: 'B', situacao: 'dominada', ultimas: [] }];
  assert.equal(montarMissao(base({ dominio }), semente()).habilidade_atual, 'A');
});

test('habilidade com poucas questões completa com a seguinte', () => {
  const e = base({ questoes: [...questoes('A', 3), ...questoes('B', 12)] });
  const m = montarMissao(e, semente());
  assert.equal(m.itens.length, 8);
  assert.equal(m.itens.filter((i) => i.habilidade === 'A').length, 3);
});

test('reforço: só questões fáceis e médias, marcadas como reforço', () => {
  const dominio = [{ habilidade: 'A', situacao: 'reforco', ultimas: [] }];
  const m = montarMissao(base({ dominio }), semente());
  assert.ok(m.itens.every((i) => i.origem === 'reforco' && i.nivel <= 2));
});

test('questões da diagnóstica ficam fora da missão e do treino', () => {
  const e = base({ questoes: [...questoes('A', 2), ...questoes('A', 5, { uso: 'diagnostica' }).map((q) => ({ ...q, id: `D${q.id}` }))] });
  const m = montarMissao(e, semente());
  assert.equal(m.itens.length, 2);
  assert.ok(m.itens.every((i) => !i.questao_id.startsWith('D')));
  assert.equal(montarTreino(e, 'A', semente()).itens.length, 2);
});

test('questões ainda não vistas vêm antes das já respondidas', () => {
  const respostas = questoes('A', 12).slice(0, 4).map((q, i) => ({ questao_id: q.id, correta: true, respondida_em: `2027-02-0${i + 1}T10:00` }));
  const m = montarMissao(base({ respostas }), semente());
  const vistas = new Set(respostas.map((r) => r.questao_id));
  assert.equal(m.itens.filter((i) => vistas.has(i.questao_id)).length, 0);
});

test('sem questões abertas não há missão', () => {
  assert.equal(montarMissao(base({ liberadas: [] }), semente()), null);
  assert.equal(montarMissao(base({ liberadas: [{ codigo: 'C' }], questoes: questoes('A', 5) }), semente()), null);
});

test('treino livre: 8 questões da habilidade escolhida; recusa habilidade fechada', () => {
  const t = montarTreino(base(), 'B', semente());
  assert.equal(t.itens.length, 8);
  assert.ok(t.itens.every((i) => i.habilidade === 'B' && i.origem === 'treino'));
  assert.equal(montarTreino(base(), 'C', semente()), null);
});

test('desafio: uma questão difícil das abertas; prefere a ainda não acertada', () => {
  const respostas = [{ questao_id: 'A_q3', correta: true, respondida_em: 'x' }];
  for (let i = 0; i < 10; i++) {
    const d = escolherDesafio(base({ respostas }), semente());
    assert.equal(d.itens.length, 1);
    assert.ok(['A', 'B'].includes(d.itens[0].habilidade));
    assert.notEqual(d.itens[0].questao_id, 'A_q3');
  }
  assert.equal(escolherDesafio(base({ questoes: questoes('A', 2) }), semente()), null);
});

const comDiag = () => base({
  questoes: [...questoes('A', 5), ...['A', 'A', 'A', 'B'].map((h, i) => ({ ...questoes(h, 1)[0], id: `diag${i}`, uso: 'diagnostica' }))],
  liberadas: [{ codigo: 'A' }, { codigo: 'B' }]
});

test('diagnóstica: até 2 questões por habilidade do bimestre, só as de uso diagnóstica', () => {
  const d = montarDiagnostica(comDiag(), 1, semente());
  assert.equal(d.itens.length, 3); // 2 de A (havia 3) e 1 de B (só havia 1)
  assert.ok(d.itens.every((i) => i.origem === 'diagnostica' && i.questao_id.startsWith('diag')));
  assert.equal(d.itens.filter((i) => i.habilidade === 'A').length, 2);
});

test('diagnóstica: só aparece para bimestre liberado, com questões e ainda não feita', () => {
  assert.deepEqual(bimestresComDiagnostica(comDiag(), {}), [1]);
  assert.deepEqual(bimestresComDiagnostica(comDiag(), { 1: '2027-02-10' }), []);
  assert.deepEqual(bimestresComDiagnostica(base(), {}), []);
  assert.equal(montarDiagnostica(comDiag(), 2, semente()), null);
});

test('resultado da diagnóstica por habilidade', () => {
  const r = resultadoDiagnostica([{ habilidade: 'A', correta: true }, { habilidade: 'A', correta: false }, { habilidade: 'B', correta: false }]);
  assert.deepEqual(r, [{ habilidade: 'A', acertos: 1, total: 2 }, { habilidade: 'B', acertos: 0, total: 1 }]);
});
