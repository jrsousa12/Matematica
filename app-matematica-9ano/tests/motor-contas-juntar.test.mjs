// Contas do dia (A4): conferir o treino que volta, juntar dois celulares, exportar, restaurar e juntar pela nuvem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';
import { juntarTreinos, normalizarTreino } from '../js/motor/contas-juntar.js';
import { treinoNovo } from '../js/motor/contas-treino.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { separarPacotes, remontar } from '../js/motor/nuvem.js';

instalarBancoFalso();
const { paraBanco } = await import('../js/export/restaurar-2.js');

const T = (x) => ({ ...treinoNovo(), comecou: true, ...x });
const bom = (dia, acertos = 9) => ({ dia, acertos });

test('conferir: treino inteiro passa igual; o que não começou ou não existe vira null', () => {
  const t = T({ degrau: 4, bons: [bom('2027-03-01')], voltam: ['soma:47:38'], ultimoDia: '2027-03-02', dias: { '2027-03-01': 4, '2027-03-02': 4 }, erros: { '2027-03-02': { 'dividir:sem_zero': 2 } } });
  assert.deepEqual(normalizarTreino(t), t);
  for (const x of [null, undefined, 'x', [], treinoNovo()]) assert.equal(normalizarTreino(x), null);
});

test('conferir: arquivo mexido não passa com código, número absurdo nem conta inventada', () => {
  const r = normalizarTreino(T({ degrau: '<img>', completo: 'sim', bons: [{ dia: '<b>', acertos: 9 }, bom('2027-03-01'), bom('2027-03-02')], voltam: ['<b>', 3, 'soma:a:b', 'soma:47:38', 'fsoma:7', 'nada:1:2'], ultimoDia: 7,
    dias: { '2027-03-01': 99, x: 1, '2027-03-02': 3 }, erros: { '2027-03-02': { '<b>': 1, 'soma:sem_vai_um': 'x', 'menos:nao_descontou': 2 }, y: {}, '2027-03-03': 'z' } }));
  assert.deepEqual(r, T({ bons: [bom('2027-03-01')], voltam: ['soma:47:38'], dias: { '2027-03-02': 3 }, erros: { '2027-03-02': { 'menos:nao_descontou': 2 }, '2027-03-03': {} } }));
});

test('juntar: vale o que foi mais longe, com os dias e os erros dos dois, e repetir não muda nada', () => {
  const a = T({ degrau: 3, bons: [bom('2027-03-04')], voltam: ['soma:47:38'], ultimoDia: '2027-03-04', dias: { '2027-03-01': 3, '2027-03-04': 3 }, erros: { '2027-03-04': { 'vezes:sem_vai_um': 2 } } });
  const b = T({ degrau: 5, voltam: ['tabuada:7:8'], ultimoDia: '2027-03-03', dias: { '2027-03-03': 4 }, erros: { '2027-03-03': { 'dividir:sem_zero': 1 }, '2027-03-04': { 'vezes:sem_vai_um': 1 } } });
  const j = juntarTreinos(a, b);
  assert.deepEqual(j, T({ degrau: 5, voltam: ['soma:47:38'], ultimoDia: '2027-03-04', dias: { '2027-03-01': 3, '2027-03-03': 4, '2027-03-04': 3 },
    erros: { '2027-03-03': { 'dividir:sem_zero': 1 }, '2027-03-04': { 'vezes:sem_vai_um': 2 } } }));
  assert.equal(JSON.stringify(juntarTreinos(b, a)), JSON.stringify(j), 'os dois celulares chegam ao mesmo texto');
  assert.deepEqual(juntarTreinos(j, b), j);
  assert.deepEqual([juntarTreinos(null, a), juntarTreinos(a, undefined), juntarTreinos(null, null)], [a, a, null]);
});

test('juntar: um dia bom em cada celular faz subir; o mesmo dia nos dois conta uma vez', () => {
  const a = T({ degrau: 3, bons: [bom('2027-03-01')] }), b = T({ degrau: 3, bons: [bom('2027-03-02')] });
  assert.deepEqual([juntarTreinos(a, b).degrau, juntarTreinos(a, b).bons], [4, []]);
  assert.deepEqual([juntarTreinos(a, a).degrau, juntarTreinos(a, a).bons.length], [3, 1]);
  assert.equal(juntarTreinos({ ...a, degrau: 10 }, { ...b, degrau: 10 }).completo, true);
  assert.equal(juntarTreinos(T({ degrau: 10 }), T({ degrau: 10, completo: true })).completo, true);
});

test('exportar, nuvem e restaurar: o treino vai e volta; arquivo sem ele limpa o do celular', () => {
  const contas = T({ degrau: 4, ultimoDia: '2027-03-02', dias: { '2027-03-02': 4 }, erros: { '2027-03-02': { 'dividir:sem_zero': 2 } } });
  const dados = { quando: '2027-03-02T10:00:00-03:00', perfil: { nome: 'Ana', ra: 'K7', turma_codigo: '9A' }, progresso: {} };
  const s = montarSnapshot2({ ...dados, contas });
  assert.deepEqual(s.contas, contas);
  const { situacao, dias } = separarPacotes(s);
  assert.deepEqual(remontar(situacao.campos, dias).contas, contas);
  assert.deepEqual(paraBanco(s).config.contas, { treino: contas, rodada: null });
  assert.deepEqual(paraBanco({ ...s, contas: 'x' }).config.contas, { treino: treinoNovo(), rodada: null });
  const sem = montarSnapshot2({ ...dados, contas: null });
  assert.equal('contas' in sem, false);
  assert.equal(paraBanco(sem).config.contas, null);
});

test('conta de sinais com soma também volta para treinar', () => {
  assert.deepEqual(normalizarTreino(T({ degrau: 9, voltam: ['sinais:-9:+:4', 'sinais:-9:-:4'] })).voltam, ['sinais:-9:+:4', 'sinais:-9:-:4']);
});
