// Regra da 9N1.3: o terreno quadrado ganha figura com a área; o lado pedido aparece como "?".
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes } from './regras/9N1.3.mjs';
import { aplicarAjustes } from './aplicar.mjs';

const q = (n) => ({ id: `9N1.3_q${n}`, habilidade: '9N1.3', tipo: 'numerica', dificuldade: 'media', contextualizada: true, fonte: { tipo: 'ia' }, uso: 'pratica', ativa: true,
  enunciado: 'Texto.', explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', resposta: '1', forma: 'decimal', erros_previstos: [] });

test('só a q005 ganha figura, válida e sem entregar o lado', () => {
  const qs = ['005', '006'].map(q), { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(ajustes.map((a) => a.id), ['9N1.3_q005']);
  assert.deepEqual(sem, ['9N1.3_q006']);
  assert.deepEqual(aplicarAjustes(qs, ajustes, new Set(['9N1.3'])).problemas, []);
  assert.equal(ajustes[0].figura.dados.itens[0].lado, '?');
  assert.doesNotMatch(ajustes[0].enunciado, /√20|irracional/);
});
