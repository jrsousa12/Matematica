// 9A1.7 (equação do 2º grau): saem as retas e os gráficos com as raízes marcadas; entram a equação desenhada e tabelas para preencher.
import { trocasManuais, paraPreencher, tab, quadrado, balanca } from './util.mjs';

const coef = (a, b, c, extra = []) => paraPreencher('Coeficientes', ['a', 'b', 'c', ...extra], [[a, b, c]],
  `Tabela dos coeficientes: a = ${a}, b = ${b}, c = ${c}${extra.length ? `; ${extra.join(' e ')} para calcular` : ''}.`);

const TROCAS = {
  '9A1.7_q051': quadrado(25, 'x', 'Quadrado de área 25 e lado x.'),
  '9A1.7_q053': tab('Termos da equação', ['Termo', 'Como produto'], [['x²', 'x · x'], ['5x', '5 · x']], 'Tabela dos termos: x² é x vezes x; 5x é 5 vezes x.'),
  '9A1.7_q055': tab('Fórmula de Bhaskara', ['Parte', 'Fórmula'], [['Δ', 'b² − 4ac'], ['x', '(−b ± √Δ) ÷ 2a']], 'Tabela com as fórmulas: delta é b² menos 4ac; x é menos b, mais ou menos a raiz de delta, dividido por 2a.'),
  '9A1.7_q057': paraPreencher('Produto igual a zero', ['Fator', 'Valor de x que zera'], [['x − 2'], ['x − 7']], 'Tabela para preencher: o valor de x que zera cada fator, x − 2 e x − 7.'),
  '9A1.7_q059': balanca(['x²', 'x²'], [18], 'Balança em equilíbrio: dois pesos x² de um lado e 18 do outro.'),
  '9A1.7_q063': quadrado(100, 'x', 'Quadrado de área 100 e lado x.'),
  '9A1.7_q066': paraPreencher('Soma e produto das raízes', ['Relação', 'Fórmula', 'Valor'], [['Soma', '−b ÷ a'], ['Produto', 'c ÷ a']], 'Tabela para preencher: a soma das raízes é −b ÷ a e o produto é c ÷ a.'),
  '9A1.7_q067': coef('1', '−3', '−10', ['Δ']),
  '9A1.7_q070': tab('Termos da equação', ['Termo', 'Como produto'], [['2x²', '2 · x · x'], ['6x', '2 · 3 · x']], 'Tabela dos termos: 2x² é 2 vezes x vezes x; 6x é 2 vezes 3 vezes x.'),
  '9A1.7_q071': coef('1', '2', '−8', ['Δ']),
  '9A1.7_q074': coef('3', '0', '−12'),
  '9A1.7_q076': coef('2', '−5', '2', ['Δ', '2a']),
  '9A1.7_q077': paraPreencher('Raízes', ['1ª raiz', '2ª raiz', 'Soma', 'Produto'], [['−3', '5']], 'Tabela para preencher: raízes −3 e 5; faltam a soma e o produto.'),
  '9A1.7_q078': quadrado(16, 'x − 1', 'Quadrado de área 16 e lado x − 1.'),
  '9A1.7_q079': paraPreencher('Para organizar', ['Raiz', 'Valor', 'Valor ao quadrado'], [['1ª raiz'], ['2ª raiz']], 'Tabela para preencher: o valor de cada raiz e o quadrado dele.'),
};
export const gerarAjustes = (questoes) => trocasManuais(questoes, TROCAS);
