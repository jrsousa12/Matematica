// Duas questões inventadas só para a prévia (o conteúdo de verdade é do professor, com o Gemini).
export const QUESTOES = {
  figura: { id: 'previa_1', tipo: 'multipla_escolha', dificuldade: 'dificil', prova: 'OBMEP', correta: 'C',
    figura: { molde: 'sequencia', dados: { termos: [1, 3, 6], arranjo: 'triangulo', proxima: true } },
    enunciado: 'As figuras seguem sempre o mesmo padrão: cada uma ganha uma fileira a mais. Quantas bolinhas tem a 8ª figura?',
    alternativas: ['24', '28', '36', '45', '64'],
    explicacao_alternativas: { A: 'você fez 3 × 8, mas o aumento não é sempre de 3.', B: '28 é o total da 7ª figura: faltou a última fileira.',
      D: '45 é o total da 9ª figura: você somou uma fileira a mais.', E: 'você fez 8 × 8, que conta um quadrado, não um triângulo.' },
    explicacao_acerto: 'A 8ª figura tem 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36 bolinhas.',
    explicacao_erro: 'Some as fileiras da 8ª figura: 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36.' },
  texto: { id: 'previa_2', tipo: 'multipla_escolha', dificuldade: 'dificil', prova: 'OLITEF', correta: 'D',
    enunciado: 'Um fone custa R$ 240,00 em três lojas. A loja 1 dá 10% de desconto à vista. A loja 2 divide em 3 parcelas iguais, sem juros. A loja 3 devolve R$ 20,00 depois da compra. Em qual delas o cliente gasta menos no total?',
    alternativas: ['Loja 1, porque o fone sai por R$ 230,00.', 'Loja 2, porque cada parcela é de apenas R$ 80,00.', 'Loja 3, porque o fone sai por R$ 220,00.',
      'Loja 1, porque o fone sai por R$ 216,00.', 'As três custam o mesmo, porque o preço é igual.'],
    explicacao_alternativas: { A: 'a loja está certa, mas 10% de 240 são R$ 24,00, e não R$ 10,00.', B: 'a parcela é menor, mas o total continua R$ 240,00.',
      C: 'R$ 220,00 ainda é mais do que os R$ 216,00 da loja 1.', E: 'o preço da etiqueta é igual, mas o desconto muda o total.' },
    explicacao_acerto: '10% de 240 são 24, e 240 − 24 = 216. As outras cobram 240 e 220.',
    explicacao_erro: 'Compare os totais: loja 1, 240 − 24 = 216; loja 2, 3 × 80 = 240; loja 3, 240 − 20 = 220.' },
};
