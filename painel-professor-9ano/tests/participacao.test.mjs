import test from 'node:test';
import assert from 'node:assert/strict';
import { participacao } from '../js/analytics/participacao.js';
import { pausasDoEstado, montarCalendario } from '../js/planejar/calendario.js';

const s = (tipo, data) => ({ tipo, data: `${data}T10:00:00-03:00` });
const BASE = [
  { aluno: { ra: '2', nome: 'Bia' }, sessoes: [s('missao', '2027-02-10')] },
  { aluno: { ra: '1', nome: 'Ana' }, sessoes: [s('missao', '2027-02-10'), s('missao', '2027-02-11'), s('treino', '2027-02-11'), s('ferias', '2027-02-12'), s('missao', '2027-05-01')] }
];

test('participação: conta missões do período, nota proporcional à meta e limitada ao valor', () => {
  const r = participacao(BASE, { de: '2027-02-01', ate: '2027-04-30', meta: 2, valor: '2' });
  assert.deepEqual(r.map((x) => [x.nome, x.missoes, x.nota]), [['Ana', 2, 2], ['Bia', 1, 1]]);
  assert.equal(participacao(BASE)[0].nota, 0.1); // sem datas: 3 missões de 30, vale 1
  assert.equal(participacao(BASE, { meta: 0, valor: -1 })[0].nota, 0);
});

test('pausas: ignora as sem data, completa "até" e o nome, ordena e vai para o calendário', () => {
  const estado = { ate: 0, datas: {}, pausas: [{ nome: 'Recesso', de: '2027-07-12', ate: '2027-07-30' }, { nome: ' ', de: '2027-02-08', ate: '2027-02-01' }, { nome: 'sem data' }] };
  assert.deepEqual(pausasDoEstado(estado), [{ nome: 'Feriado', de: '2027-02-08', ate: '2027-02-08' }, { nome: 'Recesso', de: '2027-07-12', ate: '2027-07-30' }]);
  assert.equal(montarCalendario([], estado, '2027-02-10').pausas.length, 2);
  assert.deepEqual(pausasDoEstado({}), []);
});
