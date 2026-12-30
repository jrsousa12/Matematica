# Como escrever questões para o app (modelo do professor)

Escreva num arquivo de texto (bloco de notas, Google Docs copiado como texto, ou direto no celular) e peça ao Claude para rodar
`node ferramentas/converter-professor.mjs seu-arquivo.md`. O programa confere tudo, avisa a linha de qualquer erro de digitação e
gera uma ficha de revisão. Nada entra no app sem a sua aprovação.

### Regras rápidas

- O arquivo começa com `Habilidade:` (ex.: `Habilidade: 9N1.11`) e, se quiser, `Fonte:`. Cada questão começa com uma linha `## Questão`.
- `Fonte: autoral` é o padrão. Para item adaptado de prova, escreva a origem (ex.: `Fonte: SAEB 2019, item 12`); confira os termos de uso antes.
- Frações: escreva `3/4` (vira a fração desenhada). Fração negativa: `-3/4`. Potência: `x^2` ou `10^3`. Multiplicação: `×`. Divisão: `÷`. Menos: `-` ou `−`.
- A conta é opcional (`Conta: 3/4 + 1/2`), mas ajuda: o programa confere se ela dá a resposta certa.
- Em "Acertou:" não precisa escrever "Correto!": o programa acrescenta se faltar.
- Letra certa: varie entre A, B, C e D (a certa não pode ser quase sempre a mesma).

### Rótulos de cada tipo

Para todos: `Tipo:` (múltipla escolha, numérica ou verdadeiro ou falso), `Dificuldade:` (fácil, média ou difícil), `Contexto:` (sim ou não, situação do dia a dia),
`Enunciado:`, `Acertou:` (por que está certo) e `Errou:` (o caminho certo).

- **Múltipla escolha:** quatro linhas `A) ...`, `B) ...`, `C) ...`, `D) ...`, com `*` no fim da certa; e uma linha `Erro A: motivo` para cada errada (não para a certa).
- **Questão de olimpíada (OBMEP ou OLITEF):** acrescente `Prova: OBMEP` ou `Prova: OLITEF` e escreva cinco linhas, de `A)` a `E)`. As outras questões continuam com 4.
- **Numérica:** `Resposta: -1/4` (como o aluno deve digitar), `Forma: fração irredutível` ou `decimal` (opcional) e `Erro 1/4: motivo` para até 3 respostas erradas comuns.
- **Verdadeiro ou falso:** `Gabarito: verdadeiro` ou `falso`.
- **Passo a passo (opcional, em qualquer tipo):** de 2 a 6 linhas `Resolução 1: explicação | conta`, em ordem. A conta é opcional e curta (até 26 sinais); a explicação tem até 30 palavras.

Lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado: veja `modelo-questao-professor-tipos-novos.md`.

### Exemplos (cada um começa com `## Questão`)

Habilidade: 9N1.11

## Questão
Tipo: múltipla escolha
Dificuldade: fácil
Contexto: não
Enunciado: Qual destes números é primo?
A) 9
B) 15
C) 13 *
D) 21
Erro A: 9 = 3 × 3, então tem outros divisores além de 1 e 9.
Erro B: 15 = 3 × 5, então não é primo.
Erro D: 21 = 3 × 7, então não é primo.
Acertou: 13 só é divisível por 1 e por 13.
Errou: Número primo tem exatamente dois divisores. Teste: 13 só se divide por 1 e por 13.

## Questão
Tipo: numérica
Dificuldade: média
Contexto: não
Enunciado: Calcule -3/4 + 1/2. Escreva a resposta como fração.
Resposta: -1/4
Forma: fração irredutível
Conta: -3/4 + 1/2
Erro 1/4: O sinal ficou de fora: -3/4 é maior em módulo que 1/2, então o resultado é negativo.
Erro -2/6: Numeradores e denominadores foram somados entre si. Antes de somar, as frações precisam ter o mesmo denominador.
Acertou: Com denominador 4: -3/4 + 2/4 = -1/4.
Errou: Escreva 1/2 como 2/4 para ter o mesmo denominador. Depois, -3 + 2 = -1.

## Questão
Tipo: verdadeiro ou falso
Dificuldade: difícil
Contexto: não
Enunciado: O número 1 é primo.
Gabarito: falso
Acertou: O 1 tem um só divisor (ele mesmo); primo precisa ter exatamente dois.
Errou: É falso. Número primo tem exatamente dois divisores, e o 1 tem apenas um.
