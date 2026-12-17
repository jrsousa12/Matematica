import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linhasDeCodigo, linhasExecutadas, resumo, faixasDe } from './linhas.mjs';

const fonte = [
  '// comentário',          // 1
  'function a() {',          // 2
  '  return 1;',             // 3
  '}',                       // 4
  '',                        // 5
  '/* bloco',                // 6
  '   ainda bloco */',       // 7
  'function b() {',          // 8
  '  return 2;',             // 9
  '}',                       // 10
  'a();',                    // 11
].join('\n');

test('linhas de código ignoram vazias e comentários', () => {
  assert.deepEqual([...linhasDeCodigo(fonte)], [2, 3, 4, 8, 9, 10, 11]);
});

test('faixa de dentro com contagem 0 marca a função que não rodou', () => {
  const ini = fonte.indexOf('function b');
  const fim = fonte.indexOf('a();');
  const funcoes = [
    { ranges: [{ startOffset: 0, endOffset: fonte.length, count: 1 }] },
    { ranges: [{ startOffset: ini, endOffset: fim - 1, count: 0 }] },
  ];
  const rodou = linhasExecutadas(fonte, funcoes);
  const r = resumo(linhasDeCodigo(fonte), rodou);
  assert.equal(r.linhas, 7);
  assert.equal(r.cobertas, 4);
  assert.equal(r.faltam, '8-10');
});

test('sem nenhuma faixa, nada rodou', () => {
  const r = resumo(linhasDeCodigo(fonte), linhasExecutadas(fonte, []));
  assert.equal(r.cobertas, 0);
  assert.equal(r.pct, 0);
});

test('faixasDe agrupa números seguidos', () => {
  assert.equal(faixasDe([1, 2, 3, 7, 9, 10]), '1-3 7 9-10');
  assert.equal(faixasDe([]), '');
});

test('comentário de bloco fechado na mesma linha, com código depois, conta como código', () => {
  assert.deepEqual([...linhasDeCodigo('/* só comentário */\n/* nota */ const a = 1;\n')], [2]);
});
