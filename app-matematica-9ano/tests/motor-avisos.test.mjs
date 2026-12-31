// "Avisar erro nesta questão": o que é um aviso válido, um por questão, e a viagem pelo arquivo, pela troca de celular e
// pela junção de dois celulares.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAXIMO, MOTIVOS, avisoValido, juntarAvisos, normalizarAvisos } from '../js/motor/avisos.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { paraBanco } = await import('../js/export/restaurar-2.js');
const { avisarErro, jaAvisou, obterAvisos } = await import('../js/db/avisos-repo.js');

const a = (questao_id, motivo = 'gabarito', em = '2027-02-15T10:00:00-03:00') => ({ questao_id, motivo, em });

test('só vale com código, motivo da lista e data; um por questão, o primeiro, em ordem de data', () => {
  assert.equal(Object.keys(MOTIVOS).length, 4);
  assert.ok(avisoValido(a('9N1.5_q014')) && avisoValido(a('olitef_q03', 'figura')));
  for (const ruim of [null, {}, a('<b>'), a('x', 'outro'), a('x', 'toString'), a('x', 'escrita', 'ontem'), { motivo: 'escrita', em: '2027-02-15T10:00' }]) assert.ok(!avisoValido(ruim));
  const l = normalizarAvisos([{ ...a('q2', 'escrita', '2027-02-16T10:00'), texto: 'fora' }, a('q2', 'figura', '2027-02-18T10:00'), a('q1'), a('ruim', 'nada')]);
  assert.deepEqual(l, [a('q1'), a('q2', 'escrita', '2027-02-16T10:00')]);
  assert.deepEqual(normalizarAvisos(undefined), []);
});

test('passou do máximo, saem os mais antigos', () => {
  const muitos = Array.from({ length: MAXIMO + 3 }, (_, i) => a(`q${i}`, 'gabarito', `2027-02-15T10:00:00.${String(i).padStart(4, '0')}`));
  const l = normalizarAvisos(muitos);
  assert.equal(l.length, MAXIMO);
  assert.equal(l[0].questao_id, 'q3');
});

test('dois celulares somam os avisos; o arquivo leva e a troca de celular traz de volta', () => {
  assert.deepEqual(juntarAvisos([a('q1')], [a('q2'), a('q1')]).map((x) => x.questao_id), ['q1', 'q2']);
  assert.deepEqual(juntarAvisos(undefined, undefined), []);
  const base = { quando: '2027-02-15T10:00:00-03:00', perfil: { nome: 'A', ra: '1', turma_codigo: '9A' }, progresso: {} };
  assert.ok(!('avisos' in montarSnapshot2({ ...base, avisos: [] })));
  const s = montarSnapshot2({ ...base, avisos: [a('q1')] });
  assert.deepEqual(s.avisos, [a('q1')]);
  assert.deepEqual(paraBanco(s).config.avisos, [a('q1')]);
  assert.deepEqual(paraBanco(montarSnapshot2(base)).config.avisos, [], 'arquivo sem avisos: os de quem usava o celular antes saem');
});

test('gravar no celular: um por questão, e dá para saber se já avisou', async () => {
  assert.equal(await jaAvisou('q1'), false);
  await avisarErro('q1', 'figura');
  await avisarErro('q1', 'escrita');
  await avisarErro('q2', 'sem_motivo');
  assert.equal(await jaAvisou('q1'), true);
  assert.deepEqual((await obterAvisos()).map((x) => [x.questao_id, x.motivo]), [['q1', 'figura']]);
});
