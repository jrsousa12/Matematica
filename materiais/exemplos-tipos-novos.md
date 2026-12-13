# Questões de exemplo dos tipos novos (Etapa 6), propostas pelo Claude em 13/12/2026

Rascunho para o professor revisar. Nada aqui entra no banco antes do "aprovado".
Para mudar: edite este arquivo e rode de novo `node ferramentas/converter-professor.mjs materiais/exemplos-tipos-novos.md --lote exemplos-tipos`.

## Questão
Habilidade: 9N1.8
Tipo: lacuna
Dificuldade: fácil
Contexto: não
Enunciado: Para que as frações sejam equivalentes, complete: 2/3 = ___/12.
A) 6
B) 8 *
C) 9
D) 11
Erro A: 6/12 é a metade, e 2/3 é mais que a metade.
Erro C: 9/12 é igual a 3/4, não a 2/3.
Erro D: Somou 9 ao numerador porque somou 9 ao denominador (3 + 9 = 12). Na fração equivalente, multiplica-se, não se soma.
Acertou: O denominador foi multiplicado por 4 (3 × 4 = 12), então o numerador também: 2 × 4 = 8.
Errou: Descubra por quanto o 3 foi multiplicado para virar 12 (por 4) e multiplique o 2 pelo mesmo número: 2 × 4 = 8.

## Questão
Habilidade: 9N2.3
Tipo: lacuna
Dificuldade: média
Contexto: sim
Enunciado: Um tênis custava R$ 200,00 e ganhou um desconto de 15%. Com o desconto, o tênis passou a custar R$ ___.
A) 30,00
B) 170,00 *
C) 185,00
D) 230,00
Erro A: R$ 30,00 é o valor do desconto, não o preço novo.
Erro C: Tirou R$ 15,00 em vez de 15%. 15% de 200 é 30.
Erro D: Somou o desconto ao preço. Desconto diminui o preço.
Acertou: 15% de 200 é 30, e 200 − 30 = 170.
Errou: Calcule 15% de 200 (0,15 × 200 = 30) e tire do preço: 200 − 30 = 170.

## Questão
Habilidade: 9N1.5
Tipo: predição
Dificuldade: média
Contexto: não
Enunciado: Lucas vai multiplicar 80 por 0,5. Sem fazer a conta, o que vai acontecer com o resultado?
A) Vai ser maior que 80.
B) Vai ser menor que 80. *
C) Vai ser igual a 80.
D) Vai ser um número negativo.
Erro A: Multiplicar só aumenta quando o fator é maior que 1. O 0,5 é menor que 1.
Erro C: O resultado só fica igual quando se multiplica por 1.
Erro D: Os dois números são positivos, então o produto é positivo.
Acertou: Multiplicar por 0,5 é o mesmo que tirar a metade: 80 × 0,5 = 40, menor que 80.
Errou: Quando o fator está entre 0 e 1, o resultado fica menor. 0,5 é a metade, então o resultado é 40.

## Questão
Habilidade: 9N2.3
Tipo: predição
Dificuldade: difícil
Contexto: sim
Enunciado: Uma loja aumentou o preço de um celular em 10% e, no mês seguinte, deu um desconto de 10% sobre o novo preço. Comparado ao preço de antes do aumento, o que acontece com o preço final?
A) Fica igual ao preço de antes.
B) Fica 10% maior.
C) Fica menor que o preço de antes. *
D) Fica 20% maior.
Erro A: Os 10% do desconto são calculados sobre um valor maior, então tiram mais do que os 10% do aumento colocaram.
Erro B: O desconto não some: ele também muda o preço.
Erro D: Aumento e desconto não se somam; um anula quase todo o outro.
Acertou: Com R$ 100: sobe para 110 e cai 10% de 110 (11), ficando 99. O preço final é 1% menor.
Errou: Teste com R$ 100: 100 + 10% = 110; 110 − 10% de 110 = 110 − 11 = 99. Ficou menor que 100.

## Questão
Habilidade: 9N1.5
Tipo: análise do erro
Dificuldade: média
Contexto: não
Enunciado: Rafael calculou (−3) × (−4) + (−5). Em qual linha ele errou?
Linha 1: (−3) × (−4) + (−5)
Linha 2: = −12 + (−5)
Linha 3: = −17
Gabarito: linha 2
Erro 1: Essa é a expressão do enunciado, copiada certa.
Erro 3: A conta −12 + (−5) = −17 está certa. O erro veio antes.
Acertou: Menos vezes menos dá mais: (−3) × (−4) = +12. O certo é 12 + (−5) = 7.
Errou: Na multiplicação, sinais iguais dão resultado positivo: (−3) × (−4) = 12. Então 12 + (−5) = 7.

## Questão
Habilidade: 9N1.11
Tipo: análise do erro
Dificuldade: média
Contexto: não
Enunciado: Bia decompôs o 60 em fatores primos. Em qual linha ela errou?
Linha 1: 60 = 2 × 30
Linha 2: 30 = 2 × 15
Linha 3: 15 = 3 × 5
Linha 4: Então 60 = 2 × 3 × 5
Gabarito: linha 4
Erro 1: 2 × 30 = 60. A divisão está certa.
Erro 2: 2 × 15 = 30. A divisão está certa.
Erro 3: 3 × 5 = 15, e os dois são primos.
Acertou: Bia esqueceu um dos fatores 2. O certo é 60 = 2 × 2 × 3 × 5 = 2² × 3 × 5.
Errou: Confira multiplicando: 2 × 3 × 5 = 30, não 60. Faltou um 2: 60 = 2 × 2 × 3 × 5.

## Questão
Habilidade: 9N1.4
Tipo: ordenar
Dificuldade: média
Contexto: não
Enunciado: Coloque os números em ordem crescente (do menor para o maior).
Ordem: 0,65 ; 0,7 ; 3/4 ; 4/5
Acertou: Em decimal: 0,65 < 0,70 < 0,75 < 0,80.
Errou: Escreva todos em decimal com duas casas: 0,65; 0,70; 3/4 = 0,75 e 4/5 = 0,80. Depois compare.

## Questão
Habilidade: 9N1.5
Tipo: ordenar
Dificuldade: fácil
Contexto: não
Enunciado: Coloque na ordem certa os passos para calcular 2 + 3 × 4².
Ordem: Calcular a potência: 4² = 16 ; Fazer a multiplicação: 3 × 16 = 48 ; Fazer a adição: 2 + 48 = 50
Acertou: Primeiro a potência, depois a multiplicação e por último a adição. O resultado é 50.
Errou: A ordem das operações é: potência, depois multiplicação e divisão, depois adição e subtração.

## Questão
Habilidade: 9N1.1
Tipo: ligar pares
Dificuldade: fácil
Contexto: não
Enunciado: Ligue cada fração ao modo como ela é lida.
Par: 3/4 | três quartos
Par: 2/5 | dois quintos
Par: 7/10 | sete décimos
Par: 5/8 | cinco oitavos
Acertou: O numerador diz quantas partes; o denominador dá o nome das partes (quartos, quintos, décimos, oitavos).
Errou: Leia primeiro o numerador e depois o nome do denominador: 4 é quarto, 5 é quinto, 8 é oitavo e 10 é décimo.

## Questão
Habilidade: 9N1.9
Tipo: ligar pares
Dificuldade: média
Contexto: não
Enunciado: Ligue cada porcentagem à fração irredutível de mesmo valor.
Par: 50% | 1/2
Par: 25% | 1/4
Par: 20% | 1/5
Par: 75% | 3/4
Acertou: Porcentagem é uma fração de denominador 100: 20% = 20/100 = 1/5, por exemplo.
Errou: Escreva a porcentagem sobre 100 e simplifique: 50/100 = 1/2, 25/100 = 1/4, 20/100 = 1/5 e 75/100 = 3/4.

## Questão
Habilidade: 9N2.3
Tipo: cálculo guiado
Dificuldade: média
Contexto: sim
Enunciado: Uma camiseta custava R$ 80,00 e teve um aumento de 25%. Calcule o novo preço em dois passos.
Passo 1: Quanto é 25% de 80 reais? | 20
Passo 2: Qual é o novo preço, em reais? | 100
Conta: 80 + 80 * 25 / 100
Acertou: 25% é a quarta parte: 80 ÷ 4 = 20. Novo preço: 80 + 20 = 100 reais.
Errou: Calcule 25% de 80 (0,25 × 80 = 20) e some ao preço: 80 + 20 = 100.

## Questão
Habilidade: 9N1.5
Tipo: cálculo guiado
Dificuldade: difícil
Contexto: não
Enunciado: Calcule 2/3 + 1/4, passo a passo.
Passo 1: Qual é o menor denominador comum de 3 e 4? | 12
Passo 2: 2/3 é igual a quantos doze avos? Escreva só o numerador. | 8
Passo 3: 1/4 é igual a quantos doze avos? Escreva só o numerador. | 3
Passo 4: Qual é o resultado da soma? | 11/12 | fração irredutível
Conta: 2/3 + 1/4
Acertou: 2/3 = 8/12 e 1/4 = 3/12. Somando: 8/12 + 3/12 = 11/12.
Errou: Para somar frações, primeiro deixe os denominadores iguais (12): 8/12 + 3/12 = 11/12. Não se somam os denominadores.
