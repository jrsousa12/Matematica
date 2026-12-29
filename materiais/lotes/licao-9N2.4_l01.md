# Lição 9N2.4: Problemas com o MMC

Arquivo: `conteudo-2027/rascunho/licao-9N2.4.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Alguns fatos se repetem de tempos em tempos, como a saída de um ônibus. Quando a pergunta é daqui a quanto tempo dois deles vão coincidir de novo, procure o MMC: o menor múltiplo comum.

## Tela 2: Exemplo resolvido

**Exemplo 1: dois ônibus.** Um ônibus sai a cada 6 minutos e outro a cada 8. Saíram juntos. Depois de quanto tempo sairão juntos de novo?

1. Liste os horários do primeiro ônibus, que são os múltiplos de 6: 6, 12, 18, **24**.
2. Agora os do segundo, que são os múltiplos de 8: 8, 16, **24**.
3. O primeiro número que aparece nas duas listas é o MMC. Resposta: depois de 24 minutos.

## Tela 3: Ideia

Com números maiores, é mais rápido decompor os dois ao mesmo tempo. Divida por números primos, um de cada vez, até os dois chegarem ao 1. O MMC é o produto dos primos usados.

*Figura (tabela):* Divisões sucessivas de 12 e 18 por primos, chegando a MMC igual a 36.

## Tela 4: Exemplo resolvido

**Exemplo 2: que horas? (SAEB).** Dois remédios foram tomados às 8 h. Um é a cada 4 horas e o outro a cada 6. A que horas serão tomados juntos de novo?

1. Os remédios coincidem nos múltiplos comuns de 4 e 6. O menor deles, o MMC, é **12**: são 12 horas de espera.
2. Agora some essa espera ao horário inicial, 8 h: 8 + 12 = **20**.
3. Resposta: às 20 h.

## Tela 5: Atenção

- **Erro comum:** Achar que o MMC é sempre o produto dos dois números: 6 × 8 = 48.
- **Jeito certo:** O produto é um múltiplo comum, mas nem sempre é o menor. O 24 também é múltiplo de 6 e de 8, e é menor que 48. O MMC é 24.

## Tela 6: Agora é você

Uma luz pisca a cada 10 segundos e outra a cada 15. Elas piscaram juntas agora. Depois de quantos segundos piscarão juntas de novo?

- Resposta: 30
- Dica: Pense comigo: liste os múltiplos de 15. Qual é o primeiro que também é múltiplo de 10?
- Se responder 150: O 150 é um múltiplo comum, mas não é o menor: as luzes já piscam juntas antes disso.
- Se responder 5: O 5 é o maior divisor comum (MDC). Aqui o tempo precisa ser múltiplo de 10 e de 15.

## Ficha-resumo (também é a última tela)

- Repetições que voltam a coincidir pedem o MMC.
- MMC é o menor múltiplo comum diferente de zero.
- Com números maiores, divida os dois por primos até chegarem ao 1 e multiplique os primos usados.
- Se o problema pedir a hora, some o MMC ao horário inicial.

**Exemplo:** MMC de 6 e 10 = 30

**Cuidado com:** Se a pergunta é “a que horas”, o MMC ainda não é a resposta: ele diz só quanto tempo falta.
