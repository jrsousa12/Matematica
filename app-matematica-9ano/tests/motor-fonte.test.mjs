// Fonte da questão (F10.9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoFonte } from '../js/motor/fonte.js';

test('texto da fonte por tipo', () => {
  assert.equal(textoFonte({ fonte: { tipo: 'autoral', referencia: 'app 2026, bloco 6' } }), 'Questão escrita pelo professor.');
  assert.match(textoFonte({ fonte: { tipo: 'ia' } }), /revisada pelo professor/);
  assert.equal(textoFonte({ fonte: { tipo: 'publica', referencia: 'SAEB 2019' } }), 'Questão de prova pública: SAEB 2019.');
  assert.equal(textoFonte({ fonte: { tipo: 'variacao', referencia: 'modelo 9N1.5' } }), 'Variação de uma questão-modelo (modelo 9N1.5).');
  assert.equal(textoFonte({}), null);
  assert.equal(textoFonte({ fonte: { tipo: 'outro' } }), null);
});
