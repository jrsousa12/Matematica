// Regras da 9N2.1 (1ª parte): 4 questões ganham figura escrita à mão; as de conta pura ficam sem regra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gerarAjustes } from './regras/9N2.1.mjs';
import { aplicarAjustes } from './aplicar.mjs';

const q = (id, tipo = 'numerica') => ({ id, habilidade: '9N2.1', tipo, dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'autoral' }, uso: 'pratica', ativa: true,
  enunciado: 'Texto.', explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', resposta: '1', forma: 'decimal', erros_previstos: [] });

test('as 4 questões com dado visual ganham figura; as de conta pura ficam de fora', () => {
  const ids = ['9N2.1_q053', '9N2.1_q055', '9N2.1_q062', '9N2.1_q066'];
  const qs = [...ids.map((id) => q(id)), q('9N2.1_q056'), { ...q('9N2.1_q051'), figura: { molde: 'tabela', dados: {} } }];
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(ajustes.map((a) => a.id), ids);
  assert.deepEqual(sem, ['9N2.1_q056']);
  assert.deepEqual(ajustes.map((a) => a.figura.molde), ['retangulo', 'tabela', 'tabela', 'tabela']);
  ajustes.forEach((a) => assert.match(a.enunciado, /^A (figura|tabela) mostra /));
  assert.equal(aplicarAjustes(qs, ajustes, new Set(['9N2.1'])).problemas.length, 0);
});

test('2ª parte: as migradas "b*" da lista ganham figura válida, e a de conta pura fica sem regra', () => {
  const antes = JSON.parse(readFileSync(new URL('../comandos/apoio/figuras-enunciados-antes.json', import.meta.url), 'utf8'))['9N2.1'];
  const qs = [...Object.entries(antes).map(([id, enunciado]) => ({ ...q(id), enunciado })), q('b99_q01')];
  const { ajustes, sem } = gerarAjustes(qs);
  assert.equal(ajustes.length, 32);
  assert.deepEqual(sem, ['b99_q01']);
  assert.deepEqual(aplicarAjustes(qs, ajustes, new Set(['9N2.1'])).problemas, []);
  ajustes.forEach((a) => assert.ok(a.figura.descricao, `${a.id} precisa de descrição para quem ouve a figura`));
});
