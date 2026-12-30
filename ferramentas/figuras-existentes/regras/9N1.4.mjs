// Regras da 9N1.4: as cotas dos mergulhadores passam para uma tabela (30/12/2026: faltava uma figura para chegar à metade com apoio visual).
import { ajustesManuais, tab } from './util.mjs';

const MANUAIS = {
  '9N1.4_q067': { enunciado: 'A tabela mostra a cota que quatro mergulhadores atingiram em relação ao nível do mar. Qual mergulhador desceu mais fundo (menor cota)?',
    figura: tab('Mergulho', ['Mergulhador', 'Cota (m)'], [['Caio', '−18,4'], ['Davi', '−18,09'], ['Enzo', '−18,45'], ['Fábio', '−18,5']],
      'Tabela de cotas em metros: Caio −18,4; Davi −18,09; Enzo −18,45; Fábio −18,5.') }
};

export const gerarAjustes = (questoes) => ajustesManuais(questoes, '9N1.4', MANUAIS);
