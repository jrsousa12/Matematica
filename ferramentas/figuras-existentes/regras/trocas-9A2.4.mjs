// 9A2.4 (problemas do 2º grau): saem as resoluções prontas e os polígonos já com o número de lados pedido.
import { trocasManuais, paraPreencher, tab, quadrado, balanca } from './util.mjs';

const TROCAS = {
  '9A2.4_q055': balanca(['x²', 'x²'], [50], 'Balança em equilíbrio: dois pesos x² de um lado e 50 do outro.'),
  '9A2.4_q059': { molde: 'retangulo', dados: { base: 6, altura: 5, rotuloBase: 'n + 1', rotuloAltura: 'n' }, descricao: 'Retângulo de lados n e n + 1; o desenho não está em escala.' },
  '9A2.4_q065': balanca(['x²', 'x²', 'x²'], [27], 'Balança em equilíbrio: três pesos x² de um lado e 27 do outro.'),
  '9A2.4_q068': quadrado(225, '?', 'Quadrado de área 225 cm² e lado desconhecido.', 'cm'),
  '9A2.4_q075': tab('Quadrados', ['Número', 'Quadrado'], [['1', '1'], ['2', '4'], ['3', '9'], ['4', '16'], ['5', '25']], 'Tabela dos quadrados: 1, 4, 9, 16 e 25, dos números de 1 a 5.'),
  '9A2.4_q077': tab('Lados e diagonais', ['Lados (n)', 'n − 3', 'n(n − 3) ÷ 2'], [['3', '0', '0'], ['?', '?', '5']], 'Tabela: com 3 lados, 0 diagonais; falta o número de lados do polígono com 5 diagonais.'),
  '9A2.4_q078': tab('Do texto para a conta', ['No texto', 'Na conta'], [['Idade de Ana', 'x'], ['Idade ao quadrado', '?'], ['Quíntuplo da idade', '?'], ['Diferença', '14']], 'Tabela para preencher: a idade é x; faltam a idade ao quadrado e o quíntuplo; a diferença é 14.'),
  '9A2.4_q082': tab('Lados e diagonais', ['Lados', 'Diagonais'], [['4', '2'], ['6', '9'], ['?', '20']], 'Tabela: 4 lados, 2 diagonais; 6 lados, 9 diagonais; falta o número de lados com 20 diagonais.'),
};
export const gerarAjustes = (questoes) => trocasManuais(questoes, TROCAS);
