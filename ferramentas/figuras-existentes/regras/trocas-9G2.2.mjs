// 9G2.2 (desigualdade triangular): saem o trio certo e o valor marcado; entram o lado x sem medida, ripas em escala e tabelas para preencher.
import { trocasManuais, paraPreencher, triangulo, ripas } from './util.mjs';

const desenho = 'O desenho não está em escala.';
const TROCAS = {
  '9G2.2_q051': paraPreencher('Teste das ripas', ['Trio', 'Maior', 'Soma das outras'], [['3, 4 e 5', '5'], ['1, 2 e 5', '5'], ['2, 2 e 5', '5'], ['1, 3 e 4', '4']], 'Tabela para preencher: a soma das duas menores ripas de cada trio.'),
  '9G2.2_q057': paraPreencher('Teste dos trios', ['Trio', 'Maior', 'Soma dos outros'], [['5, 5 e 5'], ['6, 8 e 10'], ['2, 4 e 7'], ['4, 5 e 6']], 'Tabela para preencher: o maior lado de cada trio e a soma dos outros dois.'),
  '9G2.2_q060': ripas([[10, '10'], [7, '7'], [7, '7']], 'Três ripas em escala na malha: 10, 7 e 7 quadradinhos.'),
  '9G2.2_q062': triangulo([5, 4, 2], ['5', 'x', '2'], `Triângulo de lados 2, 5 e x. ${desenho}`),
  '9G2.2_q063': ripas([[10, '10'], [4, '4'], [4, '4']], 'Três ripas em escala na malha: 10, 4 e 4 quadradinhos.'),
  '9G2.2_q068': triangulo([5, 5, 6], ['5', '5', 'x'], `Triângulo de lados 5, 5 e x. ${desenho}`),
  '9G2.2_q071': triangulo([9, 5, 7], ['9', '5', 'x'], `Triângulo de lados 9 cm, 5 cm e x. ${desenho}`),
  '9G2.2_q072': { molde: 'reta_numerica', dados: { inicio: 1, fim: 13, passo: 1 }, descricao: 'Reta numérica de 1 a 13, de 1 em 1, sem nenhum ponto marcado.' },
  '9G2.2_q073': triangulo([10, 9, 6], ['10', 'x', '6'], `Triângulo de lados 6, 10 e x. ${desenho}`),
  '9G2.2_q074': paraPreencher('Possibilidades', ['Lados (cm)', 'Forma triângulo?', 'Perímetro'], [['3, 3 e 7'], ['3, 7 e 7']], 'Tabela para preencher: os trios 3, 3 e 7 e 3, 7 e 7; faltam dizer se formam triângulo e o perímetro.'),
  '9G2.2_q076': triangulo([10, 6, 7], ['10', '6', 'x'], `Triângulo de lados 6 cm, 10 cm e x. ${desenho}`),
  '9G2.2_q077': triangulo([8, 6, 5], ['8', 'x', '5'], `Triângulo de lados 5, 8 e x. ${desenho}`),
  '9G2.2_q078': ripas([[6, '6'], [2, '2']], 'Duas ripas em escala na malha: 6 e 2 quadradinhos.'),
  '9G2.2_q079': ripas([[12, '12 cm']], 'Um arame de 12 cm, em escala na malha: 12 quadradinhos.'),
  '9G2.2_q080': paraPreencher('Três exemplos', ['Lados', 'Perímetro', 'Forma triângulo?'], [['5, 4 e 3', '12'], ['6, 4 e 2', '12'], ['7, 3 e 2', '12']], 'Tabela para preencher: três trios de perímetro 12 (5, 4 e 3; 6, 4 e 2; 7, 3 e 2); falta dizer quais formam triângulo.'),
  '9G2.2_q081': triangulo([14, 12, 7], ['2x', '12', 'x'], `Triângulo de lados x, 2x e 12. ${desenho}`),
  '9G2.2_q083': ripas([[7, '7']], 'Uma tira de 7 quadradinhos, em escala na malha: o perímetro.'),
  '9G2.2_q084': ripas([[9, '9'], [6, '6'], [4, '4'], [2, '2']], 'Quatro segmentos em escala na malha: 9, 6, 4 e 2 quadradinhos.'),
  '9G2.2_q085': triangulo([12, 5, 10], ['12', '5', 'c'], `Triângulo de lados a = 5, b = 12 e c. ${desenho}`),
};
export const gerarAjustes = (questoes) => trocasManuais(questoes, TROCAS);
