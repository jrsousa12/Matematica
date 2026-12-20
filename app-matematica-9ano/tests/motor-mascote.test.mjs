import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { prepararSvg, NOME_POSE, SEGUNDOS_BALAO } from '../js/motor/mascote.js';
import { POSES } from '../js/motor/falas.js';

const pasta = new URL('../icons/mascotes/', import.meta.url);
const ler = (pose) => readFileSync(new URL(NOME_POSE(pose), pasta), 'utf8');

test('as 7 poses oficiais e o par (P6d) estão no app, sem texto, script, filtro nem imagem de fora', () => {
  for (const pose of [...POSES, 'par']) {
    const svg = ler(pose);
    assert.match(svg, /^<svg /, pose);
    assert.doesNotMatch(svg, /<(script|text|filter|image|foreignObject|style)|href="http|@import/, pose);
  }
  assert.deepEqual(readdirSync(pasta).filter((f) => f.endsWith('.svg')).sort(), [...POSES, 'par'].map(NOME_POSE).sort());
});

test('prepararSvg dá ids próprios e liga as referências ao mesmo prefixo', () => {
  const svg = ler('feliz');
  const a = prepararSvg(svg, 'm1');
  const b = prepararSvg(svg, 'm2');
  const ids = (t) => [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids(a).length > 10 && ids(a).every((i) => i.startsWith('m1-')));
  assert.equal(ids(a).filter((i) => ids(b).includes(i)).length, 0, 'duas cópias não dividem id');
  const refs = [...a.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(refs.length > 0 && refs.every((r) => ids(a).includes(r)), 'toda referência aponta para um id da própria cópia');
  assert.doesNotMatch(a, /url\(#(?!m1-)/);
});

test('prepararSvg esconde o desenho do leitor de tela e tira a linha xml', () => {
  const a = prepararSvg('<?xml version="1.0"?><svg viewBox="0 0 1 1"><g id="x"/></svg>', 'u');
  assert.match(a, /^<svg aria-hidden="true" focusable="false" viewBox/);
  assert.doesNotMatch(a, /xml/);
  assert.match(prepararSvg('<svg><use href="#x"/><g id="x"/></svg>', 'u'), /href="#u-x"/);
});

test('o balão fica 5 segundos', () => assert.equal(SEGUNDOS_BALAO, 5));
