# Lição 9N2.4: Problemas com o MDC

Arquivo: `conteudo-2027/rascunho/licao-9N2.4.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Quando o problema pede para dividir em partes iguais, do maior tamanho possível e sem sobra, procure o MDC: o máximo divisor comum. Na tabela, o maior divisor comum de 8 e 12 é o 4.

*Figura (tabela):* Divisores de 8: 1, 2, 4 e 8. Divisores de 12: 1, 2, 3, 4, 6 e 12. Os comuns são 1, 2 e 4; o maior é 4.

## Tela 2: Exemplo resolvido

**Exemplo 1: montar kits.** Há 24 lápis e 36 canetas. Qual é o maior número de kits iguais, sem sobrar nada?

1. O número de kits precisa dividir os lápis sem sobra. Divisores de 24: 1, 2, 3, 4, 6, 8, **12**, 24.
2. Precisa dividir também as canetas. Divisores de 36: 1, 2, 3, 4, 6, 9, **12**, 18, 36.
3. O maior número que aparece nas duas listas é o 12. Resposta: 12 kits.

## Tela 3: Exemplo resolvido

**Exemplo 2: o que vai em cada kit.** Nos 12 kits, quantos lápis e quantas canetas vão em cada um?

1. Reparta os lápis entre os kits: 24 ÷ 12 = **2**.
2. Agora reparta as canetas: 36 ÷ 12 = **3**.
3. Resposta: 2 lápis e 3 canetas.

## Tela 4: Exemplo resolvido

**Exemplo 3: piso quadrado (SAEB).** Um chão de 300 cm por 420 cm será coberto com pisos quadrados iguais, os maiores possíveis, sem cortar. Qual é o lado?

1. O lado do piso precisa caber um número inteiro de vezes em 300 e em 420. Como queremos o maior, procure o MDC.
2. Os dois números são divisíveis por 10. Dividindo, ficam 30 e 42, que têm MDC **6**.
3. Agora junte os fatores: 10 × 6 = **60**. Resposta: lado de 60 cm.

## Tela 5: Atenção

- **Erro comum:** Usar o MMC quando o problema pede para repartir em partes iguais.
- **Jeito certo:** Para repartir sem sobra, usamos divisores, então é o MDC. O MMC serve para descobrir quando repetições voltam a coincidir.

## Tela 6: Agora é você

Duas fitas, de 40 cm e 56 cm, serão cortadas em pedaços iguais, os maiores possíveis, sem sobra. Quantos cm terá cada pedaço?

- Resposta: 8
- Dica: Pense comigo: qual é o maior tamanho que cabe um número inteiro de vezes nas duas fitas?
- Se responder 4: O 4 divide os dois números, mas existe um divisor comum maior.
- Se responder 280: O 280 é o MMC de 40 e 56. O pedaço não pode ser maior que a própria fita.
- Se responder 12: O 12 é o total de pedaços (5 de uma fita e 7 da outra), e não o tamanho de cada um.

## Ficha-resumo (também é a última tela)

- Partes iguais, as maiores possíveis e sem sobra pedem o MDC.
- MDC é o maior divisor comum de dois ou mais números.
- Se o MDC é o número de grupos, divida cada total por ele para saber o que vai em cada grupo.
- MMC: repetições que coincidem. MDC: repartir em partes iguais.

**Exemplo:** MDC de 18 e 30 = 6

**Cuidado com:** Leia bem o que o problema pede: o número de grupos ou a quantidade que vai em cada um.
