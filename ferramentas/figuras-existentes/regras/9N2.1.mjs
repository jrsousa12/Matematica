// Regras da 9N2.1 (operações, potências, raízes e notação científica): só 4 das 20 questões próprias da habilidade têm dado
// que a figura pode mostrar (preços, quantidades, o terreno). As demais são conta pura (ex.: "Calcule 2⁵ − 10") e ficam
// como estão: figura ali só repetiria a conta. Só as "9N2.1_qNNN"; as "b*" vêm da migração (AJUSTES de migracao.mjs).
import { candidatas } from './util.mjs';

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });

const MANUAIS = {
  '9N2.1_q053': { enunciado: 'A figura mostra um terreno quadrado de área igual a 81 m<sup>2</sup>. Quanto mede cada lado desse terreno?',
    figura: { molde: 'retangulo', dados: { base: 9, altura: 9, rotuloBase: '?', rotuloAltura: '?' }, descricao: 'Quadrado que representa o terreno, com o lado desconhecido marcado com "?" nos dois lados.' } },
  '9N2.1_q055': { enunciado: 'A tabela mostra o preço de um caderno e de um estojo. Quanto custam os dois itens juntos? Escreva a resposta na forma decimal.',
    figura: tab('Preços', ['Item', 'Preço'], [['Caderno', 'R$ 14,50'], ['Estojo', 'R$ 9,80']], 'Tabela de preços: caderno, R$ 14,50; estojo, R$ 9,80.') },
  '9N2.1_q062': { enunciado: 'A tabela mostra a água de um reservatório e a parte dela usada para lavar o pátio. Quantos litros restaram no reservatório? Escreva a resposta na forma decimal.',
    figura: tab('Reservatório', ['Água no reservatório', 'Usada no pátio'], [['120 litros', '35%']], 'Tabela do reservatório: 120 litros de água, dos quais 35% foram usados no pátio.') },
  '9N2.1_q066': { enunciado: 'A tabela mostra o número de bactérias de duas amostras de um experimento. Qual é o total de bactérias nas duas amostras juntas?',
    figura: tab('Experimento', ['Amostra', 'Bactérias'], [['A', '2 × 10⁵'], ['B', '3 × 10⁴']], 'Tabela do experimento: amostra A, 2 × 10 elevado a 5 bactérias; amostra B, 3 × 10 elevado a 4 bactérias.') },
};

// Devolve a lista de ajustes { id, enunciado, figura } e as questões que ficaram sem regra (para o relatório).
export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9N2.1')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
