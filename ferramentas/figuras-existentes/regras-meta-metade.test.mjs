// Regras escritas à mão que completaram a metade com apoio visual na 9N1.4, 9N2.2 e 9M2.4 (uma questão cada).
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes as racionais } from './regras/9N1.4.mjs';
import { gerarAjustes as contagem } from './regras/9N2.2.mjs';
import { gerarAjustes as volume } from './regras/9M2.4.mjs';
import { aplicarAjustes } from './aplicar.mjs';

for (const [hab, id, gerar] of [['9N1.4', '9N1.4_q067', racionais], ['9N2.2', '9N2.2_q006', contagem], ['9M2.4', '9M2.4_q006', volume]]) {
  test(`${hab}: só a ${id} ganha figura, e o conferidor aceita`, () => {
    const questao = (codigo) => ({ id: codigo, habilidade: hab, tipo: 'multipla_escolha', dificuldade: 'media', contextualizada: true, fonte: { tipo: 'ia' }, uso: 'pratica', ativa: true,
      enunciado: 'Enunciado com os dados.', alternativas: ['1', '2', '3', '4'], correta: 'A', explicacao_alternativas: { B: 'x', C: 'x', D: 'x' }, explicacao_acerto: 'x', explicacao_erro: 'x' });
    const qs = [questao(id), questao(`${hab}_q999`)];
    const { ajustes, sem } = gerar(qs);
    assert.deepEqual([ajustes.map((a) => a.id), sem], [[id], [`${hab}_q999`]]);
    const r = aplicarAjustes(qs, ajustes, new Set([hab]));
    assert.deepEqual([r.problemas, r.novas.length], [[], 1]);
  });
}
