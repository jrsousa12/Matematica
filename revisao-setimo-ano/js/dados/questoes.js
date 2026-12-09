// Banco de questões das atividades: 10 por tema, em 4 formatos.
// multipla: a primeira alternativa é a certa (a tela embaralha). numero: prefixo/unidade só enfeitam o campo.
// associar: pares [esquerda, direita]; a tela embaralha a coluna da direita.

export const QUESTOES = [
  // Regra de três
  { tema: 'regra', tipo: 'multipla', enunciado: '5 cadernos iguais custam R$ 40,00. Quanto custam 8 desses cadernos?', alternativas: ['R$ 64,00', 'R$ 48,00', 'R$ 25,00', 'R$ 56,00'], explicacao: 'Grandezas diretas: 5/8 = 40/x, então 5 · x = 320 e x = 64. Ou: cada caderno custa R$ 8,00, e 8 · 8 = 64.' },
  { tema: 'regra', tipo: 'vf', enunciado: 'No mesmo percurso, velocidade e tempo de viagem são grandezas diretamente proporcionais.', resposta: false, explicacao: 'São inversamente proporcionais: se a velocidade dobra, o tempo cai pela metade.' },
  { tema: 'regra', tipo: 'numero', enunciado: 'Uma torneira enche 3 baldes em 12 minutos. Em quantos minutos ela enche 5 baldes iguais?', resposta: 20, unidade: 'minutos', explicacao: 'Diretas: 3/5 = 12/x, então 3 · x = 60 e x = 20 minutos.' },
  { tema: 'regra', tipo: 'numero', enunciado: '4 pedreiros constroem um muro em 6 dias. Trabalhando no mesmo ritmo, em quantos dias 8 pedreiros constroem o mesmo muro?', resposta: 3, unidade: 'dias', explicacao: 'Inversas: mais pedreiros, menos dias. Invertendo uma razão: 8/4 = 6/x, então 8 · x = 24 e x = 3 dias.' },
  { tema: 'regra', tipo: 'vf', enunciado: 'Nas mesmas condições, se dobrarmos a gasolina do carro, a distância que ele pode percorrer também dobra.', resposta: true, explicacao: 'Gasolina e distância são diretamente proporcionais.' },
  { tema: 'regra', tipo: 'associar', enunciado: 'Ligue cada proporção ao valor de x.', pares: [['1/3 = 12/x', 'x = 36'], ['2/5 = x/20', 'x = 8'], ['60/30 = x/35', 'x = 70'], ['4/x = 10/25', 'x = 10']], explicacao: 'Multiplique cruzado: 1 · x = 36; 5 · x = 40; 30 · x = 2 100; 10 · x = 100.' },
  { tema: 'regra', tipo: 'multipla', enunciado: 'Um carro a 80 km/h faz um percurso em 3 horas. Quanto tempo levaria a 60 km/h?', alternativas: ['4 horas', '2 horas e 15 minutos', '2 horas', '5 horas'], explicacao: 'Inversas: 60/80 = 3/x, então 60 · x = 240 e x = 4 horas.' },
  { tema: 'regra', tipo: 'numero', enunciado: 'Para fazer sushi para 30 pessoas, usam-se 6 kg de arroz. Quantos quilos são necessários para 35 pessoas?', resposta: 7, unidade: 'kg', explicacao: 'Diretas: 30/35 = 6/x, então 30 · x = 210 e x = 7 kg.' },
  { tema: 'regra', tipo: 'multipla', enunciado: 'Na proporção a/b = c/d, qual é a propriedade fundamental?', alternativas: ['a · d = b · c', 'a · b = c · d', 'a + d = b + c', 'a · c = b · d'], explicacao: 'O produto dos extremos (a e d) é igual ao produto dos meios (b e c).' },
  { tema: 'regra', tipo: 'vf', enunciado: 'Em uma regra de três inversa, invertemos uma das razões antes de multiplicar cruzado.', resposta: true, explicacao: 'É assim que a proporção fica correta quando uma grandeza aumenta e a outra diminui.' },

  // Juros simples
  { tema: 'juros', tipo: 'numero', enunciado: 'Um capital de R$ 500,00 foi aplicado a juros simples de 2% ao mês durante 3 meses. Quanto rendeu de juros?', resposta: 30, prefixo: 'R$', explicacao: 'J = 500 · 2/100 · 3 = 10 · 3 = R$ 30,00.' },
  { tema: 'juros', tipo: 'numero', enunciado: 'R$ 1.200,00 aplicados a juros simples de 5% ao mês por 4 meses. Qual o montante no final?', resposta: 1440, prefixo: 'R$', explicacao: 'J = 1 200 · 5/100 · 4 = 240. M = 1 200 + 240 = R$ 1.440,00.' },
  { tema: 'juros', tipo: 'vf', enunciado: 'Montante é a soma do capital com os juros.', resposta: true, explicacao: 'M = C + J.' },
  { tema: 'juros', tipo: 'vf', enunciado: 'No juro simples, os juros de cada mês são calculados sobre o total do mês anterior.', resposta: false, explicacao: 'No juro simples, a taxa é sempre calculada sobre o capital inicial, então os juros de cada mês são iguais.' },
  { tema: 'juros', tipo: 'multipla', enunciado: 'Um produto custa R$ 200,00 à vista ou R$ 230,00 a prazo. Qual a taxa de juros cobrada sobre o preço à vista?', alternativas: ['15%', '30%', '23%', '13%'], explicacao: 'Juros: 230 − 200 = 30. Taxa: 30/200 = 15/100 = 15%.' },
  { tema: 'juros', tipo: 'associar', enunciado: 'Ligue cada termo ao seu significado.', pares: [['Capital', 'Valor inicial emprestado ou aplicado'], ['Juro', 'Valor pago pelo uso do dinheiro'], ['Montante', 'Capital mais juros'], ['Taxa', 'Porcentagem cobrada por período']], explicacao: 'Capital é o ponto de partida; os juros são o acréscimo; o montante é o total; a taxa diz quanto por cento por período.' },
  { tema: 'juros', tipo: 'multipla', enunciado: 'R$ 800,00 aplicados a juros simples de 3% ao mês durante 5 meses rendem quanto de juros?', alternativas: ['R$ 120,00', 'R$ 24,00', 'R$ 920,00', 'R$ 240,00'], explicacao: 'J = 800 · 3/100 · 5 = 24 · 5 = R$ 120,00. R$ 24,00 é só um mês, e R$ 920,00 é o montante.' },
  { tema: 'juros', tipo: 'numero', enunciado: 'Um celular custa R$ 500,00 à vista ou 10 parcelas de R$ 55,00. Quantos reais de juros paga quem compra a prazo?', resposta: 50, prefixo: 'R$', explicacao: '10 · 55 = 550. Juros: 550 − 500 = R$ 50,00.' },
  { tema: 'juros', tipo: 'vf', enunciado: 'Uma taxa de juros simples de 10% ao mês, durante 2 meses, gera 20% de juros sobre o capital.', resposta: true, explicacao: 'No juro simples, a taxa se repete igual a cada mês: 10% + 10% = 20%.' },
  { tema: 'juros', tipo: 'numero', enunciado: 'Em quantos meses R$ 400,00, a juros simples de 5% ao mês, rendem R$ 60,00 de juros?', resposta: 3, unidade: 'meses', explicacao: 'Por mês: 400 · 5/100 = 20. Para chegar a 60: 60 ÷ 20 = 3 meses.' },

  // Espaço amostral e probabilidade
  { tema: 'prob', tipo: 'multipla', enunciado: 'Qual é o espaço amostral do lançamento de uma moeda?', alternativas: ['{cara, coroa}', '{cara}', '{1, 2}', '{cara, coroa, em pé}'], explicacao: 'Os resultados possíveis são apenas cara e coroa.' },
  { tema: 'prob', tipo: 'numero', enunciado: 'Quantos elementos tem o espaço amostral do lançamento de um dado comum de 6 faces?', resposta: 6, unidade: 'elementos', explicacao: 'O espaço amostral é {1, 2, 3, 4, 5, 6}.' },
  { tema: 'prob', tipo: 'multipla', enunciado: 'Ao lançar um dado comum, qual a probabilidade de sair um número par?', alternativas: ['1/2', '1/3', '1/6', '3/4'], explicacao: 'Favoráveis: 2, 4 e 6 (3 resultados). Possíveis: 6. p = 3/6 = 1/2 = 50%.' },
  { tema: 'prob', tipo: 'vf', enunciado: 'A probabilidade de sair o número 7 em um dado comum de 6 faces é 0.', resposta: true, explicacao: 'É um evento impossível: o 7 não está no espaço amostral.' },
  { tema: 'prob', tipo: 'multipla', enunciado: 'Uma caixa tem 3 bolas vermelhas e 5 azuis. Sorteando uma bola, qual a probabilidade de ser vermelha?', alternativas: ['3/8', '3/5', '5/8', '1/3'], explicacao: 'Possíveis: 3 + 5 = 8 bolas. Favoráveis: 3 vermelhas. p = 3/8.' },
  { tema: 'prob', tipo: 'associar', enunciado: 'Ligue cada fração à porcentagem equivalente.', pares: [['1/2', '50%'], ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%']], explicacao: 'Divida o numerador pelo denominador e multiplique por 100.' },
  { tema: 'prob', tipo: 'vf', enunciado: 'A probabilidade de um evento pode ser maior que 1.', resposta: false, explicacao: 'A probabilidade vai de 0 (impossível) a 1 (certo), ou de 0% a 100%.' },
  { tema: 'prob', tipo: 'numero', enunciado: 'Uma roleta tem 10 partes iguais, e 3 delas são amarelas. Qual a probabilidade, em porcentagem, de a roleta parar no amarelo?', resposta: 30, unidade: '%', explicacao: 'p = 3/10 = 30/100 = 30%.' },
  { tema: 'prob', tipo: 'multipla', enunciado: 'Quantos resultados tem o espaço amostral do lançamento de duas moedas?', alternativas: ['4', '2', '3', '6'], explicacao: '(cara, cara), (cara, coroa), (coroa, cara) e (coroa, coroa): 4 resultados.' },
  { tema: 'prob', tipo: 'vf', enunciado: 'Ao lançar um dado comum, sair um número menor que 7 é um evento certo, com probabilidade 100%.', resposta: true, explicacao: 'Todos os 6 resultados são menores que 7: p = 6/6 = 1 = 100%.' }
];
