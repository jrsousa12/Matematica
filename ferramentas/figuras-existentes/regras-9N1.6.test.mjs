// Regras da 9N1.6: 10 questões de raízes ganham figura, sem a resposta na descrição lida em voz alta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes } from './regras/9N1.6.mjs';
import { aplicarAjustes } from './aplicar.mjs';

const q = (n) => ({ id: `9N1.6_q${n}`, habilidade: '9N1.6', tipo: 'numerica', dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'autoral' }, uso: 'pratica', ativa: true,
  enunciado: 'Texto.', explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', resposta: '1', forma: 'decimal', erros_previstos: [] });
const COM = ['087', '088', '089', '091', '092', '094', '097', '098', '102', '103'];

test('as 10 questões ganham figura válida; as de conta pura ficam sem regra', () => {
  const qs = [...COM, '086', '105'].map(q);
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(ajustes.map((a) => a.id), COM.map((n) => `9N1.6_q${n}`));
  assert.deepEqual(sem, ['9N1.6_q086', '9N1.6_q105']);
  assert.deepEqual(aplicarAjustes(qs, ajustes, new Set(['9N1.6'])).problemas, []);
});

test('a figura não entrega a resposta: lado e aresta pedidos aparecem como "?" ou como raiz', () => {
  const { ajustes } = gerarAjustes(COM.map(q));
  const de = (n) => ajustes.find((a) => a.id.endsWith(n)).figura;
  for (const [n, i] of [['088', 0], ['091', 0], ['102', 1]]) assert.equal(de(n).dados.itens[i].lado, '?');
  assert.deepEqual(de('103').dados.itens.map((i) => i.lado), ['√50 cm', '√18 cm']);
});
