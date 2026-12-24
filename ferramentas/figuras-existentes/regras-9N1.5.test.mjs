// Regras da 9N1.5: 5 questões ganham figura escrita à mão; as de conta pura ficam sem regra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes } from './regras/9N1.5.mjs';
import { aplicarAjustes } from './aplicar.mjs';

const q = (id, tipo = 'numerica') => ({ id, habilidade: '9N1.5', tipo, dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'autoral' }, uso: 'pratica', ativa: true,
  enunciado: 'Texto.', explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', resposta: '1', forma: 'decimal', erros_previstos: [] });

test('as 5 questões com dado visual ganham figura; as de conta pura e as migradas ficam de fora', () => {
  const ids = ['9N1.5_q052', '9N1.5_q053', '9N1.5_q059', '9N1.5_q063', '9N1.5_q067'];
  const qs = [...ids.map((id) => q(id)), q('9N1.5_q051'), q('b01_q03'), { ...q('9N1.5_q056'), figura: { molde: 'tabela', dados: {} } }];
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(ajustes.map((a) => a.id), ids);
  assert.deepEqual(sem, ['9N1.5_q051']);
  assert.deepEqual(ajustes.map((a) => a.figura.molde), ['tabela', 'reta_numerica', 'tabela', 'fracao_barra', 'tabela']);
  ajustes.forEach((a) => assert.match(a.enunciado, /^A (figura|tabela) mostra /));
  assert.equal(aplicarAjustes(qs, ajustes, new Set(['9N1.5'])).problemas.length, 0);
});
