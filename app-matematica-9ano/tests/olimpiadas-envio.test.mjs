import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';
import { comResumoOlimpiadas, juntarOlimpiadas, lerResumoOlimpiadas, resumoOlimpiadas } from '../js/motor/olimpiadas-envio.js';

instalarBancoFalso();
const { paraBanco } = await import('../js/export/restaurar-2.js');

const estado = {
  certas: { obmep_q02: true, obmep_q01: true }, erradas: { olitef_q03: true }, temas: { 'obmep:contagem': true }, treinos: { x: 1 },
  simulados: { 'obmep:1': { aberto: null, ultimo: { maximo: 30, dia: '2027-03-10' }, melhor: 12 }, 'olitef:1': { aberto: { respostas: {} } } }
};

test('o resumo leva as certas, os temas e o melhor de cada simulado; nada do que está no meio', () => {
  assert.deepEqual(resumoOlimpiadas(estado), {
    certas: ['obmep_q01', 'obmep_q02'], temas: ['obmep:contagem'], simulados: [{ chave: 'obmep:1', melhor: 12, maximo: 30, dia: '2027-03-10' }]
  });
  assert.equal(resumoOlimpiadas(undefined), null);
});

test('o que vem de fora mexido é recusado item por item', () => {
  assert.equal(lerResumoOlimpiadas({ certas: ['<b>', 5], temas: ['x'], simulados: [null, { chave: 'obmep:1', melhor: -1 }] }), null);
  assert.equal(lerResumoOlimpiadas('x'), null);
  assert.deepEqual(lerResumoOlimpiadas({ certas: ['obmep_q01', 'obmep_q01'], simulados: [{ chave: 'obmep:2', melhor: 3, maximo: 'x', dia: 'ontem' }] }),
    { certas: ['obmep_q01'], temas: [], simulados: [{ chave: 'obmep:2', melhor: 3 }] });
});

test('juntar dois aparelhos: união das certas e o melhor de cada simulado', () => {
  const a = resumoOlimpiadas(estado), b = { certas: ['olitef_q09'], temas: [], simulados: [{ chave: 'obmep:1', melhor: 20 }, { chave: 'obmep:2', melhor: 5 }] };
  const j = juntarOlimpiadas(a, b);
  assert.deepEqual(j.certas, ['obmep_q01', 'obmep_q02', 'olitef_q09']);
  assert.deepEqual(j.simulados.map((s) => [s.chave, s.melhor]), [['obmep:1', 20], ['obmep:2', 5]]);
  assert.equal(juntarOlimpiadas(undefined, null), null);
  assert.equal(juntarOlimpiadas(a, { certas: [], simulados: [{ chave: 'obmep:1', melhor: 1 }] }).simulados[0].melhor, 12);
});

test('pôr o resumo no aparelho não mexe no que está em andamento', () => {
  const resumo = { certas: ['olitef_q03'], temas: ['olitef:fracoes'], simulados: [{ chave: 'obmep:1', melhor: 25, maximo: 30 }, { chave: 'olitef:1', melhor: 4 }] };
  const e = comResumoOlimpiadas(estado, resumo);
  assert.equal(e.certas.olitef_q03, true);
  assert.equal(e.erradas.olitef_q03, undefined);
  assert.equal(e.simulados['obmep:1'].melhor, 25);
  assert.equal(e.simulados['obmep:1'].ultimo.dia, '2027-03-10');
  assert.ok(e.simulados['olitef:1'].aberto);
  assert.deepEqual(e.treinos, { x: 1 });
  const novo = comResumoOlimpiadas(null, resumo);
  assert.deepEqual(novo.simulados['obmep:1'], { aberto: null, ultimo: null, melhor: 25, maximo: 30, dia: undefined });
  assert.deepEqual(resumoOlimpiadas(novo).simulados[0], { chave: 'obmep:1', melhor: 25, maximo: 30 });
  assert.deepEqual(comResumoOlimpiadas(null, null).certas, {});
});

test('o arquivo leva o resumo e a restauração traz de volta', () => {
  const base = { quando: '2027-03-15T10:00:00-03:00', perfil: { nome: 'A', ra: '1', turma_codigo: '9A' }, progresso: {} };
  const s = montarSnapshot2({ ...base, olimpiadas: resumoOlimpiadas(estado) });
  assert.deepEqual(s.olimpiadas.certas, ['obmep_q01', 'obmep_q02']);
  assert.deepEqual(paraBanco(s).config.olimpiadas.certas, { obmep_q01: true, obmep_q02: true });
  assert.ok(!('olimpiadas' in montarSnapshot2({ ...base, olimpiadas: null })));
  // arquivo sem o resumo: o que era de quem usava o celular antes sai
  assert.deepEqual(paraBanco(montarSnapshot2(base)).config.olimpiadas, { certas: {}, erradas: {}, temas: {}, treinos: {}, simulados: {} });
  assert.deepEqual(paraBanco(montarSnapshot2(base)).config.avisos, []);
  assert.equal(lerResumoOlimpiadas({ simulados: [{ chave: ['obmep:1'], melhor: 3 }] }), null, 'lista no lugar do texto');
});
