// Regras da 9N2.2: o cardápio do restaurante passa para uma tabela (30/12/2026: faltava uma figura para chegar à metade com apoio visual).
import { ajustesManuais, tab } from './util.mjs';

const MANUAIS = {
  '9N2.2_q006': { enunciado: 'A tabela mostra o almoço executivo de um restaurante. Quantos cardápios completos distintos (1 entrada, 1 prato principal e 1 sobremesa) o cliente pode montar?',
    figura: tab('Almoço executivo', ['Parte do cardápio', 'Tipos'], [['Entrada', 2], ['Prato principal', 4], ['Sobremesa', 3]],
      'Tabela: 2 tipos de entrada, 4 pratos principais e 3 sobremesas.') }
};

export const gerarAjustes = (questoes) => ajustesManuais(questoes, '9N2.2', MANUAIS);
