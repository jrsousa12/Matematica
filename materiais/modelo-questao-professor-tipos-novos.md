# Tipos novos de questão (Etapa 6): como escrever

Vale o mesmo arquivo e as mesmas regras de `modelo-questao-professor.md` (começa com `Habilidade:`, cada questão com `## Questão`,
`Tipo:`, `Dificuldade:`, `Contexto:`, `Enunciado:`, `Acertou:` e `Errou:`). O que muda é o corpo de cada tipo:

- **Lacuna:** como a múltipla escolha (quatro linhas `A)` a `D)`, `*` na certa, `Erro A:`...). No enunciado, escreva `___` onde falta algo.
- **Predição** (o que vai acontecer se...): igual à lacuna, sem o `___` no enunciado.
- **Análise do erro:** de 3 a 6 linhas `Linha 1:`, `Linha 2:`... com a resolução de um colega; `Gabarito: linha 2` diz onde está o erro.
  Opcional: `Erro 1: por que a linha 1 está certa` (aparece quando o aluno toca numa linha certa).
- **Ordenar:** `Ordem:` com os itens na ordem certa, separados por `;` (de 3 a 6). O app embaralha. Escreva os itens em texto simples (`1/2`, não fração desenhada).
- **Ligar pares:** de 3 a 5 linhas `Par: esquerda | direita`. Cada item da direita só combina com um da esquerda.
- **Cálculo guiado:** de 2 a 4 linhas `Passo 1: pergunta | resposta`, `Passo 2: ...`. Cada resposta é um número (`3/4`, `0,5`, `-2`).
  Para exigir a forma: `Passo 2: Escreva em decimal | 0,5 | decimal` (ou `fração irredutível`). `Conta:` (opcional) confere o último passo.

### Exemplos

Habilidade: 9N1.11

## Questão
Tipo: lacuna
Dificuldade: fácil
Contexto: não
Enunciado: O único número primo par é ___.
A) 0
B) 2 *
C) 4
D) 6
Erro A: O zero não é primo: tem infinitos divisores.
Erro C: 4 = 2 × 2, então tem outros divisores além de 1 e 4.
Erro D: 6 = 2 × 3, então não é primo.
Acertou: O 2 só é divisível por 1 e por 2, e é par.
Errou: Os outros pares são divisíveis por 2, então têm pelo menos três divisores. O único par primo é o 2.

## Questão
Tipo: análise do erro
Dificuldade: média
Contexto: não
Enunciado: Camila resolveu 2x + 1 = 7. Em qual linha ela errou?
Linha 1: 2x + 1 = 7
Linha 2: 2x = 7 + 1
Linha 3: 2x = 8
Linha 4: x = 4
Gabarito: linha 2
Erro 1: Essa é a equação do enunciado, copiada certa.
Acertou: Ao passar o +1 para o outro lado, ele vira −1: 2x = 7 − 1.
Errou: O +1 muda de sinal ao passar para o outro lado. O certo é 2x = 6 e x = 3.

## Questão
Tipo: ordenar
Dificuldade: média
Contexto: não
Enunciado: Coloque os números em ordem crescente.
Ordem: -2 ; 0 ; 1/2 ; 3
Acertou: Negativos vêm antes do zero, e 1/2 fica entre 0 e 3.
Errou: Na reta numérica, quanto mais à esquerda, menor. A ordem é −2, 0, 1/2 e 3.

## Questão
Tipo: ligar pares
Dificuldade: fácil
Contexto: não
Enunciado: Ligue cada equação à sua solução.
Par: x + 1 = 3 | x = 2
Par: 2x = 8 | x = 4
Par: x − 5 = 0 | x = 5
Acertou: Cada solução faz a igualdade ficar verdadeira.
Errou: Substitua o valor de x na equação para conferir se a igualdade fica verdadeira.

## Questão
Tipo: cálculo guiado
Dificuldade: média
Contexto: não
Enunciado: Resolva 2x + 1 = 7 em dois passos.
Passo 1: Quanto vale 2x? | 6
Passo 2: Quanto vale x? | 3
Conta: (7 - 1) / 2
Acertou: 2x = 7 − 1 = 6 e x = 6 ÷ 2 = 3.
Errou: Tire 1 dos dois lados (2x = 6) e depois divida por 2.
