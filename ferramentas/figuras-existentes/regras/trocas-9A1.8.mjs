// 9A1.8: a tabela de hoje é a própria alternativa certa; a nova pede as diferenças das quatro.
import { trocasManuais, paraPreencher } from './util.mjs';

const TROCAS = {
  '9A1.8_q058': paraPreencher('Quanto y aumenta?', ['Valores de y', 'De x = 0 a 1', 'De x = 1 a 2'], [['0, 1, 8'], ['0, 1, 4'], ['1, 2, 4'], ['1, 3, 5']],
    'Tabela para preencher: para cada lista de valores de y (0, 1, 8; 0, 1, 4; 1, 2, 4; 1, 3, 5), quanto y aumenta de x = 0 a 1 e de x = 1 a 2.'),
};
export const gerarAjustes = (questoes) => trocasManuais(questoes, TROCAS);
