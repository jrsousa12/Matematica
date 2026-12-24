// gerar-pedido-combinado.mjs e dividir-resposta-combinada.mjs: o pedido único (68 questões, 16 partes) e a separação
// da resposta por habilidade, com as imagens. Tudo numa cópia do repositório, com um defeito plantado.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

test('gerar-pedido-combinado: um texto com 68 questões em 16 partes e uma tabela por habilidade', () => {
  const r = cx.rodar(['ferramentas/gerar-pedido-combinado.mjs']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /68 questões em 16 habilidades/);
  const md = cx.ler('materiais/pedidos-gemini/combinado-2026-12-21.md');
  assert.match(md, /Parte 16 de 16/);
  assert.match(md, /UMA lista só/);
  const tabela = cx.lerJson('materiais/pedidos-gemini/combinado/9N1.11.codigos.json');
  assert.equal(tabela.length, 32);
  assert.ok(tabela.every((q) => q.imagem === true), 'toda questão do pedido combinado leva imagem');
});

test('dividir-resposta-combinada: separa por habilidade, copia a imagem e mostra o receber-lote', () => {
  const pasta = 'mat-resposta';
  mkdirSync(join(cx.pasta, pasta));
  cx.escrever(`${pasta}/resposta.json`, JSON.stringify([
    { codigo: '9N1.10-L5-01', enunciado: 'a' },
    { codigo: '9A2.3-L5-01', enunciado: 'b' },
  ]));
  cx.escrever(`${pasta}/9N1.10-L5-01.svg`, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"></svg>');
  const r = cx.rodar(['ferramentas/dividir-resposta-combinada.mjs', pasta]);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /9N1\.10: 1 questões, 1 imagens/);
  assert.match(r.saida, /9A2\.3: 1 questões, 0 imagens/);
  assert.ok(cx.existe('materiais/pedidos-gemini/combinado/resposta/9N1.10/9N1.10-L5-01.svg'));
  assert.ok(cx.existe('materiais/pedidos-gemini/combinado/resposta/9A2.3/resposta.json'));
});

test('defeito plantado: resposta que não é JSON é recusada, sem separar nada', () => {
  cx.escrever('mat-ruim.json', 'isto não é json');
  const r = cx.rodar(['ferramentas/dividir-resposta-combinada.mjs', 'mat-ruim.json']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /FALHA/);
  assert.doesNotMatch(r.saida, /receber-lote\.mjs/, 'não deve mostrar comando de recebimento');
});

test('defeito plantado: arquivo que não existe é recusado', () => {
  const r = cx.rodar(['ferramentas/dividir-resposta-combinada.mjs', 'nao-existe.zip']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /não encontrado/);
});
