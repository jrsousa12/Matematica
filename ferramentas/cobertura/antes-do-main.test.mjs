// Testes do veredito antes do main (antes-do-main.mjs): a regra de decisão e a lista dos testes de ponta a ponta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { veredito, listarE2e } from './antes-do-main.mjs';
import { RAIZ } from './medicao.mjs';

test('tudo passou: pode ir para o main', () => {
  const v = veredito({ etapa: 'e2e', falhas: [], instavel: false });
  assert.equal(v.pode, true);
  assert.match(v.linha, /^PODE ir para o main/);
});

test('falha no verificar: não pode, e diz qual', () => {
  const v = veredito({ etapa: 'verificar', falhas: ['x.js: 400 linhas'], instavel: false });
  assert.equal(v.pode, false);
  assert.match(v.linha, /^NÃO PODE.*x\.js.*verificar/);
});

test('falha num teste que passa na repetição: não pode, marcado como instável', () => {
  const v = veredito({ etapa: 'e2e', falhas: ['e2e-loja.mjs'], instavel: true });
  assert.equal(v.pode, false);
  assert.match(v.linha, /instável/);
});

test('falha que continua em todas as repetições: não pode, sem chamar de instável', () => {
  const v = veredito({ etapa: 'e2e', falhas: ['e2e-loja.mjs'], instavel: false });
  assert.equal(v.pode, false);
  assert.doesNotMatch(v.linha, /instável/);
});

test('lista os testes de ponta a ponta do app e do painel, em ordem', () => {
  const lista = listarE2e(RAIZ);
  assert.ok(lista.length >= 28);
  assert.ok(lista.some((a) => a.endsWith('e2e-colecao.mjs')));
  assert.ok(lista.some((a) => a.endsWith('e2e-painel.mjs')));
  assert.deepEqual(lista, [...lista].sort());
});

test('cobertura abaixo de 100%: não pode, com o total de linhas e onde ver a lista', () => {
  const v = veredito({ etapa: 'cobertura', falhas: ['a.js', 'b.js'], instavel: false, semTeste: 12 });
  assert.equal(v.pode, false);
  assert.match(v.linha, /12 linha\(s\).*2 arquivo\(s\).*100%.*lacunas\.md/);
});

test('cobertura em 100% e testes passando: pode, e diz que conferiu os 100%', () => {
  const v = veredito({ etapa: 'cobertura', falhas: [], instavel: false, semTeste: 0 });
  assert.equal(v.pode, true);
  assert.match(v.linha, /100% do código/);
});
