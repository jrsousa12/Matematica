// Regras da 9A2.3 (sistemas do 1º grau): os valores do enunciado passam para uma tabela.
import { candidatas } from './util.mjs';

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });

const MANUAIS = {
  '9A2.3_q003': { enunciado: 'A tabela mostra o valor de dois pedidos em uma lanchonete. Qual é o preço de um lanche?',
    figura: tab('Pedidos', ['Lanches', 'Sucos', 'Total'], [['1', '1', 'R$ 19,00'], ['2', '1', 'R$ 31,00']], 'Tabela de pedidos: 1 lanche e 1 suco custam R$ 19,00; 2 lanches e 1 suco custam R$ 31,00.') },
  '9A2.3_q009': { enunciado: 'A tabela mostra o valor de duas compras em uma loja. Quanto custa <strong>1 camiseta</strong>?',
    figura: tab('Compras', ['Camisetas', 'Bonés', 'Total'], [['3', '2', 'R$ 170,00'], ['2', '3', 'R$ 155,00']], 'Tabela de compras: 3 camisetas e 2 bonés custam R$ 170,00; 2 camisetas e 3 bonés custam R$ 155,00.') },
  '9A2.3_q063': { enunciado: 'A tabela mostra os preços dos bilhetes e quantos foram vendidos. Qual foi a arrecadação total?',
    figura: tab('Bilhetes', ['Bilhete', 'Preço', 'Vendidos'], [['Adulto', 'R$ 10', '3'], ['Infantil', 'R$ 5', '4']], 'Tabela de bilhetes: adulto a R$ 10, 3 vendidos; infantil a R$ 5, 4 vendidos.') },
};

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9A2.3')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
