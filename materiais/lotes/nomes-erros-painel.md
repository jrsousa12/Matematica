# Nomes dos erros das "Contas do dia" no painel (A4), para revisar com o Gemini

Só o professor vê estes nomes (aba Contas e ficha do aluno). Ficam em `painel-professor-9ano/js/analytics/contas-erros.js`.
O exemplo é calculado pelo próprio app: revisar só a coluna Nome (é claro? descreve o erro do exemplo?).

## Degrau 1: Somar e subtrair

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `soma:sem_vai_um` | Faltou o “vai um” | 28 + 97 | 115 | 125 |
| `soma:vai_um_escrito` | Escreveu o “vai um” na resposta | 29 + 23 | 412 | 52 |
| `soma:trocou_operacao` | Fez outra operação em vez de somar | 29 + 23 | 6 | 52 |
| `menos:trocou_algarismos` | Tirou o de cima do de baixo | 281 − 188 | 107 | 93 |
| `menos:nao_descontou` | Não descontou o que foi emprestado | 83 − 44 | 49 | 39 |
| `menos:trocou_operacao` | Fez outra operação em vez de subtrair | 83 − 44 | 127 | 39 |

## Degrau 2: Tabuada

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `tabuada:trocou_operacao` | Somou em vez de multiplicar | 3 × 8 | 11 | 24 |
| `tabuada:tabuada_vizinha` | Resultado vizinho na tabuada | 3 × 4 | 9 | 12 |
| `tabuada:tabuada_perto` | Chegou perto na tabuada | 8 × 7 | 54 | 56 |

## Degrau 3: Multiplicar

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `vezes:sem_deslocar` | O número das dezenas foi tratado como unidade | 13 × 51 | 78 | 663 |
| `vezes:so_unidades` | Multiplicou só pelas unidades | 69 × 36 | 414 | 2484 |
| `vezes:sem_cruzar` | Não multiplicou as dezenas pelas unidades | 32 × 89 | 2418 | 2848 |
| `vezes:trocou_operacao` | Somou em vez de multiplicar | 28 × 4 | 32 | 112 |
| `vezes:sem_vai_um` | Esqueceu de somar o “vai” | 25 × 9 | 185 | 225 |
| `vezes:vai_um_escrito` | Escreveu o “vai” na resposta | 28 × 4 | 832 | 112 |

## Degrau 4: Dividir

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `dividir:resto_esquecido` | Esqueceu de descer o que sobrou | 56 ÷ 4 | 11 | 14 |
| `dividir:divisao_perto` | Chegou perto na divisão | 96 ÷ 4 | 23 | 24 |
| `dividir:sem_zero` | Faltou um zero no resultado | 90 ÷ 3 | 3 | 30 |

## Degrau 5: Ordem das operações

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `ordem:ordem_trocada` | Fez fora da ordem das operações | 6 + 3 × 3 | 27 | 15 |

## Degrau 6: Decimais: + e −

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `dsoma:sem_virgula` | Esqueceu a vírgula na soma | 3 + 2,9 | 59 | 5,9 |
| `dsoma:desalinhou` | Vírgula não ficou embaixo de vírgula | 7 + 6,8 | 7,5 | 13,8 |
| `dsoma:trocou_operacao` | Fez outra operação em vez de somar decimais | 6 + 1,8 | 4,2 | 7,8 |
| `dsoma:partes_separadas` | Somou as partes depois da vírgula em separado | 7,4 + 7,8 | 14,12 | 15,2 |
| `dsoma:sem_vai_um` | Faltou o “vai um” nos decimais | 18 + 5,8 | 13,8 | 23,8 |
| `dmenos:sem_virgula` | Esqueceu a vírgula na subtração | 5 − 2,7 | 23 | 2,3 |
| `dmenos:sem_completar_zero` | Não completou com zero depois da vírgula | 5 − 2,7 | 3,7 | 2,3 |
| `dmenos:nao_descontou` | Não descontou o emprestado nos decimais | 9 − 3,1 | 6,9 | 5,9 |
| `dmenos:trocou_operacao` | Somou os decimais em vez de subtrair | 9 − 3,1 | 12,1 | 5,9 |
| `dmenos:trocou_algarismos` | Tirou o de cima do de baixo nos decimais | 7,5 − 2,6 | 5,1 | 4,9 |

## Degrau 7: Decimais: × e ÷

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `dvezes:zero_no_fim` | Só colocou um zero no fim ao multiplicar por 10 | 5,7 × 10 | 5,7 | 57 |
| `dvezes:virgula_contrario` | Andou com a vírgula para o lado errado na multiplicação | 6,2 × 10 | 0,62 | 62 |
| `dvezes:virgula_casas` | Errou as casas depois da vírgula | 0,8 × 0,2 | 1,6 | 0,16 |
| `dvezes:sem_virgula` | Esqueceu a vírgula na multiplicação | 4,7 × 4 | 188 | 18,8 |
| `dvezes:trocou_operacao` | Somou os decimais em vez de multiplicar | 7,4 × 3 | 10,4 | 22,2 |
| `ddividir:virgula_casas` | Errou as casas da vírgula na divisão | 3 ÷ 0,5 | 0,6 | 6 |
| `ddividir:trocou_operacao` | Multiplicou os decimais em vez de dividir | 1,8 ÷ 3 | 5,4 | 0,6 |
| `ddividir:virgula_contrario` | Andou com a vírgula para o lado errado na divisão | 6,2 ÷ 10 | 62 | 0,62 |
| `ddividir:sem_virgula` | Esqueceu a vírgula na divisão | 8,4 ÷ 7 | 12 | 1,2 |

## Degrau 8: Frações

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `fsoma:juntou_os_de_baixo` | Somou os números de baixo da fração | 4/8 + 1/8 | 5/16 | 5/8 |
| `fsoma:so_trocou_os_de_baixo` | Trocou os de baixo e esqueceu os de cima, na soma | 3/5 + 1/4 | 1/5 | 17/20 |
| `fsoma:trocou_operacao` | Subtraiu as frações em vez de somar | 4/8 + 3/8 | 1/8 | 7/8 |
| `fmenos:trocou_operacao` | Somou as frações em vez de subtrair | 5/7 − 3/7 | 8/7 | 2/7 |
| `fmenos:juntou_os_de_baixo` | Subtraiu os números de baixo da fração | 3/4 − 2/3 | 1 | 1/12 |
| `fmenos:so_trocou_os_de_baixo` | Trocou os de baixo e esqueceu os de cima, na subtração | 2/5 − 1/8 | 1/40 | 11/40 |
| `fvezes:multiplicou_cruzado` | Multiplicou as frações em cruz | 4/5 × 3/5 | 4/3 | 12/25 |
| `fvezes:repetiu_o_de_baixo` | Repetiu o número de baixo na multiplicação | 4/5 × 3/5 | 12/5 | 12/25 |
| `fvezes:trocou_operacao` | Somou as frações em vez de multiplicar | 4/5 × 3/5 | 7/5 | 12/25 |
| `fdividir:nao_inverteu` | Dividiu frações sem virar a segunda | 1/2 ÷ 5/6 | 5/12 | 3/5 |
| `fdividir:inverteu_a_primeira` | Virou a primeira fração em vez da segunda | 1/2 ÷ 5/6 | 5/3 | 3/5 |
| `fde:so_dividiu` | Fração de um número: só dividiu pelo de baixo | 3/4 de 8 | 2 | 6 |
| `fde:so_multiplicou` | Fração de um número: só multiplicou pelo de cima | 3/4 de 8 | 24 | 6 |
| `fde:trocou_cima_e_baixo` | Fração de um número: trocou o de cima pelo de baixo | 2/3 de 6 | 9 | 4 |

## Degrau 9: Sinais: + e −

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `sinais:sinal_trocado` | Errou o sinal do resultado | 4 − 8 | 4 | −4 |
| `sinais:juntou_errado` | Somou quando era para subtrair, ou o contrário | −9 − 4 | 5 | −13 |
| `sinais:regra_do_vezes` | Usou a regra do vezes na soma | −6 − 9 | 15 | −15 |
| `sinais:sinal_do_parenteses` | Não trocou o sinal ao tirar os parênteses | 5 − (−2) | 3 | 7 |

## Degrau 10: Sinais: × e ÷

| Código | Nome | Conta | Errada | Certa |
|---|---|---|---|---|
| `svezes:sinal_do_vezes` | Errou o sinal da multiplicação | −5 × 8 | 40 | −40 |
| `svezes:trocou_operacao` | Juntou os números com sinal em vez de multiplicar | −5 × 8 | 3 | −40 |
| `sdividir:sinal_do_vezes` | Errou o sinal da divisão | −36 ÷ 4 | 9 | −9 |
