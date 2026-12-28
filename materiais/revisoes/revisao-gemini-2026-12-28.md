# Pacotão de Revisão de Textos — Matemática 9º ano (App 3.0.0)

**Data:** 28/12/2026
**Referência do repositório:** `jrsousa12/Matematica` (`main`, commit `ab342f2`, app `3.0.0`, painel `1.21.1`)
**Escopo revisado:** todas as 7 fichas prioritárias da fila de revisão (`passos-piloto.md`, `abertas-piloto.md`, `textos-laboratorios.md`, `jogos-1bim.md`, `jogos-2bim.md`, `jogos-3bim.md`, `jogos-4bim.md`).

> Nota: nenhum arquivo do repositório foi alterado diretamente; este documento reúne todas as correções recomendadas e observações opcionais em um só lugar para aplicação pelo Claude Code (com rodada de testes após aplicar).

## Resumo geral

| Ficha | Situação | Correções recomendadas | Notas opcionais / IDs internos |
| :--- | :--- | :---: | :---: |
| `materiais/lotes/passos-piloto.md` | Revisada | 3 | 0 |
| `materiais/lotes/abertas-piloto.md` | Revisada | 2 | 0 |
| `materiais/lotes/textos-laboratorios.md` | Revisada | 8 | 0 |
| `materiais/lotes/jogos-1bim.md` | Revisada | 0 | 3 |
| `materiais/lotes/jogos-2bim.md` | Revisada | 0 | 3 |
| `materiais/lotes/jogos-3bim.md` | Revisada | 0 | 2 |
| `materiais/lotes/jogos-4bim.md` | Revisada | 0 | 0 |
| **Total** | **7/7 fichas** | **13 correções** | **8 notas opcionais** |

## 1. Resolução passo a passo — `materiais/lotes/passos-piloto.md`

Questões sem mudanças: `9N1.5_q051`, `9N1.5_q061`, `9N1.5_q062`, `9N1.5_q066`, `9N1.5_q067`, `9A1.1_q001`, `9A1.1_q004`, `9A1.1_q008`.

| Questão | Passo | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| `9A1.1_q010` | Enunciado (alerta) | `Qual é a raiz da equação (2x − 1/4) = (x + 5/3)?` | `Qual é a raiz da equação (2x − 1)/4 = (x + 5)/3?` | Sem parênteses nos numeradores, a expressão escrita se lê como `2x − 1/4 = x + 5/3`. Conferir se no app já renderiza como fração em cima/embaixo; se for texto plano, corrigir os parênteses. |
| `9A1.1_q010` | Passo 6 | `Confira com x igual a 11,5: o lado esquerdo dá 22 dividido por 4, e o direito dá 16,5 dividido por 3.` **`22 ÷ 4 = 16,5 ÷ 3`** | `Confira com x igual a 11,5: o lado esquerdo dá 22 ÷ 4 = 5,5, e o direito dá 16,5 ÷ 3 = 5,5.` **`5,5 = 5,5`** | Mostrar o resultado `5,5` fecha a conferência na hora, sem exigir que o aluno faça as duas divisões de cabeça para ver que os lados batem. |
| `9A1.1_q077` | Passo 1 | `A taxa fixa é paga uma vez só. Os R$ 30 são pagos em cada hora, e x é o número de horas.` **`20 + 30x = 110`** | `A taxa fixa de R$ 20 é paga uma vez só. Os R$ 30 são pagos em cada hora, e x é o número de horas.` **`20 + 30x = 110`** | Mantém simetria com os R$ 30 citados logo depois e amarra melhor o `20` da equação ao texto. |

## 2. Atividades abertas — `materiais/lotes/abertas-piloto.md`

Atividades sem mudanças: `9N1.5_a01`, `9N2.1_a01`, `9N1.9_a01`, `9N1.4_a01`, `9N2.3_a01`, `9N2.4_a01`.

| Atividade | Parte | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| `9N1.7_a01` | O que observar | `Mostrou como dividir em 4 partes iguais.` | `Explicou que a divisão deve ser em 4 partes de mesmo tamanho (ou mesma área).` | Como o aluno responde escrevendo (não desenhando), o critério fica alinhado ao comando "diga como a divisão deveria ser". |
| `9N1.8_a01` | O que observar | `Multiplicou ou dividiu os dois números pelo mesmo valor.` | `Multiplicou ou dividiu os dois números pelo mesmo valor, ou descreveu no desenho que as partes cobrem a mesma quantidade.` | A pergunta permite responder "com uma conta ou descreva um desenho"; assim a correção cobre os dois caminhos. |

## 3. Textos dos 12 laboratórios — `materiais/lotes/textos-laboratorios.md`

Laboratórios e seções sem mudanças: `Plano cartesiano`, `Espaço amostral`, `Simulador de sorte`, `Quem é este?`, `Pitágoras em ordem`, `Barras e reta numérica`, `Partes comuns a todos`.

| Laboratório | Onde | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| Pizza das frações | `lab-pizza.js:71` | `[…] é [menos \| mais] que 2/3. De 3 para 12 multiplicou por 4: faça o mesmo com o 2.` | `[…] é [menos \| mais] que 2/3. Por quanto o 3 foi multiplicado para virar 12? Faça o mesmo com o 2.` | Evita entregar o fator `4` pronto na mensagem de erro; faz o aluno dar o passo. |
| Mercadinho | `lab-mercadinho.js:43` | `Deu R$ 50, mas com […]. Precisa de 3 diferentes.` | `Deu R$ 50, mas com […]. Precisa de pelo menos 3 diferentes.` | Fica fiel ao enunciado ("pelo menos 3 produtos diferentes"). |
| Lab de medidas | `lab-medidas.js:74` | `A ideia está certa, mas confira quantas casas a vírgula anda: a conta é […].` | `A ideia está certa, mas confira quantas casas a vírgula anda.` | Evita entregar a conta pronta no erro. |
| Lab de medidas | `lab-medidas.js:80` | `350 é 3,5 × 100. De km para m, multiplica por 1.000.` | `350 é 3,5 × 100. Quantos metros há em 1 km?` | Não entrega a operação pronta no erro; segue o mesmo tom didático de `lab-medidas.js:84`. |
| Lab de medidas | `lab-medidas.js:82` | `7,5 é 750 ÷ 100. De mL para L, divide por 1.000.` | `7,5 é 750 ÷ 100. Quantos mililitros há em 1 litro?` | Mesmo motivo: guia sem entregar `÷ 1.000` pronto no erro. |
| Equação passo a passo | `lab-equacao.js:67` | `Para tirar o − 7, somou 7.` | `Para tirar o −7, somou 7.` | Remove o espaço extra entre o sinal negativo e o algarismo. |
| Equação passo a passo | `lab-segundo-grau.js:14` | `Soma: […], o contrário do b. Produto: […], igual ao c. Δ = […], positivo: duas raízes.` | `Com a = 1, a soma é […], o contrário do b, e o produto é […], igual ao c. Δ = […], positivo: duas raízes.` | A relação vale apenas para `a = 1`; explicitar isso evita generalização errada (como já é feito em `lab-funcao.js:66`). |
| Gráfico de função | `lab-funcao.js:58` | `A sua reta [fica deitada] a cada passo.` | `A sua reta [fica deitada].` (ou separar a frase quando `a = 0`, sem "a cada passo") | "Fica deitada a cada passo" soa estranho em português quando o trecho dinâmico cai no caso constante. |

## 4. Jogos do 1º bimestre — `materiais/lotes/jogos-1bim.md`

Sem erros de conta, gabarito ou explicação. Apenas notas opcionais:

| Habilidade | Item | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| `9N1.1` | Qual é? · `decimos` | ID `decimos` (conteúdo: `Meu nome é "nove centésimos"`, resposta `0,09`) | Sem troca no texto; opcional renomear ID para `centesimos` | O texto e o gabarito estão certos, só o identificador interno diz `decimos`. |
| `9N1.2` | Qual é? · `milesimo` | ID `milesimo` (conteúdo: `Ocupo a ordem dos centésimos`, resposta `2`) | Sem troca no texto; opcional renomear ID para `centesimo` | Mesmo caso: matemática e gabarito corretos, só o ID interno não bate com a ordem pedida. |
| `9N2.3` | Classifique · `50%` | `1/2 · 0,5 · 50/100 · 4/8 · 0,50 · 15/30` | Opcional trocar `0,50` por `5/10` | `0,5` e `0,50` são válidos; trocar por `5/10` aumenta a variedade se desejar. |

## 5. Jogos do 2º bimestre — `materiais/lotes/jogos-2bim.md`

Sem erros de conta, gabarito ou explicação. Apenas notas opcionais de ID interno:

| Habilidade | Item | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| `9N2.2` | Qual é? · `senhas` | ID `senhas` (conteúdo: `Há 5 camisas e 3 bermudas`) | Sem troca no texto; opcional renomear ID para `conjuntos` | Conteúdo e gabarito certos; só o ID interno menciona "senhas". |
| `9N2.2` | Qual é? · `anagrama` | ID `anagrama` (conteúdo: `Conto os modos de formar fila com todas`) | Sem troca no texto; opcional renomear ID para `fila` | Conteúdo e gabarito certos; só o ID interno menciona "anagrama". |
| `9E1.5` | Qual é? · `media5` | ID `media5` (conteúdo: `A lista tem as notas 6, 7 e 8`) | Sem troca no texto; opcional renomear ID para `media3` | Conteúdo e gabarito certos; a lista tem 3 notas, não 5. |

## 6. Jogos do 3º bimestre — `materiais/lotes/jogos-3bim.md`

Sem erros de conta, gabarito ou explicação. Apenas notas opcionais:

| Habilidade | Item | Texto atual | Texto proposto | Motivo |
| :--- | :--- | :--- | :--- | :--- |
| `9G1.8` | Qual é? · `corda` | ID `corda` (resposta: `Diâmetro`) | Sem troca no texto; opcional renomear ID para `diametro` | As pistas e a resposta estão corretas ("a corda que passa pelo centro é o diâmetro"). |
| `9G1.10` | Classifique · `Reto` | `Suplemento de 90° · 180° − 90° · 45° + 45° · 3 × 30° · 360° ÷ 4 · 120° − 30°` | Sem mudança obrigatória (opcional trocar `180° − 90°`) | `Suplemento de 90°` e `180° − 90°` são praticamente a mesma conta; ambos estão corretos. |

## 7. Jogos do 4º bimestre — `materiais/lotes/jogos-4bim.md`

**Sem mudanças.** Todas as 14 habilidades (*Decida rápido*, *Classifique* e *Qual é?*) foram conferidas e estão com contas, gabaritos, explicações e pistas corretos e claros para o 9º ano.

## O que ainda fica pendente para 2027

- Fichas de questões `materiais/lotes/*-pacote-2026-12-20.md` dos **bimestres 2 a 4** (prazo confortável: até 3 semanas antes de cada bimestre).
- Após aplicar as correções de `passos-piloto.md` e `abertas-piloto.md`, os recursos **"Ver passo a passo"** e **"Explicar"** já podem ser liberados no app de teste e, depois de aprovados, escalados para o restante do banco.
