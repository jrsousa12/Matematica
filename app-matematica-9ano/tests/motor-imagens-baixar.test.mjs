// Modo avião das imagens (Fase 6, 6.1d): o que baixar e o que apagar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planoImagens } from '../js/motor/imagens-baixar.js';

const indice = {
  bimestres: [{ numero: 1, imagens: ['A/q1.svg', 'A/q2.svg'] }, { numero: 2, imagens: ['B/q3.svg'] }, { numero: 3 }],
  habilidades: [{ codigo: 'A', bimestre: 1 }, { codigo: 'B', bimestre: 2 }, { codigo: 'C', bimestre: 3 }]
};

test('baixa só as imagens dos bimestres com habilidade liberada e só as que faltam', () => {
  assert.deepEqual(planoImagens({ indice, liberadas: ['A'], guardadas: [] }), { baixar: ['A/q1.svg', 'A/q2.svg'], apagar: [] });
  assert.deepEqual(planoImagens({ indice, liberadas: ['A'], guardadas: ['A/q1.svg'] }).baixar, ['A/q2.svg']);
  assert.deepEqual(planoImagens({ indice, liberadas: ['A', 'B'], guardadas: [] }).baixar, ['A/q1.svg', 'A/q2.svg', 'B/q3.svg']);
});

test('nada liberado, ou bimestre sem imagens, não baixa nada', () => {
  assert.deepEqual(planoImagens({ indice, liberadas: [] }).baixar, []);
  assert.deepEqual(planoImagens({ indice, liberadas: ['C'] }).baixar, []);
});

test('apaga só o que saiu do conteúdo (imagem de bimestre fechado que já está guardada fica)', () => {
  const r = planoImagens({ indice, liberadas: ['A'], guardadas: ['A/q1.svg', 'B/q3.svg', 'Z/velha.svg'] });
  assert.deepEqual(r.apagar, ['Z/velha.svg']);
});

test('indice sem a lista de imagens (hoje) não faz nada', () => {
  assert.deepEqual(planoImagens({ indice: { bimestres: [{ numero: 1 }], habilidades: [{ codigo: 'A', bimestre: 1 }] }, liberadas: ['A'], guardadas: [] }), { baixar: [], apagar: [] });
  assert.deepEqual(planoImagens({ indice: undefined }), { baixar: [], apagar: [] });
});
