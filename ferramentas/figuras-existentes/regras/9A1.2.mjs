// Regras da 9A1.2 (modelar problemas): os valores do enunciado passam para uma tabela.
import { candidatas } from './util.mjs';

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });

const MANUAIS = {
  '9A1.2_q005': { enunciado: 'A tabela mostra o plano de uma operadora de celular. Se Marina pode gastar <strong>no máximo R$ 70,00</strong> no mês, qual inequação determina quantos gigabytes extras <em>g</em> ela pode usar?',
    figura: tab('Plano do celular', ['Cobrança', 'Valor'], [['Mensalidade', 'R$ 40,00'], ['Cada gigabyte extra', 'R$ 1,50']], 'Tabela do plano: mensalidade de R$ 40,00 e R$ 1,50 por gigabyte extra.') },
  '9A1.2_q009': { enunciado: 'A tabela mostra a pontuação de um concurso com 50 questões. Um candidato respondeu todas, com <em>a</em> acertos e <em>e</em> erros, e obteve <strong>pelo menos 140 pontos</strong>. Qual sistema de sentenças descreve a situação?',
    figura: tab('Concurso', ['Resposta', 'Pontos'], [['Acerto', 'ganha 4'], ['Erro', 'perde 1']], 'Tabela da pontuação: cada acerto ganha 4 pontos e cada erro perde 1 ponto.') },
  '9A1.2_q013': { enunciado: 'A tabela mostra o preço de um frete. Se o cliente pode gastar no máximo R$ 110,00, qual é a distância máxima <em>x</em>, em km, que pode ser percorrida?',
    figura: tab('Frete', ['Cobrança', 'Valor'], [['Taxa fixa', 'R$ 30,00'], ['Cada quilômetro', 'R$ 4,00']], 'Tabela do frete: taxa fixa de R$ 30,00 e R$ 4,00 por quilômetro.') },
  '9A1.2_q092': { enunciado: 'A tabela mostra os preços de uma loja. Um cliente fez um pedido de camisetas e pagou <strong>R$ 225,00</strong> no total. Quantas camisetas ele comprou?',
    figura: tab('Loja', ['Item', 'Preço'], [['Cada camiseta', 'R$ 35,00'], ['Entrega (por pedido)', 'R$ 15,00']], 'Tabela da loja: camiseta a R$ 35,00 cada e entrega de R$ 15,00 por pedido.') },
};

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9A1.2')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
