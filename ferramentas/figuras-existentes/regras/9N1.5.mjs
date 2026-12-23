// Regras da 9N1.5 (operações com números reais): a habilidade é quase toda conta pura, então só 5 das questões próprias têm
// dado que a figura pode mostrar. As demais ficam como estão: figura ali só repetiria a conta. As "b*" não têm contexto.
import { candidatas } from './util.mjs';

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });

const MANUAIS = {
  '9N1.5_q052': { enunciado: 'A tabela mostra as maçãs que um feirante vendeu em um dia. Quantas maçãs ele vendeu ao todo?',
    figura: tab('Maçãs vendidas', ['Período', 'Maçãs'], [['Manhã', '46'], ['Tarde', '38']], 'Tabela de maçãs vendidas: 46 pela manhã e 38 à tarde.') },
  '9N1.5_q053': { enunciado: 'A figura mostra o ponto A na reta numérica. Qual é o resultado de somar 6 ao número representado por A?',
    figura: { molde: 'reta_numerica', dados: { inicio: -12, fim: -2, passo: 1, pontos: [{ valor: -11, rotulo: 'A' }] }, descricao: 'Reta numérica de −12 a −2, de 1 em 1, com o ponto A marcado em −11.' } },
  '9N1.5_q059': { enunciado: 'A tabela mostra o preço de um pacote de arroz e de um pacote de feijão. Quanto custam os dois juntos?',
    figura: tab('Preços', ['Produto', 'Preço'], [['Arroz', 'R$ 18,40'], ['Feijão', 'R$ 7,85']], 'Tabela de preços: arroz, R$ 18,40; feijão, R$ 7,85.') },
  '9N1.5_q063': { enunciado: 'A figura mostra uma fita de 4,5 metros dividida em pedaços de mesmo tamanho. Quantos metros tem cada pedaço? Escreva a resposta na forma decimal.',
    figura: { molde: 'fracao_barra', dados: { partes: 3, pintadas: 1 }, descricao: 'Fita representada por uma barra dividida em 3 pedaços iguais, com 1 pedaço pintado.' } },
  '9N1.5_q067': { enunciado: 'A tabela mostra a água de um tanque ao longo de um dia. À tarde, colocaram o dobro da quantidade retirada de manhã. Com quantos litros o tanque ficou?',
    figura: tab('Tanque', ['Momento', 'Água'], [['No início', '20 litros'], ['Retirada pela manhã', '4,5 litros']], 'Tabela do tanque: 20 litros no início e 4,5 litros retirados pela manhã.') },
};

// Devolve a lista de ajustes { id, enunciado, figura } e as questões que ficaram sem regra (para o relatório).
export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9N1.5')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
