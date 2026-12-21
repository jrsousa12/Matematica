// Regras da 9N2.1: 4 questões ganham figura escrita à mão; as de conta pura ficam sem regra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes } from './regras/9N2.1.mjs';
import { aplicarAjustes } from './aplicar.mjs';

const q = (id, tipo = 'numerica') => ({ id, habilidade: '9N2.1', tipo, dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'autoral' }, uso: 'pratica', ativa: true,
  enunciado: 'Texto.', explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', resposta: '1', forma: 'decimal', erros_previstos: [] });

test('as 4 questões com dado visual ganham figura; as de conta pura e as migradas ficam de fora', () => {
  const ids = ['9N2.1_q053', '9N2.1_q055', '9N2.1_q062', '9N2.1_q066'];
  const qs = [...ids.map((id) => q(id)), q('9N2.1_q056'), q('b01_q03'), { ...q('9N2.1_q051'), figura: { molde: 'tabela', dados: {} } }];
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(ajustes.map((a) => a.id), ids);
  assert.deepEqual(sem, ['9N2.1_q056']);
  assert.deepEqual(ajustes.map((a) => a.figura.molde), ['retangulo', 'tabela', 'tabela', 'tabela']);
  ajustes.forEach((a) => assert.match(a.enunciado, /^A (figura|tabela) mostra /));
  assert.equal(aplicarAjustes(qs, ajustes, new Set(['9N2.1'])).problemas.length, 0);
});
