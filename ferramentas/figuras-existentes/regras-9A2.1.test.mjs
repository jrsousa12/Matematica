// Regras da 9A2.1: uma questão de cada família vira tabela de duas colunas (com a linha do "?" nas perguntas).
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarAjustes } from './regras/9A2.1.mjs';
import { aplicarAjustes } from './aplicar.mjs';

let n = 100;
const q = (enunciado, tipo = 'numerica') => ({ id: `9A2.1_q${++n}`, habilidade: '9A2.1', tipo, dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'ia' }, uso: 'pratica', ativa: true,
  enunciado, explicacao_acerto: 'Correto!', explicacao_erro: 'Veja a conta.', ...(tipo === 'verdadeiro_falso' ? { correta: true } : { resposta: '1', forma: 'decimal', erros_previstos: [] }) });

const CASOS = [
  ['Numa sorveteria, 6 picolés custam R$ 15,00. Quanto custam 9 picolés?', ['Picolés', 'Preço'], [['6', 'R$ 15,00'], ['9', '?']]],
  ['5 cadernos iguais custam R$ 40,00. Quanto custam 8 desses cadernos?', ['Cadernos', 'Preço'], [['5', 'R$ 40,00'], ['8', '?']]],
  ['Com 8 litros de gasolina, um carro percorre 98 km. Quantos km ele percorre com 10 litros?', ['Gasolina (L)', 'Distância (km)'], [['8', '98'], ['10', '?']]],
  ['Para fazer 4 bolos iguais, uma confeiteira usa 8 ovos. Quantos ovos ela usa para fazer 6 bolos?', ['Bolos', 'Ovos'], [['4', '8'], ['6', '?']]],
  ['Uma máquina produz <strong>150 peças em 3 horas</strong>. Quantas peças ela produz em <strong>5 horas</strong>?', ['Tempo (h)', 'Peças'], [['3', '150'], ['5', '?']]],
  ['Uma torneira enche 3 baldes em 12 minutos. Em quantos minutos ela enche 5 baldes iguais?', ['Baldes', 'Tempo (min)'], [['3', '12'], ['5', '?']]],
  ['4 pedreiros constroem um muro em 6 dias. Em quantos dias 8 pedreiros constroem o mesmo muro?', ['Pedreiros', 'Dias'], [['4', '6'], ['8', '?']]],
  ['9 pintores pintam uma escola em 10 dias. Quantos pintores são necessários para pintar a escola em 3 dias?', ['Pintores', 'Dias'], [['9', '10'], ['?', '3']]],
  ['4 máquinas iguais fazem um serviço em 3 horas. Em quantas horas 2 máquinas fazem o serviço?', ['Máquinas', 'Tempo (h)'], [['4', '3'], ['2', '?']]],
  ['Um carro a 80 km/h faz um percurso em 3 horas. Quanto tempo levaria a 60 km/h?', ['Velocidade (km/h)', 'Tempo (h)'], [['80', '3'], ['60', '?']]],
  ['Um ônibus a 60 km/h faz uma viagem em 8 horas. Qual a velocidade para fazer a viagem em 6 horas?', ['Velocidade (km/h)', 'Tempo (h)'], [['60', '8'], ['?', '6']]],
  ['Para um almoço de 4 pessoas, usam-se 0,8 kg de arroz. Quantos quilos são necessários para 6 pessoas?', ['Pessoas', 'Arroz (kg)'], [['4', '0,8'], ['6', '?']]],
  ['Para fazer sushi para 30 pessoas, usam-se 6 kg de arroz. Quantos kg para 35 pessoas?', ['Pessoas', 'Arroz (kg)'], [['30', '6'], ['35', '?']]],
];

test('cada família vira tabela com o valor pedido e o "?" na coluna certa', () => {
  const qs = CASOS.map(([e]) => q(e));
  const { ajustes, sem } = gerarAjustes(qs);
  assert.deepEqual(sem, []);
  ajustes.forEach((a, i) => {
    assert.deepEqual(a.figura.dados.cabecalho, CASOS[i][1], CASOS[i][0]);
    assert.deepEqual(a.figura.dados.linhas, CASOS[i][2], CASOS[i][0]);
    assert.match(a.enunciado, /^A tabela relaciona /);
  });
  assert.match(ajustes[4].enunciado, /<strong>5 horas<\/strong>/, 'o resto do enunciado fica como estava');
  assert.match(ajustes[9].enunciado, /^A tabela relaciona a velocidade ao tempo de um percurso\./);
  assert.match(ajustes[10].enunciado, /de uma viagem\./);
  assert.equal(aplicarAjustes(qs, ajustes, new Set(['9A2.1'])).problemas.length, 0);
});

test('verdadeiro ou falso: só a linha dada, e o "Então" da conclusão vira "Com esses valores"', () => {
  const { ajustes } = gerarAjustes([q('Uma torneira enche 2 baldes iguais em 4 minutos. Então ela enche 3 baldes em 6 minutos.', 'verdadeiro_falso'),
    q('8 pintores pintam uma escola em 12 dias. Então, para pintar em 4 dias, são necessários 24 pintores.', 'verdadeiro_falso')]);
  assert.deepEqual(ajustes[0].figura.dados.linhas, [['2', '4']]);
  assert.match(ajustes[0].enunciado, /Com esses valores, ela enche 3 baldes em 6 minutos\.$/);
  assert.match(ajustes[1].enunciado, /Com esses valores, para pintar em 4 dias/);
});

test('sem regra: pergunta sem número, uma frase só, texto fora das famílias, tipo novo e questão que já tem figura', () => {
  const { ajustes, sem } = gerarAjustes([
    q('6 picolés custam R$ 15,00. Quanto custa um picolé?'), q('6 picolés custam R$ 15,00.'), q('Grandezas diretamente proporcionais crescem juntas. Verdade?'),
    q('6 picolés custam R$ 15,00. Quanto custam 9?', 'lacuna'), { ...q('6 picolés custam R$ 15,00. Quanto custam 9 picolés?'), figura: { molde: 'tabela', dados: {} } }, { ...q('6 picolés custam R$ 15,00. Quanto custam 9 picolés?'), id: 'b06_q01' },
  ]);
  assert.equal(ajustes.length, 0);
  assert.equal(sem.length, 3);
});
