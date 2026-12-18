// Ficha para imprimir (F10.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherQuestoesFolha, htmlQuestaoImpressa, linhasGabarito } from '../js/motor/folha-impressa.js';

const q = (id, dificuldade, extra = {}) => ({ id, habilidade: 'A', dificuldade, tipo: 'multipla_escolha', enunciado: `E${id}`, alternativas: ['1', '2', '3', '4'], correta: 'C', ...extra });

test('escolhe 1 fácil, 2 médias e 1 difícil, sem figura e sem diagnóstica, sempre as mesmas', () => {
  const lista = [q('a5', 'dificil'), q('a1', 'facil'), q('a2', 'media'), q('a3', 'media'), q('a4', 'media'), q('f', 'facil', { figura: {} }),
    q('d', 'facil', { uso: 'diagnostica' }), q('x', 'facil', { habilidade: 'B' })];
  const r = escolherQuestoesFolha(lista, 'A');
  assert.deepEqual(r.map((x) => x.id), ['a1', 'a2', 'a3', 'a5']);
  assert.deepEqual(escolherQuestoesFolha([...lista].reverse(), 'A').map((x) => x.id), ['a1', 'a2', 'a3', 'a5']);
});

test('completa com as outras quando falta dificuldade', () => {
  const r = escolherQuestoesFolha([q('a1', 'media'), q('a2', 'media'), q('a3', 'media'), q('a4', 'media'), q('a5', 'media')], 'A');
  assert.equal(r.length, 4);
});

test('gabarito e formatos de questão', () => {
  const vf = q('v', 'facil', { tipo: 'verdadeiro_falso', correta: false });
  const num = q('n', 'media', { tipo: 'numerica', resposta: '3/4' });
  assert.deepEqual(linhasGabarito([q('a', 'facil'), num, vf]), ['1) C', '2) 3/4', '3) Falso']);
  assert.match(htmlQuestaoImpressa(q('a', 'facil'), 1), /<ol class="folha__alternativas"/);
  assert.match(htmlQuestaoImpressa(vf, 1), /Verdadeiro/);
  assert.match(htmlQuestaoImpressa(num, 1), /Resposta: ____/);
});

test('folha impressa dos tipos novos: linhas, itens, pares e passos com espaço para responder', () => {
  const html = (q) => htmlQuestaoImpressa({ id: 'x', enunciado: 'E', ...q }, 1);
  assert.match(html({ tipo: 'analise_erro', linhas: ['2x = 6', 'x = 4'] }), /<li>2x = 6<\/li><li>x = 4<\/li>/);
  assert.match(html({ tipo: 'ordenar', itens: ['b', 'a'], correta: ['a', 'b'] }), /<li>b<\/li><li>a<\/li>/);
  assert.match(html({ tipo: 'ordenar', correta: ['a', 'b'] }), /<li>a<\/li><li>b<\/li>/);
  assert.match(html({ tipo: 'ligar_pares', correta: [['2x', '4'], ['3x', '6']] }), /2x &nbsp;\|&nbsp; 3x/);
  assert.match(html({ tipo: 'calculo_guiado', passos: ['Some', 'Divida'], correta: [1, 2] }), /<li>Some ____________<\/li>/);
});

test('questão com imagem entra na folha (decisão C da Fase 6) e leva a imagem com a descrição', () => {
  const im = q('i1', 'facil', { habilidade: 'A', imagem: { arquivo: 'i1.svg', descricao: 'Um "triângulo" com lados 3, 4 e 5.', fonte: 'gemini' } });
  assert.deepEqual(escolherQuestoesFolha([im, q('a2', 'media')], 'A').map((x) => x.id), ['i1', 'a2']);
  const html = htmlQuestaoImpressa(im, 1);
  assert.match(html, /<img class="folha__imagem" src="imagens\/2027\/A\/i1\.svg" alt="Um &quot;triângulo&quot; com lados 3, 4 e 5\.">/);
  assert.doesNotMatch(htmlQuestaoImpressa(q('a', 'facil'), 1), /<img/);
});
