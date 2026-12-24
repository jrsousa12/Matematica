// Busca "O que você quer rever?" da aba Estudar (repaginação P2c): regras puras.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarIndice, buscarEstudo } from '../js/motor/busca-estudo.js';

const habilidades = [
  { codigo: '9N1.1', titulo: 'Potências e raízes', bimestre: 1, ordem: 1 },
  { codigo: '9N1.2', titulo: 'Notação científica', bimestre: 1, ordem: 2 },
  { codigo: '9G2.1', titulo: 'Teorema de Pitágoras', bimestre: 2, ordem: 1 }
];
const licoes = [
  { id: '9N1.1_l01', habilidade: '9N1.1', titulo: 'Potência de expoente negativo' },
  { id: '9N1.2_l01', habilidade: '9N1.2', titulo: 'Escrevendo números grandes' },
  { id: '9G2.1_l01', habilidade: '9G2.1', titulo: 'O triângulo retângulo' }
];
const termos = [
  { id: 'potencia', termo: 'Potência', formas: ['potências'], definicao: 'Multiplicação de <strong>fatores</strong> iguais.', bimestre: 1 },
  { id: 'hipotenusa', termo: 'Hipotenusa', definicao: 'Lado oposto ao ângulo reto.', bimestre: 2 }
];
const base = { habilidades, licoes, termos, tabelas: [{ id: 'potencias10', nome: 'Potências de 10' }],
  extras: [{ titulo: 'Juros Simples × Compostos', aba: 'comparar', secao: 'Materiais extras · Comparar' }] };
const indice = montarIndice({ ...base, liberadas: [{ codigo: '9N1.1' }, { codigo: '9N1.2' }] });

test('índice: só lições, colinhas e termos do que já foi liberado; tabelas e extras sempre', () => {
  const tipos = indice.map((i) => `${i.tipo}:${i.href}`);
  assert.ok(tipos.includes('licao:#/licao/9N1.1_l01') && tipos.includes('colinha:#/ficha/9N1.2'));
  assert.ok(!tipos.some((t) => t.includes('9G2.1')), 'habilidade fechada fica de fora');
  assert.ok(tipos.includes('termo:#/glossario/potencia') && !tipos.includes('termo:#/glossario/hipotenusa'));
  assert.ok(tipos.includes('tabela:#/tabelas/potencias10') && tipos.includes('extra:#/extras/comparar'));
  assert.equal(indice.find((i) => i.tipo === 'termo').sub, 'Multiplicação de fatores iguais.', 'sem as tags');
});

test('nada liberado: só tabelas e extras', () => {
  const vazio = montarIndice({ ...base, liberadas: [] });
  assert.deepEqual(vazio.map((i) => i.tipo), ['tabela', 'extra']);
  assert.deepEqual(montarIndice({}), []);
});

test('busca ignora acento e maiúscula; menos de 2 letras não busca', () => {
  assert.deepEqual(buscarEstudo(indice, 'p'), []);
  assert.deepEqual(buscarEstudo(indice, '  '), []);
  const r = buscarEstudo(indice, 'POTENCIA');
  assert.ok(r.length >= 3);
  assert.equal(buscarEstudo(indice, 'potência').length, r.length);
});

test('busca: título que começa com a frase vem antes; depois a ordem dos tipos', () => {
  const r = buscarEstudo(indice, 'potencia').map((i) => `${i.tipo}:${i.titulo}`);
  assert.deepEqual(r, ['licao:Potência de expoente negativo', 'colinha:Potências e raízes', 'termo:Potência', 'tabela:Potências de 10']);
  assert.deepEqual(buscarEstudo(indice, 'expoente').map((i) => i.tipo), ['licao', 'colinha'], 'no meio do título vem antes do texto');
});

test('busca: palavra no meio do título, no texto e várias palavras', () => {
  assert.deepEqual(buscarEstudo(indice, 'raizes').map((i) => i.tipo), ['colinha', 'licao'], 'colinha pelo título, lição pelo texto');
  assert.deepEqual(buscarEstudo(indice, 'grandes').map((i) => i.titulo), ['Escrevendo números grandes', 'Notação científica']);
  assert.deepEqual(buscarEstudo(indice, 'juros compostos').map((i) => i.tipo), ['extra']);
  assert.deepEqual(buscarEstudo(indice, 'fatores').map((i) => i.titulo), ['Potência'], 'acha pela definição');
  assert.deepEqual(buscarEstudo(indice, 'potencia hipotenusa'), [], 'todas as palavras precisam aparecer');
  assert.deepEqual(buscarEstudo(indice, 'pitagoras'), [], 'habilidade fechada não aparece');
});

test('busca: limite de resultados', () => {
  assert.equal(buscarEstudo(indice, 'potencia', 2).length, 2);
});
