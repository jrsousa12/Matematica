// Comando passos-em-existente.mjs (F10.2) numa cópia do repositório: ficha, aprovação, recusa e publicação.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

const caixa = novaCaixa();
after(() => caixa.fechar());
const CMD = 'ferramentas/passos-em-existente.mjs', RASCUNHO = 'conteudo-2027/rascunho/passos-t.json';
const BANCO = 'conteudo-2027/questoes/9N1.5.json';
const bons = [{ texto: 'Some.', conta: '485 + 267 = 752' }, { texto: 'Deu 752 quilômetros.' }];
const vf = [{ texto: 'Negativo vezes negativo.', conta: '(−2) × (−3) = 6' }, { texto: 'Dá positivo.' }];
const lote = { '9N1.5_q051': bons, '9N1.5_q055': [{ texto: 'Multiplique.', conta: '29 × 4 = 116' }, { texto: 'Pronto.' }], '9N1.5_q064': vf };

test('sem arquivo, mostra o uso', () => {
  const r = caixa.rodar([CMD]);
  assert.equal(r.status, 1);
  assert.match(r.saida, /Uso:/);
});

test('confere e grava a ficha, sem mexer no banco', () => {
  const antes = caixa.ler(BANCO);
  caixa.escrever(RASCUNHO, lote);
  const r = caixa.rodar([CMD, RASCUNHO]);
  assert.equal(r.status, 0, r.saida);
  const ficha = caixa.ler('materiais/lotes/passos-t.md');
  assert.match(ficha, /## 9N1\.5_q051[\s\S]*\*Figura:\*[\s\S]*\*\*Resposta:\*\* B\) 752[\s\S]*Passo 1: Some\. \*\*485 \+ 267 = 752\*\*/);
  assert.match(ficha, /\*\*Resposta:\*\* 116/);
  assert.match(ficha, /\*\*Resposta:\*\* true/);
  assert.equal(caixa.ler(BANCO), antes);
});

test('defeito plantado: FALHA e nada é gravado, nem com --aprovar', () => {
  const antes = caixa.ler(BANCO);
  caixa.escrever(RASCUNHO, { '9N1.5_q051': [{ texto: 'Some.', conta: '485 + 267 = 742' }, bons[1]], '9N1.5_q999': bons, '9N1.5_q055': 'oi' });
  const r = caixa.rodar([CMD, RASCUNHO, '--aprovar']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /q051: .*não fecha/);
  assert.match(r.saida, /q999: a questão não existe/);
  assert.match(r.saida, /q055: .*2 a 6 passos/);
  assert.equal(caixa.ler(BANCO), antes);
});

test('o nome do rascunho começa com "passos-", para os comandos de lote não o lerem como questões', () => {
  caixa.escrever('conteudo-2027/rascunho/outro.json', { '9N1.5_q051': bons });
  const r = caixa.rodar([CMD, 'conteudo-2027/rascunho/outro.json', '--aprovar']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /começar com "passos-"/);
  caixa.apagar('conteudo-2027/rascunho/outro.json');
  const v = caixa.rodar(['ferramentas/gerar-variacoes.mjs', '--listar']);
  assert.equal(v.status, 0, v.saida);
});

test('aprovar grava só os escolhidos; publicado, chega ao app', () => {
  const antes = caixa.lerJson(BANCO);
  caixa.escrever(RASCUNHO, lote);
  const r = caixa.rodar([CMD, RASCUNHO, '--aprovar', '--menos', '9N1.5_q055']);
  assert.equal(r.status, 0, r.saida);
  const depois = caixa.lerJson(BANCO);
  assert.deepEqual(depois.find((q) => q.id === '9N1.5_q051').resolucao, bons);
  assert.deepEqual(depois.map(({ resolucao, ...q }) => q), antes.map(({ resolucao, ...q }) => q));
  assert.equal(depois.find((q) => q.id === '9N1.5_q055').resolucao, antes.find((q) => q.id === '9N1.5_q055').resolucao);
  assert.equal(caixa.rodar(['ferramentas/publicar-conteudo.mjs']).status, 0);
  assert.match(caixa.ler('app-matematica-9ano/js/data/2027/bimestre-1.json'), /Deu 752 quilômetros\./);
});
