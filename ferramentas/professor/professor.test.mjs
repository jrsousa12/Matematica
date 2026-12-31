// Testes do conversor do modelo do professor. Rodar: cd ferramentas && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { converterTexto, paraHtml } from './converter.mjs';
import { RAIZ } from '../conteudo/leitor.mjs';
import { processarLote } from '../ia/receber.mjs';
import { lerConteudo } from '../conteudo/leitor.mjs';

const modelo = readFileSync(join(RAIZ, 'materiais', 'modelo-questao-professor.md'), 'utf8');
const base = (corpo) => `Habilidade: 9N1.5\n\n## Questão\n${corpo}`;

test('paraHtml: fração, fração negativa, potência e números que não são fração', () => {
  assert.equal(paraHtml('3/4'), '<span class="frac"><span>3</span><span>4</span></span>');
  assert.match(paraHtml('-3/4 + 1/2'), /^−<span class="frac">.*\+ <span class="frac">/);
  assert.equal(paraHtml('x^2'), 'x<sup>2</sup>');
  assert.equal(paraHtml('12/05/2026'), '12/05/2026');
  assert.equal(paraHtml('km/h'), 'km/h');
});

test('o modelo dos tipos novos converte (lacuna, análise do erro, ordenar, ligar pares, cálculo guiado) e passa nos conferidores', () => {
  const novo = readFileSync(join(RAIZ, 'materiais', 'modelo-questao-professor-tipos-novos.md'), 'utf8');
  const { itens, erros } = converterTexto(novo);
  assert.deepEqual(erros, []);
  assert.deepEqual(itens.map((q) => q.tipo), ['lacuna', 'analise_erro', 'ordenar', 'ligar_pares', 'calculo_guiado']);
  const habilidades = new Set(lerConteudo().matriz.map((h) => h.codigo));
  const r = processarLote(itens.map(({ _linha, habilidade, ...q }) => q), { habilidade: '9N1.11', lote: 't', data: '2026-12-13', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.deepEqual(r.recusadas.map((x) => x.problemas), []);
  assert.equal(r.aceitas[1].correta, 2);
  assert.deepEqual(r.aceitas[2].correta, ['-2', '0', '1/2', '3']);
  assert.deepEqual(r.aceitas[3].correta[0], ['x + 1 = 3', 'x = 2']);
  assert.deepEqual(r.aceitas[4].correta, ['6', '3']);
});

test('tipos novos: erros de digitação apontam a linha', () => {
  const ruim = (corpo) => converterTexto(base(`Dificuldade: fácil\nContexto: não\nEnunciado: x\nAcertou: a\nErrou: b\n${corpo}`)).erros.join(' | ');
  assert.match(ruim('Tipo: ordenar'), /falta "Ordem:"/);
  assert.match(ruim('Tipo: ligar pares\nPar: a | b\nPar: c'), /dois lados/);
  assert.match(ruim('Tipo: análise do erro\nLinha 1: a\nLinha 2: b\nGabarito: linha 2'), /3 a 6 linhas/);
  assert.match(ruim('Tipo: cálculo guiado\nPasso 1: a | 2\nPasso 3: b | 3'), /2 a 4 linhas/);
});

test('o próprio modelo do professor converte (3 questões, uma de cada tipo) e passa nos conferidores', () => {
  const { itens, erros } = converterTexto(modelo);
  assert.deepEqual(erros, []);
  assert.deepEqual(itens.map((q) => q.tipo), ['multipla_escolha', 'numerica', 'verdadeiro_falso']);
  const habilidades = new Set(lerConteudo().matriz.map((h) => h.codigo));
  const r = processarLote(itens.map(({ _linha, habilidade, ...q }) => ({ ...q, habilidade: '9N1.11' })), { habilidade: '9N1.11', lote: 't', data: '2026-12-11', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.deepEqual(r.recusadas.map((x) => x.problemas), []);
  assert.equal(r.aceitas[0].correta, 'C');
  assert.equal(r.aceitas[0].fonte.tipo, 'autoral');
  assert.equal(r.aceitas[1].resposta, '-1/4');
  assert.equal(r.aceitas[1].forma, 'fracao_irredutivel');
  assert.match(r.aceitas[2].explicacao_acerto, /^Correto, é falso!/);
});

test('fonte diferente de autoral vira "publica" com a referência', () => {
  const { itens } = converterTexto(`Habilidade: 9N1.5\nFonte: SAEB 2019, item 12\n\n## Questão\nTipo: verdadeiro ou falso\nDificuldade: fácil\nEnunciado: 2 + 2 = 4.\nGabarito: verdadeiro\nAcertou: Certo.\nErrou: Some.`);
  assert.deepEqual(itens[0].fonte, { tipo: 'publica', referencia: 'SAEB 2019, item 12' });
});

test('questão de olimpíada: "Prova:" pede 5 alternativas, de A a E', () => {
  const corpo = (prova, e) => base(`Tipo: multipla\n${prova}Dificuldade: dificil\nEnunciado: x\nA) 1\nB) 2\nC) 3\nD) 4\n${e}Erro A: a\nErro B: b\nErro C: c\nErro D: d\nAcertou: a\nErrou: b`);
  const { itens, erros } = converterTexto(corpo('Prova: OBMEP\n', 'E) 5 *\n'));
  assert.deepEqual(erros, []);
  assert.equal(itens[0].prova, 'obmep');
  assert.equal(itens[0].correta, 'E');
  assert.equal(itens[0].alternativas.length, 5);
  assert.ok(converterTexto(corpo('Prova: OLITEF\n', '')).erros.some((x) => /necessárias 5 alternativas/.test(x)));
  assert.ok(converterTexto(corpo('', 'E) 5 *\n')).erros.some((x) => /necessárias 4 alternativas/.test(x)));
  assert.ok(converterTexto(corpo('Prova: ENEM\n', 'E) 5 *\n')).erros.some((x) => /OBMEP ou OLITEF/.test(x)));
});

test('erros de digitação saem com o número da linha', () => {
  const r = converterTexto(base('Tipo: multipla\nDificuldade: facil\nEnunciado: x\nA) 1\nB) 2 *\nC) 3\nAcertou: a\nErrou: b'));
  assert.ok(r.erros.some((e) => /linha \d+: são necessárias 4 alternativas/.test(e)));
  const r2 = converterTexto(base('Tipo: coisa\nDificuldade: dificil\nEnunciado: x\nAcertou: a\nErrou: b'));
  assert.ok(r2.erros.some((e) => /linha 4: "Tipo:" precisa ser/.test(e)));
  const r3 = converterTexto(base('Tipo: numerica\nDificuldade: facil\nEnunciado: x\nRespota: 2\nAcertou: a\nErrou: b'));
  assert.ok(r3.erros.some((e) => /linha 7: rótulo "Respota:" não existe/.test(e)), r3.erros.join('|'));
  assert.ok(converterTexto('texto sem questão').erros[0].includes('nenhuma questão'));
  assert.ok(converterTexto('## Questão\nTipo: numerica').erros.some((e) => /falta "Habilidade:"/.test(e)));
});

test('texto em várias linhas continua o campo anterior', () => {
  const { itens } = converterTexto(base('Tipo: numerica\nDificuldade: facil\nEnunciado: Primeira parte\nsegunda parte.\nResposta: 2\nAcertou: Correto! ok\nErrou: b'));
  assert.equal(itens[0].enunciado, 'Primeira parte segunda parte.');
});
