// Regras da 9M2.4: as medidas da piscina passam para o desenho do sólido (30/12/2026: faltava uma figura para chegar à metade com apoio visual).
import { ajustesManuais } from './util.mjs';

const MANUAIS = {
  '9M2.4_q006': { enunciado: 'A figura mostra as medidas da água que está dentro de uma piscina retangular. Quantos litros de água há na piscina?',
    figura: { molde: 'solido', dados: { tipo: 'paralelepipedo', rotulos: { comprimento: '8 m', largura: '4 m', altura: '1,5 m' } },
      descricao: 'Paralelepípedo de água com 8 m de comprimento, 4 m de largura e 1,5 m de altura.' } }
};

export const gerarAjustes = (questoes) => ajustesManuais(questoes, '9M2.4', MANUAIS);
