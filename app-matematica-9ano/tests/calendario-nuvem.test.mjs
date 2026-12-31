import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherCalendario, lerCalendarioNuvem } from '../js/motor/calendario-nuvem.js';

const bom = { versao: '2027-03-10', habilidades: [{ codigo: '9N1.5', desde: '2027-02-16' }], provas: [{ data: '2027-04-10' }], pausas: [{ de: '2027-07-13' }] };

test('liberação da nuvem: aceita o formato do calendario.json', () => {
  assert.deepEqual(lerCalendarioNuvem(JSON.stringify(bom)), bom);
  assert.ok(lerCalendarioNuvem(JSON.stringify({ versao: '2027-03-10', habilidades: [] })), 'sem provas nem pausas');
});

test('liberação da nuvem: recusa o que não confere', () => {
  for (const ruim of ['', 'x', 'null', '5', JSON.stringify({ ...bom, versao: 'hoje' }), JSON.stringify({ ...bom, habilidades: {} }),
    JSON.stringify({ ...bom, habilidades: [{ codigo: 5, desde: '2027-02-16' }] }), JSON.stringify({ ...bom, habilidades: [null] }),
    JSON.stringify({ ...bom, provas: [{ data: 'x' }] }), JSON.stringify({ ...bom, pausas: 'x' }),
    JSON.stringify({ ...bom, habilidades: Array.from({ length: 201 }, () => bom.habilidades[0]) })]) assert.equal(lerCalendarioNuvem(ruim), null, ruim.slice(0, 80));
});

test('vale a liberação mais nova: a do painel ou o arquivo publicado depois', () => {
  const nuvem = { publicado_em: '2027-03-10T15:00:00Z', calendario: bom }, arquivo = (versao) => ({ versao, habilidades: [] });
  assert.equal(escolherCalendario(arquivo('2027-03-09'), nuvem), bom);
  assert.equal(escolherCalendario(arquivo('2027-03-10'), nuvem), bom, 'no mesmo dia, a do painel');
  assert.equal(escolherCalendario(undefined, nuvem), bom);
  assert.equal(escolherCalendario(arquivo('2027-05-01'), nuvem).versao, '2027-05-01');
  assert.equal(escolherCalendario(arquivo('2027-03-09'), null).versao, '2027-03-09');
});
