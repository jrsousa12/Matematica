import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoLiberacao, lerCodigo, habilidadesLiberadas, montarLiberacao, habilidadeAtual, ordenarHabilidades } from '../js/motor/liberacao.js';

const HABS = [
  { codigo: 'B', bimestre: 1, ordem: 2 }, { codigo: 'A', bimestre: 1, ordem: 1 },
  { codigo: 'C', bimestre: 2, ordem: 1 }, { codigo: 'D', bimestre: 2, ordem: 2 }
];

test('código curto: ida e volta para 0 a 1023', () => {
  for (const n of [0, 1, 11, 59, 1023]) {
    const c = codigoLiberacao(n);
    assert.match(c, /^L-[2-9A-HJ-NP-Z]{4}$/);
    assert.deepEqual(lerCodigo(c), { valido: true, qtd: n, codigo: c });
  }
  assert.throws(() => codigoLiberacao(1024));
});

test('código curto: aceita minúsculas, espaços e sem o L-; recusa erro de digitação', () => {
  const c = codigoLiberacao(11);
  assert.equal(lerCodigo(c.toLowerCase()).qtd, 11);
  assert.equal(lerCodigo(c.replace('L-', '')).qtd, 11);
  assert.equal(lerCodigo(c.replace('-', ' ')).qtd, 11);
  const errado = c.slice(0, 4) + (c[4] === '2' ? '3' : '2') + c.slice(5);
  assert.equal(lerCodigo(errado).valido, false);
  assert.equal(lerCodigo('abc').valido, false);
  assert.equal(lerCodigo('').valido, false);
});

test('um código com L no meio (símbolo válido) também é lido', () => {
  for (let n = 0; n < 1024; n++) assert.equal(lerCodigo(codigoLiberacao(n)).qtd, n);
});

test('calendário libera só o que já chegou a data', () => {
  const calendario = { versao: '2027-02-01', habilidades: [{ codigo: 'A', desde: '2027-02-01' }, { codigo: 'C', desde: '2027-05-01' }] };
  const l = habilidadesLiberadas({ habilidades: HABS, calendario, dia: '2027-03-01' });
  assert.deepEqual(l.map((x) => x.codigo), ['A']);
});

test('código libera as N primeiras na ordem do ano e soma com o calendário', () => {
  const calendario = { versao: 'v', habilidades: [{ codigo: 'D', desde: '2027-01-01' }] };
  const l = habilidadesLiberadas({ habilidades: HABS, calendario, codigos: [{ codigo: codigoLiberacao(2), em: '2027-02-10' }], dia: '2027-02-10' });
  assert.deepEqual(l.map((x) => `${x.codigo}:${x.origem}`), ['A:codigo', 'B:codigo', 'D:calendario']);
});

test('código inválido é ignorado; sem nada, nada liberado', () => {
  assert.deepEqual(habilidadesLiberadas({ habilidades: HABS, calendario: null, codigos: [{ codigo: 'L-2222', em: 'x' }], dia: '2027-02-10' }), []);
});

test('bloco de liberação da exportação', () => {
  const liberadas = [{ codigo: 'A', desde: '2027-02-01', origem: 'calendario' }];
  const r = montarLiberacao({ liberadas, calendario: { versao: '2027-02-01' }, codigos: [] });
  assert.deepEqual(r, { origem: 'calendario', calendario_versao: '2027-02-01', codigos: [], habilidades: [{ codigo: 'A', desde: '2027-02-01' }] });
  assert.equal(montarLiberacao({ liberadas: [], calendario: null, codigos: [] }).origem, null);
});

test('habilidade atual: a primeira aberta, com questão, não dominada', () => {
  const liberadas = [{ codigo: 'A' }, { codigo: 'B' }, { codigo: 'C' }];
  const comQuestao = new Set(['A', 'C']);
  assert.equal(habilidadeAtual({ liberadas, dominio: [], comQuestao }), 'A');
  assert.equal(habilidadeAtual({ liberadas, dominio: [{ habilidade: 'A', situacao: 'dominada' }], comQuestao }), 'C');
  assert.equal(habilidadeAtual({ liberadas, dominio: [{ habilidade: 'A', situacao: 'dominada' }, { habilidade: 'C', situacao: 'dominada' }], comQuestao }), 'A');
  assert.equal(habilidadeAtual({ liberadas: [], dominio: [], comQuestao }), null);
});

test('ordem do ano: bimestre e depois ordem', () => {
  assert.deepEqual(ordenarHabilidades(HABS).map((h) => h.codigo), ['A', 'B', 'C', 'D']);
});
