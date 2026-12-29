// Etapa 4, apoio à lição: glossário (F4.2), curiosidade do dia (F4.5), Reveja (F4.1) e colinhas (F4.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizar, buscarTermos, formasParaSublinhar, acharTermos } from '../js/motor/glossario.js';
import { escolherCurioso } from '../js/motor/curiosidade.js';
import { licoesParaRever } from '../js/motor/reveja.js';
import { agruparColinhas } from '../js/motor/colinhas.js';

const termos = [
  { id: 'fe', termo: 'fração equivalente', formas: ['frações equivalentes'], definicao: 'vale o mesmo', bimestre: 1 },
  { id: 'fr', termo: 'fração', formas: ['frações'], definicao: 'parte do inteiro', bimestre: 1 },
  { id: 'fn', termo: 'função', formas: [], definicao: 'regra', bimestre: 2 }
];

test('glossário: normalizar tira acento e caixa; a busca acha por nome, forma e explicação', () => {
  assert.equal(normalizar('  FUNÇÃO '), 'funcao');
  assert.deepEqual(buscarTermos(termos, 'funcao').map((t) => t.id), ['fn']);
  assert.deepEqual(buscarTermos(termos, 'inteiro').map((t) => t.id), ['fr']);
  assert.deepEqual(buscarTermos(termos, '').map((t) => t.id), ['fr', 'fe', 'fn']);
  assert.deepEqual(buscarTermos(termos, 'xyz'), []);
});

test('glossário: sublinha a 1ª ocorrência, palavra inteira, o termo mais longo vence', () => {
  const pares = formasParaSublinhar(termos);
  const a = acharTermos('Uma fração equivalente a outra fração. Funcional não conta.', pares);
  assert.deepEqual(a.map((x) => x.id), ['fe', 'fr']);
  assert.equal('Uma fração equivalente a outra fração.'.slice(a[0].inicio, a[0].fim), 'fração equivalente');
  assert.equal(a[1].inicio > a[0].fim, true, 'a 2ª "fração" é a de fora do termo longo');
  assert.deepEqual(acharTermos('Funcional', pares), []);
  assert.deepEqual(acharTermos('a fração', pares, new Set(['fr'])), []);
});

const lista = [{ id: 'g1', texto: 'x' }, { id: 'b1', texto: 'y', bimestre: 1 }, { id: 'h1', texto: 'z', habilidade: '9N1.5' }];

test('curiosidade: mesma no mesmo dia, troca no dia seguinte, usa habilidade e bimestre', () => {
  const a = escolherCurioso(lista, { dia: '2027-03-01', habilidade: '9N1.5', bimestre: 1 });
  assert.equal(escolherCurioso(lista, { dia: '2027-03-01', habilidade: '9N1.5', bimestre: 1 }).id, a.id);
  const tres = ['2027-03-01', '2027-03-02', '2027-03-03'].map((dia) => escolherCurioso(lista, { dia, habilidade: '9N1.5', bimestre: 1 }).id);
  assert.equal(new Set(tres).size, 3, 'em 3 dias aparecem os 3 fatos');
  const outro = ['2027-03-01', '2027-03-02'].map((dia) => escolherCurioso(lista, { dia, habilidade: '9A1.1', bimestre: 3 }).id);
  assert.ok(outro.every((id) => id === 'g1'), 'sem habilidade nem bimestre iguais, só os gerais');
  assert.equal(escolherCurioso([], { dia: '2027-03-01' }), null);
});

test('Reveja: lições da habilidade da questão, em ordem de ID', () => {
  const licoes = [{ id: 'A_l02', habilidade: 'A' }, { id: 'B_l01', habilidade: 'B' }, { id: 'A_l01', habilidade: 'A' }];
  assert.deepEqual(licoesParaRever(licoes, { habilidade: 'A' }).map((l) => l.id), ['A_l01', 'A_l02']);
  assert.deepEqual(licoesParaRever(licoes, { habilidade: 'Z' }), []);
  assert.deepEqual(licoesParaRever(licoes, null), []);
});

test('colinhas: só habilidades abertas e com lição, agrupadas por bimestre', () => {
  const habilidades = [{ codigo: 'A', titulo: 'a', bimestre: 1, ordem: 1 }, { codigo: 'B', titulo: 'b', bimestre: 1, ordem: 2 },
    { codigo: 'C', titulo: 'c', bimestre: 2, ordem: 1 }, { codigo: 'D', titulo: 'd', bimestre: 2, ordem: 2 }];
  const licoes = [{ id: 'A_l01', habilidade: 'A' }, { id: 'C_l01', habilidade: 'C' }, { id: 'D_l01', habilidade: 'D' }];
  const g = agruparColinhas({ habilidades, licoes, liberadas: [{ codigo: 'A' }, { codigo: 'B' }, { codigo: 'C' }] });
  assert.deepEqual(g.map((x) => [x.bimestre, x.habilidades.map((h) => h.codigo)]), [[1, ['A']], [2, ['C']]]);
  assert.deepEqual(agruparColinhas({ habilidades, licoes, liberadas: [] }), []);
});

test('os dados propostos (glossário e curiosidades) têm a forma esperada', () => {
  const g = JSON.parse(readFileSync(new URL('../js/data/glossario.json', import.meta.url), 'utf8')).termos;
  assert.ok(g.length >= 30);
  const formas = new Map();
  for (const t of g) {
    assert.ok(t.id && t.termo && t.definicao && t.bimestre >= 1 && t.bimestre <= 4, t.id);
    for (const f of [t.termo, ...t.formas]) {
      const k = normalizar(f);
      assert.ok(!formas.has(k) || formas.get(k) === t.id, `forma "${f}" repetida em ${t.id} e ${formas.get(k)}`);
      formas.set(k, t.id);
    }
  }
  const c = JSON.parse(readFileSync(new URL('../js/data/curiosidades.json', import.meta.url), 'utf8')).curiosidades;
  assert.equal(c.length, 60);
  assert.equal(new Set(c.map((x) => x.id)).size, 60, 'nenhum id repetido');
  assert.equal(new Set(c.map((x) => x.id)).size, c.length);
  const codigos = new Set(JSON.parse(readFileSync(new URL('../js/data/2027/indice.json', import.meta.url), 'utf8')).habilidades.map((h) => h.codigo));
  assert.ok(c.every((x) => !x.habilidade || codigos.has(x.habilidade)), 'habilidade da curiosidade existe');
  assert.ok(c.every((x) => x.texto && x.texto.split(/\s+/).length <= 45), 'curiosidade curta (até 45 palavras)');
});
