// Regras da 9E2.4: urna e roleta (números saem do texto), dado e moeda ("da figura"), e o que fica sem figura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes, espalhar } from './regras/9E2.4.mjs';
import { aplicarAjustes } from './aplicar.mjs';

let n = 200;
const q = (enunciado, tipo = 'numerica') => ({ id: `9E2.4_q${++n}`, habilidade: '9E2.4', tipo, dificuldade: 'media', contextualizada: true, fonte: { tipo: 'ia' }, uso: 'pratica', ativa: true,
  enunciado, explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', ...(tipo === 'verdadeiro_falso' ? { correta: true } : { resposta: '1', forma: 'decimal', erros_previstos: [] }) });

test('urna: as bolas passam para a figura e o texto diz só as cores', () => {
  const qs = [q('Uma caixa tem 3 bolas vermelhas e 5 azuis. Sorteando uma bola, qual a probabilidade de ser vermelha?'),
    q('Uma urna tem 6 bolas brancas e 14 bolas amarelas, todas iguais no tamanho. Uma bola é sorteada. Qual é a probabilidade de sair branca?')];
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(sem, []);
  assert.equal(ajustes[0].enunciado, 'A caixa da figura tem bolas vermelhas e azuis, todas do mesmo tamanho. Sorteando uma bola, qual a probabilidade de ser vermelha?');
  assert.deepEqual(ajustes[0].figura.dados, { objeto: 'urna', recipiente: 'caixa', bolas: [{ cor: 'vermelha', quantidade: 3 }, { cor: 'azul', quantidade: 5 }] });
  assert.match(ajustes[1].enunciado, /^A urna da figura tem bolas brancas e amarelas, todas do mesmo tamanho\. Uma bola/);
  assert.equal(aplicarAjustes(qs, ajustes, new Set(['9E2.4'])).problemas.length, 0);
});

test('roleta: cores espalhadas, resto em cinza, setores numerados; até 12 partes', () => {
  const { ajustes, sem } = gerarAjustes([q('Uma roleta tem 10 partes iguais, e 3 delas são amarelas. Qual a probabilidade de parar no amarelo?'),
    q('Uma roleta está dividida em <strong>8 setores iguais</strong> numerados de 1 a 8. Qual é a probabilidade de parar num par?'),
    q('Uma roleta tem 20 partes iguais: 3 verdes, 4 vermelhas e o resto brancas. Qual é a probabilidade de parar numa branca?')]);
  assert.equal(ajustes.length, 2);
  assert.equal(sem.length, 1, 'roleta de 20 partes fica com os números no texto');
  assert.equal(ajustes[0].enunciado, 'A roleta da figura tem 10 partes iguais. Qual a probabilidade de parar no amarelo?');
  assert.equal(ajustes[0].figura.dados.setores.filter((c) => c === 'amarela').length, 3);
  assert.equal(ajustes[0].figura.dados.setores.length, 10);
  assert.match(ajustes[1].enunciado, /^A roleta da figura está dividida em 8 setores iguais, numerados de 1 a 8\./);
  assert.equal(ajustes[1].figura.dados.numeros, true);
  assert.deepEqual(espalhar([['azul', 2], ['cinza', 2]]), ['azul', 'cinza', 'azul', 'cinza']);
});

test('dado e moeda: o objeto vira "da figura"; o espaço amostral de um só e "moeda e dado" ficam sem figura', () => {
  const { ajustes, sem } = gerarAjustes([
    q('Ao lançar um dado comum de 6 faces (numeradas de 1 a 6), qual é a probabilidade de obter um número maior que 4?'),
    q('A probabilidade de sair o número 7 em um dado comum de 6 faces é 0.', 'verdadeiro_falso'),
    q('Dois dados comuns são lançados. Quantos resultados tem o espaço amostral?'),
    q('Três moedas são lançadas. Quantos resultados tem o espaço amostral?'),
    q('Quantos resultados tem o espaço amostral do lançamento de duas moedas?'),
    q('Quantos elementos tem o espaço amostral do lançamento de um dado comum de 6 faces?'),
    q('Qual é o espaço amostral do lançamento de uma moeda?'),
    q('Uma moeda e um dado comum são lançados juntos. Quantos resultados tem o espaço amostral?'),
  ]);
  assert.deepEqual(ajustes.map((a) => a.enunciado.split(/[,.?]/)[0]), ['Ao lançar o dado da figura', 'A probabilidade de sair o número 7 no dado da figura é 0',
    'Os dois dados da figura são lançados', 'As três moedas da figura são lançadas', 'Quantos resultados tem o espaço amostral do lançamento das duas moedas da figura']);
  assert.deepEqual(ajustes.map((a) => a.figura.dados), [{ objeto: 'dado' }, { objeto: 'dado' }, { objeto: 'dado', quantidade: 2 }, { objeto: 'moeda', quantidade: 3 }, { objeto: 'moeda', quantidade: 2 }]);
  assert.equal(sem.length, 3);
});

test('sem figura: canetas, bolas numeradas, quantidade "x", mais de 20 bolas e uma cor só', () => {
  const { ajustes, sem } = gerarAjustes([
    q('Uma caixa contém 6 canetas azuis e 4 canetas vermelhas. Retirando uma caneta, qual a probabilidade de ser vermelha?'),
    q('Em uma urna há 12 bolas numeradas de 1 a 12. Qual é a probabilidade de sair um múltiplo de 3?'),
    q('Em uma sacola há 4 bolas brancas, 5 pretas e x bolas verdes. Quantas bolas verdes há?'),
    q('Uma urna tem 10 bolas amarelas e 40 bolas brancas. Qual a probabilidade de sair amarela?'),
    q('Uma urna tem 10 bolas amarelas. Qual a probabilidade de sair amarela?'),
  ]);
  assert.equal(ajustes.length, 0);
  assert.equal(sem.length, 5);
});
