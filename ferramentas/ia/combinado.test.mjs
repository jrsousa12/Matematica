// Testes do pedido combinado (várias habilidades numa só resposta) e da separação por habilidade.
// Rodar: cd ferramentas && node --test ia/combinado.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarCodigos } from './codigos.mjs';
import { PLANO_COMBINADO, habilidadeDoCodigo, montarCombinado, dividirPorHabilidade } from './combinado.mjs';

test('todasComImagem: toda questão do lote leva imagem, e a tabela mantém o tamanho pedido', () => {
  const t = montarCodigos({ habilidade: '9N1.11', quantidade: 32, numero: 5, todasComImagem: true });
  assert.equal(t.length, 32);
  assert.ok(t.every((q) => q.imagem === true));
});

test('sem todasComImagem, a cota antiga (metade ou mais) continua valendo', () => {
  const t = montarCodigos({ habilidade: '9N1.11', quantidade: 32, numero: 5 });
  assert.ok(t.filter((q) => q.imagem).length < 32);
});

test('plano combinado: 68 questões novas, e cada habilidade é única', () => {
  const total = PLANO_COMBINADO.reduce((s, p) => s + p.quantidade, 0);
  assert.equal(total, 68);
  assert.equal(new Set(PLANO_COMBINADO.map((p) => p.habilidade)).size, PLANO_COMBINADO.length);
});

test('habilidadeDoCodigo separa a habilidade do código da questão', () => {
  assert.equal(habilidadeDoCodigo('9N1.11-L5-07'), '9N1.11');
  assert.equal(habilidadeDoCodigo('9A2.2-L5-01'), '9A2.2');
  assert.equal(habilidadeDoCodigo(undefined), undefined);
});

test('montarCombinado: cabeçalho com o total e uma parte por habilidade', () => {
  const texto = montarCombinado([{ habilidade: '9A2.3', quantidade: 1, texto: 'PEDIDO A' }, { habilidade: '9G1.1', quantidade: 2, texto: 'PEDIDO B' }]);
  assert.match(texto, /3 questões novas em 2 habilidades/);
  assert.match(texto, /## Parte 1 de 2: 9A2\.3 \(1 questões\)/);
  assert.match(texto, /## Parte 2 de 2: 9G1\.1 \(2 questões\)/);
  assert.ok(texto.indexOf('PEDIDO A') < texto.indexOf('PEDIDO B'));
});

test('dividirPorHabilidade: separa itens e imagens e guarda o que não tem código', () => {
  const lista = [
    { codigo: '9N1.10-L5-01', enunciado: 'a' },
    { codigo: '9A2.2-L5-01', enunciado: 'b' },
    { codigo: '9N1.10-L5-02', enunciado: 'c' },
    { enunciado: 'sem código' },
  ];
  const arquivos = new Map([['9N1.10-L5-02', { nome: '9N1.10-L5-02.svg', buf: 'x' }], ['9G1.1-L5-01', { nome: '9G1.1-L5-01.svg', buf: 'y' }]]);
  const { porHabilidade, semCodigo } = dividirPorHabilidade(lista, arquivos);
  assert.deepEqual([...porHabilidade.keys()].sort(), ['9A2.2', '9G1.1', '9N1.10']);
  assert.equal(porHabilidade.get('9N1.10').lista.length, 2);
  assert.equal(porHabilidade.get('9A2.2').lista.length, 1);
  assert.equal(porHabilidade.get('9N1.10').arquivos.size, 1);
  assert.equal(porHabilidade.get('9G1.1').lista.length, 0, 'imagem sem questão fica na habilidade, para o receber-lote avisar');
  assert.equal(semCodigo.length, 1);
});
