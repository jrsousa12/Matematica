# Pedido combinado: 68 questões novas em 16 habilidades

Você vai responder a este pedido inteiro de uma vez. Ele tem uma parte por habilidade (cada uma com a sua tabela de códigos).
Atenção: nas partes, a frase "uma lista com exatamente N questões" vale só para aquela parte. A resposta é UMA lista só, com todas as questões de todas as partes,
somando 68, e UM arquivo .zip com o JSON e as imagens SVG (uma por questão, com o código da questão). Todas as questões levam imagem.

---

## Parte 1 de 16: 9N1.11 (32 questões)

# Pedido: 32 questões da habilidade 9N1.11

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9N1.11

Identificar um número natural como primo, composto, “múltiplo/fator de” ou “divisor de” OU identificar a decomposição de um número natural em fatores primos OU relacionar as propriedades aritméticas (primo, composto, “múltiplo/fator de” ou “divisor de”) de um número natural à sua decomposição em fatores primos.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 32 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 20; numérica: 8; verdadeiro ou falso: 4.
- Dificuldade: fáceis: 17; médias: 9; difíceis: 6.
- Letra da alternativa certa nas questões de múltipla escolha: A: 5; B: 5; C: 5; D: 5 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 2 verdadeiras e 2 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 32 das 32 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "O número 29 é classificado como primo ou composto? Por quê?",
    "alternativas": [
      "Primo, pois tem apenas dois divisores naturais diferentes: 1 e 29.",
      "Composto, pois termina em algarismo ímpar e pode ser dividido por 3.",
      "Primo, pois é maior que 20 e pode ser dividido por 2 e por 5.",
      "Composto, pois tem mais de três divisores naturais."
    ],
    "correta": "A",
    "explicacao_alternativas": {
      "B": "O número 29 não é divisível por 3, pois 29 ÷ 3 não dá resto zero.",
      "C": "O número 29 não é par nem termina em 0 ou 5, então não é divisível por 2 nem por 5.",
      "D": "O número 29 só é divisível por 1 e por 29, tendo apenas dois divisores naturais."
    },
    "explicacao_acerto": "Correto! O número 29 só divide exatamente por 1 e por 29, por isso é primo.",
    "explicacao_erro": "Um número natural maior que 1 é primo quando tem apenas dois divisores: 1 e ele mesmo. Como 29 não divide exatamente por 2, 3, 4 ou 5, ele é primo."
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é o resultado da divisão 56 ÷ 8? Escreva a resposta na forma decimal.",
    "resposta": "7",
    "forma": "decimal",
    "erros_previstos": [
      {
        "resposta": "8",
        "motivo": "Confundiu o quociente com o divisor da conta."
      },
      {
        "resposta": "6",
        "motivo": "Errou a tabuada do 8 ao procurar o número que multiplicado por 8 dá 56."
      }
    ],
    "explicacao_acerto": "Correto! Fazendo 56 ÷ 8 = 7, pois 7 × 8 = 56.",
    "explicacao_erro": "Pense em qual número multiplicado por 8 dá 56: 8 × 7 = 56, então 56 ÷ 8 = 7.",
    "conta": "56 ÷ 8"
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- O número 29 é classificado como primo ou composto? Por quê?
- Na feira, um comerciante colocou 24 laranjas divididas igualmente em 6 caixas. Quantas laranjas ficaram em cad
- Qual é a decomposição do número 18 em fatores primos?
- Entre os números a seguir, qual é um número composto?
- Uma caixa tem 30 bombons divididos igualmente entre 5 crianças. Quantos bombons cada criança recebe?
- Qual é a decomposição do número 40 em fatores primos?
- Qual é o quociente da divisão exata de 42 por 7, mostrando que 7 é fator de 42?
- Na padaria do bairro, foram feitos 48 pães de queijo e embalados em pacotes com 8 unidades cada. Quantos pacot
- Um número natural tem decomposição em fatores primos igual a 2^2 × 3 × 5. Qual é esse número?
- Dois ônibus saem juntos de um ponto às 8h. O primeiro passa a cada 4 minutos e o segundo a cada 3 minutos. Dep
- Um número natural tem decomposição em fatores primos igual a 2^2 × 3^2. Qual é o valor desse número?
- A decomposição em fatores primos de 54 é 2 × 3^3. Qual afirmação está correta sobre 54?
- Qual é o resultado da divisão 56 ÷ 8? Escreva a resposta na forma decimal.
- Na feira, Ana comprou 36 maçãs e colocou em sacolas com 4 maçãs em cada uma. Quantas sacolas ela usou? Escreva
- Um número natural tem decomposição em fatores primos igual a 2^3 × 3. Qual é esse número? Escreva a resposta n
- Em um mercado, um caixa organizou 24 garrafas em 3 caixas com a mesma quantidade em cada uma. Quantas garrafas
- O número 36 é múltiplo de um número natural n e a divisão 36 ÷ n dá resultado 2. Qual é o valor de n? Escreva 
- O número 2 é o único número natural primo que é par.
- Todo divisor natural de 20 também é divisor natural de 40.
- O número 1 é considerado um número primo porque é o menor número natural diferente de zero.
- Qual número é igual a √49?
- Entre quais dois números inteiros consecutivos está localizado o valor de √10?
- Um jardim quadrado tem área de 64 m². Qual é a medida do lado desse jardim?
- Qual é o valor de ∛8?
- Calcule o valor de √121.
- Uma caixa cúbica tem volume igual a 27 cm³. Qual é a medida da aresta dessa caixa em centímetros?
- Qual número inteiro está mais próximo do valor de √45?
- Qual é o valor de ∛(−64)?
- Um terreno quadrado tem área de 50 m². O comprimento de cada lado desse terreno está entre:
- Qual das expressões abaixo tem valor igual a 5?
- Qual é o valor de √0,36?
- Calcule o valor da expressão √81 + ∛64.
- Entre quais dois inteiros consecutivos está ∛30? Escreva o MENOR desses dois inteiros.
- O valor de √72 está localizado entre 8 e 9.
- A raiz cúbica de 216 é igual a 6.
- Qual das alternativas ordena corretamente os números 4 ; √19 e ∛60 em ordem crescente?
- Um reservatório cúbico tem capacidade de 1.000 litros (1 m³). Se outro reservatório cúbico tiver metade desse 
- Simplificando a expressão √50 + √18, qual resultado obtemos?
- Quantos números inteiros existem entre √12 e √95?
- Para quaisquer números reais positivos a e b, a igualdade √(a + b) = √a + √b é sempre verdadeira.
- Bia decompôs o 60 em fatores primos. Em qual linha ela errou?
- A tabela mostra quantos alunos participaram de quatro oficinas. Qual oficina teve um número PRIMO de participa
- Observe os números destacados na tabela. Qual deles é múltiplo de 6?
- O gráfico mostra a quantidade de livros em quatro caixas. Qual caixa contém um número de livros que é divisor 
- A tabela apresenta decomposições em fatores primos. Qual linha corresponde ao número 18?
- Na reta numérica, estão marcados quatro dias de coleta de lixo. Qual ponto representa um número primo?
- Na malha (4 × 3), conte o total de quadradinhos. Quantos divisores positivos esse número tem ao todo? Escreva 
- Qual número natural corresponde à fatoração mostrada na linha destacada da tabela? Escreva apenas o número.
- O total de quadradinhos da malha (5 × 5) é um número primo.
- De acordo com o gráfico, a quantidade de pontos da equipe B é um múltiplo de 5.

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 32 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9N1.11-L5-01 | múltipla escolha | média | B | com imagem |
| 9N1.11-L5-02 | múltipla escolha | difícil | D | com imagem |
| 9N1.11-L5-03 | numérica | média | sem letra | com imagem |
| 9N1.11-L5-04 | numérica | média | sem letra | com imagem |
| 9N1.11-L5-05 | múltipla escolha | média | D | com imagem |
| 9N1.11-L5-06 | verdadeiro ou falso | fácil | verdadeira | com imagem |
| 9N1.11-L5-07 | múltipla escolha | difícil | A | com imagem |
| 9N1.11-L5-08 | múltipla escolha | fácil | A | com imagem |
| 9N1.11-L5-09 | numérica | fácil | sem letra | com imagem |
| 9N1.11-L5-10 | verdadeiro ou falso | fácil | falsa | com imagem |
| 9N1.11-L5-11 | múltipla escolha | média | B | com imagem |
| 9N1.11-L5-12 | múltipla escolha | fácil | B | com imagem |
| 9N1.11-L5-13 | múltipla escolha | difícil | C | com imagem |
| 9N1.11-L5-14 | verdadeiro ou falso | fácil | falsa | com imagem |
| 9N1.11-L5-15 | múltipla escolha | fácil | A | com imagem |
| 9N1.11-L5-16 | numérica | fácil | sem letra | com imagem |
| 9N1.11-L5-17 | múltipla escolha | fácil | A | com imagem |
| 9N1.11-L5-18 | múltipla escolha | fácil | A | com imagem |
| 9N1.11-L5-19 | múltipla escolha | fácil | C | com imagem |
| 9N1.11-L5-20 | múltipla escolha | difícil | B | com imagem |
| 9N1.11-L5-21 | numérica | difícil | sem letra | com imagem |
| 9N1.11-L5-22 | numérica | fácil | sem letra | com imagem |
| 9N1.11-L5-23 | múltipla escolha | média | C | com imagem |
| 9N1.11-L5-24 | verdadeiro ou falso | fácil | verdadeira | com imagem |
| 9N1.11-L5-25 | numérica | fácil | sem letra | com imagem |
| 9N1.11-L5-26 | múltipla escolha | média | C | com imagem |
| 9N1.11-L5-27 | múltipla escolha | fácil | C | com imagem |
| 9N1.11-L5-28 | múltipla escolha | difícil | B | com imagem |
| 9N1.11-L5-29 | múltipla escolha | fácil | D | com imagem |
| 9N1.11-L5-30 | múltipla escolha | fácil | D | com imagem |
| 9N1.11-L5-31 | múltipla escolha | média | D | com imagem |
| 9N1.11-L5-32 | numérica | média | sem letra | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9N1.11-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 2 de 16: 9N1.8 (12 questões)

# Pedido: 12 questões da habilidade 9N1.8

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9N1.8

Identificar frações equivalentes.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 12 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 8; numérica: 3; verdadeiro ou falso: 1.
- Dificuldade: fáceis: 7; médias: 3; difíceis: 2.
- Letra da alternativa certa nas questões de múltipla escolha: A: 2; B: 2; C: 2; D: 2 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 1 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 12 das 12 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual das frações abaixo é equivalente a <span class=\"frac\"><span>2</span><span>5</span></span>?",
    "alternativas": [
      "<span class=\"frac\"><span>4</span><span>15</span></span>",
      "<span class=\"frac\"><span>2</span><span>10</span></span>",
      "<span class=\"frac\"><span>5</span><span>2</span></span>",
      "<span class=\"frac\"><span>6</span><span>15</span></span>"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! Multiplicando numerador e denominador por 3: 2 × 3 = 6 e 5 × 3 = 15 (<span class=\"frac\"><span>6</span><span>15</span></span>).",
    "explicacao_erro": "A resposta certa é <span class=\"frac\"><span>6</span><span>15</span></span>. Para obter uma fração equivalente, multiplique cima e baixo pelo mesmo número: 2 × 3 = 6 e 5 × 3 = 15.",
    "explicacao_alternativas": {
      "A": "O 2 foi multiplicado por 2 e o 5 por 3. Os dois precisam ser multiplicados pelo mesmo número.",
      "B": "Só o denominador foi multiplicado. O numerador também precisa: 2 × 2 = 4.",
      "C": "Numerador e denominador foram trocados."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Simplifique a fração <span class=\"frac\"><span>15</span><span>25</span></span> até obter sua forma irredutível.",
    "explicacao_acerto": "Correto! Dividindo 15 e 25 por 5, obtemos <span class=\"frac\"><span>3</span><span>5</span></span>.",
    "explicacao_erro": "Divida numerador e denominador por 5: 15 ÷ 5 = 3 e 25 ÷ 5 = 5, resultando em <span class=\"frac\"><span>3</span><span>5</span></span>.",
    "resposta": "3/5",
    "forma": "fracao_irredutivel",
    "erros_previstos": [
      {
        "resposta": "5/3",
        "motivo": "Inverteu numerador e denominador após simplificar."
      },
      {
        "resposta": "3/25",
        "motivo": "Dividiu só o numerador por 5 e não o denominador."
      }
    ]
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual das frações abaixo é equivalente a (2/5)?
- Simplificando a fração (12/16) até torná-la irredutível, obtemos:
- Qual número deve substituir o X para que as frações (4/7) e X/35 sejam equivalentes?
- Uma caixa tem 20 bolas: 8 são azuis, 7 são vermelhas e o restante é verde. Qual fração irredutível representa 
- Três amigos leram partes de um mesmo livro: Ana leu (1/2), Bruno leu (2/3) e Carla leu (3/6). Quais amigos ler
- Quantas frações equivalentes a (1/3) têm denominador menor que 20?
- Uma jarra com capacidade de 1 litro contém 600 mL de suco. Qual fração irredutível representa a parte VAZIA da
- A soma do numerador com o denominador de uma fração equivalente a (2/3) é igual a 35. Qual é essa fração?
- As frações (2/3) e (4/9) são equivalentes.
- Qual fração é equivalente a (2/3)?
- Qual é a forma irredutível da fração (12/18)?
- Ana acertou (3/5) das questões de um simulado e Bruno acertou (6/10) do mesmo simulado. Quem acertou mais ques
- Qual valor de x torna verdadeira a igualdade (3/4) = (x/20)?
- Simplifique a fração (15/25) até obter sua forma irredutível.
- Em uma turma de 24 alunos, 18 entregaram o trabalho no prazo. Escreva a fração irredutível que representa os a
- Qual das frações abaixo NÃO é equivalente a (4/7)?
- Para fazer um suco, Carla usou (3/4) de litro de água. Qual fração equivalente com denominador 100 representa 
- Reduzindo as frações (2/3) e (3/4) ao mesmo denominador comum positivo menor possível, quais frações obtemos?
- Qual é a fração irredutível equivalente a (36/48)?
- Em uma receita de bolo, a xícara medidora marca apenas em oitavos. Para medir (3/2) de xícara de farinha, quan
- Determine o valor de y na equivalência (5/8) = (35/y).
- Escreva a fração irredutível equivalente a (42/70).
- As frações (14/21) e (10/15) são equivalentes entre si.
- Ao multiplicar o numerador e o denominador da fração (2/5) por 4, obtemos a fração equivalente (8/20).
- Uma fração equivalente a (3/5) tem a soma de seu numerador com seu denominador igual a 64. Qual é essa fração?
- Três amigos compraram barras de chocolate iguais. Pedro comeu (4/6) da sua, Lucas comeu (6/9) da sua e Mateus 
- Qual é a fração irredutível equivalente a (108/144)?
- Uma fração equivalente a (4/9) tem denominador igual a 108. Qual é o numerador dessa fração?
- Existe uma fração equivalente a (3/7) cujo denominador é 50.
- Para que as frações sejam equivalentes, complete: (2/3) = ___/12.
- Qual fração abaixo é equivalente à parte pintada da barra mostrada na figura?
- Uma pizza foi dividida em 8 fatias iguais e a parte pintada foi servida. Qual fração equivalente representa es
- Observe a fração pintada na barra. Qual das opções apresenta uma fração equivalente a ela?
- Se cada fatia pintada do círculo fosse dividida em 2 partes iguais, qual fração equivalente à figura seria obt
- Na reta numérica, o ponto A marca a metade entre 0 e 1. Qual fração equivalente também ocupa exatamente o pont
- Na malha (4 × 3), a parte A representa a área de um canteiro. Qual fração equivalente representa essa região e
- A tabela mostra a fração de um muro pintada por quatro equipes. Quais duas equipes pintaram exatamente a mesma
- Qual fração com denominador 12 é equivalente à parte pintada da barra na figura?
- Escreva a fração irredutível equivalente à parte pintada da figura.
- Escreva a fração irredutível equivalente à parte pintada da barra.
- No gráfico de setores de uma turma de 18 alunos, escreva como fração irredutível a parte que escolheu Música.
- A tabela mostra pares de frações equivalentes. Qual número substitui o '?' na última linha? Escreva apenas o n
- A fração pintada na figura é equivalente a (1/2).
- A fração pintada na barra é equivalente a (2/3).
- Na reta numérica, o ponto B corresponde tanto a (3/4) quanto a (6/8).
- Na malha (6 × 4), o retângulo P está destacado. Se redesenharmos um jardim mantendo a mesma fração de área ocu
- A tabela mostra frações de concentração de tinta. Apenas UMA linha NÃO é equivalente às outras três. Qual é?
- Na reta numérica, o intervalo entre 0 e 1 está dividido em 5 partes iguais. Uma fração equivalente ao ponto C 
- Um painel decorativo é formado por quadrados iguais, como mostra a figura. Se outro painel de mesmo tamanho fo
- Uma barra de progresso foi dividida em partes iguais, como mostra a figura. Escreva, na forma de fração irredu
- Qual é a fração equivalente a (5/6) cujo denominador é igual a 42?
- Em um sorteio escolar, cada turma vendeu parte de um bloco de rifas. A turma A vendeu (9/12) do bloco, a turma

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 12 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9N1.8-L5-01 | numérica | fácil | sem letra | com imagem |
| 9N1.8-L5-02 | múltipla escolha | fácil | D | com imagem |
| 9N1.8-L5-03 | numérica | fácil | sem letra | com imagem |
| 9N1.8-L5-04 | múltipla escolha | difícil | B | com imagem |
| 9N1.8-L5-05 | múltipla escolha | fácil | C | com imagem |
| 9N1.8-L5-06 | múltipla escolha | fácil | A | com imagem |
| 9N1.8-L5-07 | múltipla escolha | média | C | com imagem |
| 9N1.8-L5-08 | múltipla escolha | difícil | A | com imagem |
| 9N1.8-L5-09 | numérica | fácil | sem letra | com imagem |
| 9N1.8-L5-10 | verdadeiro ou falso | média | verdadeira | com imagem |
| 9N1.8-L5-11 | múltipla escolha | média | B | com imagem |
| 9N1.8-L5-12 | múltipla escolha | fácil | D | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9N1.8-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 3 de 16: 9N1.7 (4 questões)

# Pedido: 4 questões da habilidade 9N1.7

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9N1.7

Representar frações menores ou maiores que a unidade por meio de representações pictóricas OU associar frações a representações pictóricas.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 4 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 3; numérica: 1; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 3; médias: 1; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 1; C: 1; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 4 das 4 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Um retângulo foi dividido em 6 partes iguais e 5 dessas partes foram pintadas. Qual fração representa a parte pintada?",
    "explicacao_acerto": "Correto! O total de partes iguais vai no denominador (6) e as partes pintadas vão no numerador (5): <span class=\"frac\"><span>5</span><span>6</span></span>.",
    "explicacao_erro": "A resposta certa é <span class=\"frac\"><span>5</span><span>6</span></span>. Coloque as partes pintadas em cima (5) e o total de divisões iguais embaixo (6).",
    "alternativas": [
      "<span class=\"frac\"><span>6</span><span>5</span></span>",
      "<span class=\"frac\"><span>5</span><span>6</span></span>",
      "<span class=\"frac\"><span>1</span><span>6</span></span>",
      "<span class=\"frac\"><span>5</span><span>1</span></span>"
    ],
    "correta": "B",
    "explicacao_alternativas": {
      "A": "Numerador e denominador foram invertidos.",
      "C": "Essa fração representa a parte que ficou sem pintar.",
      "D": "O total de partes iguais (6) deve ficar no denominador, e não 1."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Uma faixa foi dividida em 9 partes iguais e 4 partes estão pintadas de azul. Escreva a fração irredutível que representa a parte pintada de azul.",
    "explicacao_acerto": "Correto! 4 partes pintadas de um total de 9 partes iguais formam <span class=\"frac\"><span>4</span><span>9</span></span>.",
    "explicacao_erro": "Coloque as 4 partes pintadas no numerador e as 9 partes totais no denominador: <span class=\"frac\"><span>4</span><span>9</span></span>.",
    "resposta": "4/9",
    "forma": "fracao_irredutivel",
    "erros_previstos": [
      {
        "resposta": "5/9",
        "motivo": "Escreveu a fração da parte não pintada em vez da parte pintada."
      },
      {
        "resposta": "9/4",
        "motivo": "Inverteu numerador e denominador."
      }
    ]
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Uma barra de chocolate foi dividida em 8 pedaços iguais, e Marina comeu os 3 pedaços pintados na figura. Que f
- Em uma semana de 7 dias, choveu em 2 dias, pintados na figura. Qual fração representa os dias da semana em que
- A barra abaixo foi dividida em partes iguais. Que fração da barra está pintada?
- Um retângulo foi dividido em 6 partes iguais e 5 dessas partes foram pintadas. Qual fração representa a parte 
- Uma pizza foi cortada em 8 fatias iguais. Lucas comeu 3 fatias e sua irmã comeu 2 fatias. Qual fração da pizza
- Um círculo foi dividido em 4 setores iguais e 3 deles estão coloridos. Qual fração representa a parte colorida
- Para representar pictoricamente a fração (7/10) em uma barra dividida em 10 quadradinhos iguais, quantos quadr
- Uma faixa foi dividida em 9 partes iguais e 4 partes estão pintadas de azul. Escreva a fração irredutível que 
- Uma bandeja tem 12 empadas iguais, e 5 delas já foram vendidas. Escreva a fração irredutível que representa as
- Duas barras idênticas foram divididas em 4 partes iguais cada uma. A primeira barra está totalmente pintada e 
- Na lanchonete, dois sanduíches inteiros foram cortados ao meio cada um, e mais meio sanduíche foi colocado no 
- Qual representação pictórica corresponde à fração (9/5)?
- Um quadrado grande foi dividido em 16 quadradinhos iguais e 12 estão pintados. Qual fração irredutível represe
- Três tortas iguais foram divididas em 6 fatias cada. Se 13 fatias foram servidas aos convidados, qual fração r
- Três círculos idênticos foram divididos em 3 setores iguais cada. Dois círculos estão totalmente pintados e o 
- Uma grade retangular tem 5 linhas e 4 colunas de quadradinhos iguais, com 15 quadradinhos pintados. Escreva a 
- Uma fração cujo numerador é maior que o denominador representa sempre uma quantidade maior que uma figura inte
- Dois retângulos iguais divididos em 5 partes, com todas as partes pintadas, representam a fração (10/5) ou 2 i
- Um retângulo foi dividido em 3 faixas verticais iguais. A primeira faixa foi dividida ao meio e apenas 1 dessa
- Para uma festa, foram compradas 4 barras de chocolate iguais, cada uma dividida em 6 quadradinhos. Após a fest
- Em uma figura formada por 8 triângulos iguais, 6 estão pintados. Se dividirmos cada triângulo ao meio, quantos
- Quatro quadrados iguais foram divididos em 8 triângulos cada um. Três quadrados estão totalmente pintados e o 
- Se um círculo é dividido em 4 partes desiguais (umas maiores e outras menores) e 1 parte é pintada, essa parte
- Observe o círculo na figura. Qual fração representa a parte pintada?
- Um jardim foi dividido em 12 canteiros iguais e 7 deles já receberam flores. Escreva a fração irredutível que 
- Na figura, a barra está dividida em partes iguais. Que fração corresponde à parte pintada?
- Para representar a fração (5/12) em um tabuleiro dividido em 12 casas iguais, quantas casas devem ser pintadas
- Considerando cada barra da figura como 1 inteiro, a região pintada representa a fração (7/5).
- Uma receita pede (3/2) de xícara de farinha. Usando xícaras idênticas divididas ao meio, como essa medida apar
- Observe a malha quadriculada na figura. Qual fração irredutível representa a parte pintada?
- Um confeiteiro usa formas retangulares iguais, cada uma dividida em 6 pedaços. Para entregar um pedido de (17/
- Escreva a fração irredutível que representa a parte pintada da fita na figura.
- Qual representação por barras corresponde à fração (4/3)?
- Na figura, cada círculo representa 1 inteiro. Qual fração corresponde ao total de setores pintados?
- Em um álbum ilustrado, um quadro inteiro é formado por 8 figurinhas iguais. Se um aluno colou 1 quadro inteiro
- Cada barra na figura representa 1 litro de tinta dividido em 4 partes iguais. Que fração de litro está pintada
- Um retângulo está dividido em 4 colunas iguais. Se cada coluna for cortada em 3 quadradinhos iguais e pintarmo
- Como a barra da figura tem 4 faixas e 1 faixa está pintada, a parte pintada representa exatamente (1/4) da bar
- Qual fração representa a parte pintada do círculo na figura?
- A barra mostra a carga restante da bateria de um tablet. Qual fração representa a parte ainda carregada (pinta
- Observe os dois discos iguais divididos em 3 partes. Qual fração representa o total pintado?
- Na reta numérica, o intervalo entre 0 e 1 está dividido em 4 partes iguais. Que fração corresponde ao ponto A?
- Na malha que representa um jardim retangular de 4 por 3 quadradinhos, a região destacada é de flores. Que fraç
- O gráfico mostra a preferência de uma turma de 20 alunos por três cores. Que fração irredutível representa os 
- Escreva a fração irredutível que representa a parte pintada na figura.
- A parte pintada da figura representa exatamente a fração (1/3).
- Na reta numérica, o intervalo entre 1 e 2 está dividido em 5 partes iguais. Qual fração imprópria representa o
- As barras iguais da figura estão divididas em 8 partes. Escreva como fração irredutível a parte que FALTA para
- Na malha (6 × 5), duas regiões em destaque (A e B) serão pintadas. Que fração irredutível da malha INTEIRA cor
- A tabela mostra quantas barras de chocolate (de 8 pedaços cada) foram abertas e quantos pedaços foram comidos.

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 4 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9N1.7-L5-01 | numérica | fácil | sem letra | com imagem |
| 9N1.7-L5-02 | múltipla escolha | fácil | C | com imagem |
| 9N1.7-L5-03 | múltipla escolha | média | A | com imagem |
| 9N1.7-L5-04 | múltipla escolha | fácil | B | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9N1.7-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 4 de 16: 9N1.9 (4 questões)

# Pedido: 4 questões da habilidade 9N1.9

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9N1.9

Converter uma representação de um número racional positivo para outra representação.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 4 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 3; numérica: 1; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 3; médias: 1; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 1; C: 1; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 4 das 4 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "media",
    "contextualizada": false,
    "enunciado": "Qual número decimal corresponde à fração <span class=\"frac\"><span>3</span><span>4</span></span>?",
    "alternativas": [
      "0,75",
      "0,34",
      "3,4",
      "0,25"
    ],
    "correta": "A",
    "explicacao_acerto": "Correto! Dividindo 3 por 4 obtemos 0,75.",
    "explicacao_erro": "A resposta certa é 0,75. Uma fração representa uma divisão: 3 ÷ 4 = 0,75.",
    "explicacao_alternativas": {
      "B": "Os algarismos 3 e 4 foram juntados. A fração é a divisão 3 ÷ 4.",
      "C": "Os algarismos 3 e 4 foram juntados. A fração é a divisão 3 ÷ 4.",
      "D": "0,25 é <span class=\"frac\"><span>1</span><span>4</span></span>. <span class=\"frac\"><span>3</span><span>4</span></span> é três vezes isso: 0,75."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Converta a fração <span class=\"frac\"><span>3</span><span>5</span></span> para a forma decimal.",
    "explicacao_acerto": "Correto! Multiplicando <span class=\"frac\"><span>3</span><span>5</span></span> por 2 em cima e embaixo temos <span class=\"frac\"><span>6</span><span>10</span></span> = 0,6.",
    "explicacao_erro": "Divida 3 por 5 (ou escreva <span class=\"frac\"><span>6</span><span>10</span></span>) para obter 0,6.",
    "conta": "3 ÷ 5",
    "resposta": "0,6",
    "forma": "decimal",
    "erros_previstos": [
      {
        "resposta": "0,35",
        "motivo": "Apenas juntou o 3 e o 5 após a vírgula em vez de dividir 3 por 5."
      },
      {
        "resposta": "3,5",
        "motivo": "Separou numerador e denominador por vírgula."
      }
    ]
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual número decimal corresponde à fração (3/4)?
- A fração (3/4) equivale a qual porcentagem?
- Qual número decimal é equivalente à fração (3/10)?
- Qual fração irredutível é equivalente ao número decimal 0,5?
- Uma garrafa contém (1/4) de litro de suco. Qual número decimal representa essa quantidade em litros?
- Qual número decimal corresponde a 75%?
- Converta a fração (3/5) para a forma decimal.
- Em uma loja, um produto teve desconto de 20%. Escreva essa porcentagem na forma de fração irredutível.
- Qual porcentagem é equivalente à fração (3/8)?
- Em uma bateria de celular carregada até 0,45 de sua capacidade total, qual porcentagem da bateria está carrega
- Qual fração irredutível corresponde ao número decimal 1,25?
- Qual número decimal é equivalente à fração (7/20)?
- Uma pesquisa mostrou que 0,6 dos moradores de um bairro usam transporte público. Qual fração irredutível repre
- Converta o número decimal 0,36 para fração irredutível.
- Qual é a representação decimal da fração (9/4)?
- A fração (1/3) tem como representação decimal a dízima periódica 0,333...
- A porcentagem 8% é equivalente ao número decimal 0,08.
- Qual fração irredutível gera a dízima periódica simples 0,444...?
- Em uma loja, um desconto de 12,5% foi anunciado em um cartaz. Qual fração irredutível representa esse desconto
- Qual sequência apresenta três representações equivalentes do mesmo número racional?
- Determine a fração geratriz irredutível da dízima periódica 0,151515...
- A fração (7/15) possui representação decimal exata (finita).
- Ligue cada porcentagem à fração irredutível de mesmo valor.
- Qual número decimal corresponde à parte pintada da barra mostrada na figura?
- Qual porcentagem corresponde à parte pintada do círculo na figura?
- A barra indica o progresso de um download. Qual porcentagem já foi concluída (parte pintada)?
- Na reta numérica, o intervalo entre 0 e 1 está dividido em 5 partes iguais. Qual número decimal corresponde ao
- No gráfico de setores de uma pesquisa, qual fração irredutível corresponde à porcentagem do setor Ônibus?
- A tabela mostra descontos de lojas. Qual número decimal representa o desconto da loja destacada?
- Qual número decimal representa a parte pintada da figura?
- Na malha (5 × 4), a região destacada representa a parte pavimentada de um pátio. Qual porcentagem do pátio est
- Converta a parte pintada da barra para a forma decimal.
- No gráfico de setores, escreva a porcentagem do setor Cinema na forma decimal.
- A parte pintada da figura corresponde exatamente a 50% do círculo.
- A parte pintada da barra representa o número decimal 0,25.
- Na reta numérica, o ponto C representa tanto 1,5 quanto 150%.
- O gráfico mostra a nota (de 0 a 10) de quatro alunos. Que fração irredutível do total possível (10) representa
- Converta a fração (1/5) para a forma decimal.
- O número decimal 0,4 equivale à porcentagem 4%.
- Na malha (5 × 4), o espaço destacado R representa uma quadra. Escreva a área ocupada pela quadra como número d
- Qual porcentagem representa o total pintado nas duas barras idênticas da figura?
- Na reta numérica, o intervalo entre 0 e 1 está dividido em 5 partes iguais. Qual porcentagem corresponde ao po
- A tabela mostra frações de desconto. Escreva o desconto da linha destacada na forma decimal.
- A tabela compara conversões entre fração, decimal e porcentagem. Em qual linha há um ERRO?
- Na malha (10 × 4), o triângulo T está destacado. Qual porcentagem da área total da malha é ocupada por T?
- O gráfico mostra o número de medalhas conquistadas por cada escola. Escreva na forma decimal a parte das medal
- A jarra graduada da figura tem capacidade de 1 litro, dividida em partes iguais. Que porcentagem da jarra está
- O gráfico mostra a quantidade de garrafas recicladas por uma equipe em quatro semanas. Qual número decimal rep
- Escreva a porcentagem 65% na forma de fração irredutível.
- Na reta numérica da figura, o trecho entre 1 e 2 está dividido em partes iguais. Qual número decimal correspon
- Em uma corrida de 25 km, um ciclista já percorreu (17/25) do trajeto. Escreva essa fração na forma decimal.
- Qual fração irredutível corresponde ao número decimal 0,15?

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 4 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9N1.9-L5-01 | numérica | fácil | sem letra | com imagem |
| 9N1.9-L5-02 | múltipla escolha | média | A | com imagem |
| 9N1.9-L5-03 | múltipla escolha | fácil | B | com imagem |
| 9N1.9-L5-04 | múltipla escolha | fácil | C | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9N1.9-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 5 de 16: 9N1.10 (2 questões)

# Pedido: 2 questões da habilidade 9N1.10

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9N1.10

Determinar uma fração geratriz para uma dízima periódica.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 2 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 2; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 2; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 1; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 2 das 2 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é a fração geratriz da dízima periódica <strong>0,555...</strong>?",
    "alternativas": [
      "<span class=\"frac\"><span>5</span><span>9</span></span>",
      "<span class=\"frac\"><span>5</span><span>10</span></span>",
      "<span class=\"frac\"><span>1</span><span>5</span></span>",
      "<span class=\"frac\"><span>5</span><span>99</span></span>"
    ],
    "correta": "A",
    "explicacao_acerto": "Correto! Como o período tem apenas 1 algarismo (5), colocamos 5 sobre 9.",
    "explicacao_erro": "A resposta certa é 5/9. Dízimas simples com 1 algarismo no período têm denominador 9.",
    "explicacao_alternativas": {
      "B": "5/10 = 0,5 (decimal exato).",
      "C": "1/5 = 0,2 (decimal exato).",
      "D": "5/99 gera a dízima 0,050505..."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Escreva a fração geratriz irredutível da dízima periódica <strong>0,777...</strong> (use barra, por exemplo: 1/2).",
    "resposta": "7/9",
    "forma": "fracao_irredutivel",
    "erros_previstos": [
      {
        "resposta": "7/10",
        "motivo": "7/10 é o decimal exato 0,7. Para a dízima 0,777..., o denominador é 9."
      },
      {
        "resposta": "7/99",
        "motivo": "Como o período tem apenas 1 algarismo (7), usamos apenas um 9 no denominador."
      }
    ],
    "explicacao_acerto": "Correto! 0,777... tem período 7 (1 algarismo), portanto sua fração geratriz é 7/9.",
    "explicacao_erro": "A fração geratriz de 0,777... é 7/9."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual é a fração geratriz da dízima periódica 0,555...?
- Qual fração irredutível representa a dízima periódica 0,333...?
- Qual é a fração geratriz da dízima periódica 0,171717...?
- Ao dividir uma barra de chocolate igualmente entre 9 colegas, Ana obteve na calculadora 0,222... para cada par
- A fração geratriz irredutível da dízima periódica 1,333... é:
- Qual é a fração geratriz irredutível da dízima composta 0,1666...?
- Em uma receita, um cozinheiro precisou medir 0,454545... de litro de leite. Escrevendo essa medida como fração
- Qual é o valor da expressão 0,333... + 0,1666... na forma de fração irredutível?
- Qual é a fração geratriz irredutível de 0,2353535...?
- Um aluno calculou 2,1333... como resultado de uma medição e precisa multiplicá-lo por 15 para obter a medida e
- Escreva a fração geratriz irredutível da dízima periódica 0,777... (use barra, por exemplo: 1/2).
- Escreva a fração geratriz irredutível da dízima periódica 0,242424....
- Qual é a fração geratriz irredutível de 0,1222...?
- Julgue a afirmação: "A dízima periódica 0,888... é equivalente à fração (8/9)."
- Julgue a afirmação: "A fração geratriz de 0,999... é menor que 1."
- Observe a tabela com dízimas periódicas simples. Qual fração geratriz completa o valor de 0,222...?
- Na reta numérica, o ponto A corresponde a 0,666... Qual fração irredutível representa A?
- A fração pintada no disco (1 parte de 3) corresponde a qual dízima periódica?
- A barra representa a fração (1/9). Qual é a forma decimal dessa fração?
- A tabela mostra 4 dízimas. Qual é o período da dízima destacada?
- Qual é o numerador da fração geratriz de 0,777... (com denominador 9)?
- Qual é a fração geratriz irredutível de 0,888... apresentada na barra? Escreva como a/b.
- A fração (1/3) mostrada no gráfico de setores (33,3%) é a geratriz de 0,333...
- A dízima 0,999... equivale exatamente a 1 (ponto marcado na reta).
- O gráfico de colunas indica o valor do denominador usado na geratriz de 1, 2 ou 3 algarismos no período. Qual 
- Qual é a fração geratriz de 0,444...?
- Qual é a fração geratriz de 0,121212... em forma simplificada?
- Qual é o período de 2,353535...?
- A fração (7/9) corresponde a qual decimal?
- Qual das dízimas abaixo é periódica composta?
- Qual é a fração geratriz de 0,666... na forma irredutível? Escreva como a/b.
- Quantos algarismos tem o período de 0,246246246...?
- A fração (5/9) é igual a 0,5.
- A fração (10/9) representa a dízima 1,111...
- Qual é a fração geratriz de 1,333...?
- Observe a tabela com dízimas maiores que 1. Qual fração geratriz corresponde a 2,333...?
- Na reta numérica, o ponto M representa 0,252525... + 0,111... Que dízima é M?
- A tabela mostra a regra para dízima periódica composta. Qual é a fração geratriz de 0,1666...?
- Escreva a fração irredutível correspondente a 0,272727... (ponto A da reta). Use a/b.
- O gráfico de colunas compara os valores decimais de três frações. Qual fração tem exatamente 0,151515... como 
- Qual é o resultado da fração (1/6) em decimal?
- Qual é a fração geratriz irredutível de 0,454545... exibida na tabela? Escreva como a/b.
- Na malha, o retângulo representa um terreno cuja largura é 0,333... hm e o comprimento é 3 hm. Qual é a área e
- A tabela traz uma dízima composta. Qual é a fração geratriz irredutível de 0,2333...?
- Qual é o resultado exato de 0,666... × 1,5?
- Qual é o valor de 0,333... + 0,1666... na forma de fração irredutível? Escreva como a/b.
- Observe a tabela com dízimas. Qual é a fração geratriz irredutível de 1,222...?
- Se p/q é a fração geratriz irredutível de 0,090909... (destacada), qual é o valor de p + q?

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 2 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9N1.10-L5-01 | múltipla escolha | fácil | A | com imagem |
| 9N1.10-L5-02 | múltipla escolha | fácil | B | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9N1.10-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 6 de 16: 9A2.2 (2 questões)

# Pedido: 2 questões da habilidade 9A2.2

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9A2.2

Resolver problemas que envolvam cálculo do valor numérico de expressões algébricas.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 2 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 2; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 2; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 1; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 2 das 2 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é o valor numérico da expressão <strong>4x + 7</strong> quando <strong>x = 3</strong>?",
    "alternativas": [
      "50",
      "14",
      "19",
      "12"
    ],
    "correta": "C",
    "explicacao_acerto": "Correto! 4·3 + 7 = 12 + 7 = 19.",
    "explicacao_erro": "A resposta certa é 19, pois 4·3 = 12 e 12 + 7 = 19.",
    "explicacao_alternativas": {
      "A": "x não se junta como algarismo formando 43.",
      "B": "4x significa 4 vezes x (4·3 = 12), não 4 + 3.",
      "D": "Faltou somar 7 após multiplicar 4 por 3."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Calcule o valor numérico da expressão <strong>5x − 3</strong> para <strong>x = 6</strong>.",
    "resposta": "27",
    "erros_previstos": [
      {
        "resposta": "30",
        "motivo": "Você calculou 5·6 = 30, mas esqueceu de subtrair 3."
      },
      {
        "resposta": "15",
        "motivo": "Multiplicamos 5 por 6 primeiro (30), e só depois subtraímos 3."
      }
    ],
    "explicacao_acerto": "Correto! 5·6 − 3 = 30 − 3 = 27.",
    "explicacao_erro": "Substituindo x = 6: 5·6 − 3 = 30 − 3 = 27."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual é o valor numérico da expressão 4x + 7 quando x = 3?
- Para a = 5 e b = 2, quanto vale a expressão 3a − 2b?
- Um aplicativo de transporte cobra uma corrida pela fórmula P = 5 + 2,5·d, em que P é o preço em reais e d é a 
- Qual é o valor de x² − 4x + 1 quando x = −2?
- O lucro mensal L (em reais) de uma barraca de lanches é dado por L = 12·q − 350, onde q é a quantidade de lanc
- Calcule o valor numérico de (m² + n/2) para m = 4 e n = −6.
- A energia cinética de um corpo é dada por E = (m·v²/2). Qual é o valor de E quando m = 4 e v = 5?
- Para x = (1/2) e y = −(1/3), qual é o valor de 6x − 9y?
- Considere a expressão (x² − y²/x − y). Calculando seu valor para x = 5 e y = −3, obtemos:
- A nota final N de um concurso é calculada por N = (3·P + 2·R/5), onde P é a nota da prova objetiva e R é a not
- Calcule o valor numérico da expressão 5x − 3 para x = 6.
- Calcule o valor numérico de a² + 3b quando a = −4 e b = 2.
- A área de um trapézio é calculada por A = ((B + b)·h/2). Se B = 10,5, b = 5,5 e h = 4, qual é o valor de A?
- Julgue a afirmação: "O valor numérico da expressão 2x + 1 para x = 0 é igual a 1."
- Julgue a afirmação: "Para x = −1, o valor numérico de x² + x é igual a 2."
- Qual é o valor numérico de 3x + 5 quando x = 4?
- Calcule o valor de 2a + b para a = 5 e b = 3.
- Para x = 0, a expressão 5x + 9 vale 9.
- Qual é o valor de x² − 1 quando x = 5?
- Calcule 7x − 10 para x = 3.
- A área de um quadrado de lado L é A = L². Se L = 6 m, qual é a área?
- Para x = −2, o valor de x² é −4.
- Qual é o valor de m − n para m = 12 e n = 7?
- Se x = 2 e y = 4, quanto vale x + 2y?
- Para k = 1, a expressão 4k + 6 vale 10.
- O custo de imprimir n cópias é C = 2n + 5. Quanto custam 6 cópias?
- Qual é o valor de 10 − 2x para x = 3?
- Calcule 3(x + 2) quando x = 5.
- Para x = 3, as expressões 2x + 4 e x + 7 têm o mesmo valor numérico.
- Qual é o valor de x/2 + 3 quando x = 8?
- Se a = 2 e b = 3, calcule a · b + 4.
- A área de um triângulo é A = (b·h)/2. Para b = 10 e h = 4, qual é a área?
- Para x = 1, quanto vale x² + x + 1?
- Qual é o valor de 2x − 5 quando x = 2?
- Calcule o valor de x² − 3x + 2 para x = −2.
- Se a = −1 e b = 3, qual é o valor de a² − 2ab + b²?
- O volume de um bloco retangular é V = a·b·c. Se a = 5, b = 3 e c = 4, qual é o volume?
- Para x = 1/2, qual é o valor de 4x² + 2x?
- Em uma conversão de temperatura aproximada, F = 1,8C + 32. Para C = 20, qual é o valor de F?
- Qual é o valor de (x + y)/(x − y) para x = 6 e y = 2?
- Se x = 3, qual é o valor de 2x³ − x²?
- Qual expressão resulta em 0 quando x = −2?
- Se x = −1 e y = −2, calcule x²y − xy².
- Qual é o valor de (a² − b²)/(a + b) para a = 17 e b = 13?
- A distância entre dois pontos no plano é dada por √((x₂ − x₁)² + (y₂ − y₁)²). Para A(1, 2) e B(4, 6), qual é a
- Se x + 1/x = 4, qual é o valor de x² + 1/x²?
- Calcule o valor de √(b² − 4ac) quando a = 2, b = −5, c = 2.
- Qual é o valor numérico de (x³ − y³)/(x − y) quando x = 3 e y = 1?

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 2 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9A2.2-L5-01 | múltipla escolha | fácil | A | com imagem |
| 9A2.2-L5-02 | múltipla escolha | fácil | B | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9A2.2-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 7 de 16: 9A2.3 (1 questões)

# Pedido: 1 questões da habilidade 9A2.3

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9A2.3

Resolver problemas que possam ser representados por sistema de equações de 1º grau com duas incógnitas.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é a solução do sistema <strong>x + y = 14</strong> e <strong>x − y = 4</strong>?",
    "alternativas": [
      "x = 10 e y = 4",
      "x = 9 e y = 5",
      "x = 8 e y = 6",
      "x = 5 e y = 9"
    ],
    "correta": "B",
    "explicacao_acerto": "Correto! Somando as equações: 2x = 18 → x = 9; logo y = 14 − 9 = 5.",
    "explicacao_erro": "A resposta certa é x = 9 e y = 5 (9 + 5 = 14 e 9 − 5 = 4).",
    "explicacao_alternativas": {
      "A": "10 − 4 = 6, não 4.",
      "C": "8 − 6 = 2, não 4.",
      "D": "5 − 9 = −4, não +4."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "A soma de dois números é <strong>25</strong> e a diferença entre eles é <strong>7</strong>. Qual é o valor do <strong>maior</strong> número?",
    "resposta": "16",
    "erros_previstos": [
      {
        "resposta": "9",
        "motivo": "9 é o menor número; a pergunta pede o maior (16 + 9 = 25)."
      },
      {
        "resposta": "32",
        "motivo": "32 é o valor de 2x (25 + 7); faltou dividir por 2."
      }
    ],
    "explicacao_acerto": "Correto! Somando x + y = 25 e x − y = 7, temos 2x = 32 → x = 16.",
    "explicacao_erro": "2x = 25 + 7 = 32, logo o maior número é x = 16."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual é a solução do sistema x + y = 14 e x − y = 4?
- Júlia e Marcos têm juntos R$ 80,00. Sabendo que Júlia tem R$ 20,00 a mais que Marcos, quanto Marcos possui?
- Um lanche e um suco custam juntos R$ 19,00. Dois lanches e um suco custam R$ 31,00. Qual é o preço de um lanch
- Resolvendo o sistema 2x + y = 13 e x + 2y = 11, o valor do produto x · y é:
- Em um cinema foram vendidos 120 ingressos, entre inteiras (R$ 30,00) e meias-entradas (R$ 15,00), arrecadando 
- Um sítio cria galinhas (2 pés) e porcos (4 pés). Contando os animais, são 22 cabeças e 64 pés. Quantos porcos 
- No sistema 3x − 2y = 12 e x = 2y, qual é o valor de x?
- Uma prova tinha 30 questões. Cada resposta certa valia 5 pontos e cada resposta errada descontava 2 pontos. Se
- Em uma loja, 3 camisetas e 2 bonés custam R$ 170,00. Já 2 camisetas e 3 bonés custam R$ 155,00. Quanto custa 1
- Um retângulo tem perímetro de 38 cm, e a medida do comprimento excede a da largura em 5 cm. Qual é a área dess
- A soma de dois números é 25 e a diferença entre eles é 7. Qual é o valor do maior número?
- Em uma caixa há 25 moedas, sendo algumas de R$ 0,50 e outras de R$ 1,00, totalizando R$ 18,50. Quantas moedas 
- Dado o sistema 3x + 2y = 26 e 2x − y = 8, calcule o valor de x + y.
- Julgue a afirmação: "O par ordenado (x = 4, y = 2) é solução do sistema x + y = 6 e 2x − y = 6."
- Julgue a afirmação: "O par ordenado (x = 5, y = 3) é solução do sistema x + y = 8 e 2x + y = 11."
- Qual é a solução do sistema x + y = 10 e x − y = 2?
- Dois livros custam juntos R$ 50 e um custa R$ 10 a mais que o outro. Qual é o preço do livro mais caro?
- O par (3, 2) é solução do sistema x + y = 5 e 2x − y = 4.
- No sistema x + y = 9 e y = 2x, qual é o valor de x?
- Num estacionamento há 12 veículos entre carros e motos, totalizando 34 rodas. Qual sistema modela o problema (
- Resolva x + y = 8 e x − y = 0. Qual é o valor de x?
- No plano cartesiano, a solução de um sistema possível e determinado corresponde ao ponto de interseção das dua
- Qual ponto é a solução do sistema representado no gráfico?
- A soma das idades de dois irmãos é 20 e a diferença é 4. Qual é a idade do mais velho?
- No sistema x + y = 11 e x = 7, quanto vale y?
- O sistema x + y = 4 e x + y = 7 tem infinitas soluções.
- Em 2x + y = 10 e y = 2, qual é o valor de x?
- Um bilhete adulto custa R$ 10 e infantil R$ 5. Se foram vendidos 3 adultos e 4 infantis, qual foi a arrecadaçã
- No sistema x − y = 3 e x = 9, qual é o valor de y?
- A soma de dois números é 15 e eles são iguais; logo cada um vale 7,5.
- Qual par é solução de x + y = 6 e x = y?
- Qual é o valor de x + y se x = 4 e y = 11?
- No sistema x + y = 12 e x − y = 6, quanto vale y?
- Em uma cesta há 16 frutas entre laranjas e maçãs. Se há 10 laranjas, quantas maçãs há?
- Qual método elimina diretamente a variável y em x + y = 9 e x − y = 1?
- No estacionamento há 12 veículos (carros e motos) e 34 rodas. Quantos são os carros?
- Numa prova de 20 questões, cada acerto vale 3 pontos e cada erro perde 1 ponto. Um aluno fez 40 pontos. Quanta
- Qual é o valor de x no sistema 2x + y = 11 e x − y = 1?
- Três cadernos e duas canetas custam R$ 34; um caderno e duas canetas custam R$ 14. Qual é o preço de 1 caderno
- Um retângulo tem perímetro 24 cm e a base tem 2 cm a mais que a altura. Quanto mede a base?
- No sistema 3x − y = 7 e x + y = 5, qual é o par solução?
- Em uma fazenda há galinhas e coelhos: 15 cabeças e 42 pés. Quantos coelhos há?
- Resolvendo x = 2y e 3x + y = 14, qual é o valor de x + y?
- Dois cafés e três pães custam R$ 19; três cafés e dois pães custam R$ 21. Quanto custa 1 café?
- Qual é o valor de x · y na solução de 2x + 3y = 13 e x − y = −1?
- A soma de dois números é 30. O dobro do primeiro menos o triplo do segundo é 10. Qual é o primeiro número?
- Para qual valor de k o sistema x + 2y = 5 e 2x + ky = 10 tem infinitas soluções?
- Em um caixa há notas de R$ 5 e R$ 10, totalizando 14 notas e R$ 100. Quantas notas de R$ 10 há?
- Duas retas se cruzam em (x, y) com x + y = 7 e 2x − y = 5. Qual é a área do triângulo formado por esse ponto e

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9A2.3-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9A2.3-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 8 de 16: 9G1.9 (3 questões)

# Pedido: 3 questões da habilidade 9G1.9

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.9

Identificar retas ou segmentos de retas concorrentes, paralelos ou perpendiculares.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 3 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 2; numérica: 1; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 2; médias: 1; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 1; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 3 das 3 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": true,
    "enunciado": "Os trilhos de uma linha férrea reta mantêm sempre a mesma distância entre si e nunca se cruzam. Geometricamente, eles representam retas:",
    "alternativas": [
      "concorrentes",
      "perpendiculares",
      "paralelas",
      "coincidentes"
    ],
    "correta": "C",
    "explicacao_acerto": "Correto! Retas no mesmo plano que mantêm distância constante e não têm ponto em comum são paralelas.",
    "explicacao_erro": "A resposta certa é paralelas, pois não se cruzam em nenhum ponto.",
    "explicacao_alternativas": {
      "A": "Concorrentes se encontram em um ponto.",
      "B": "Perpendiculares se cruzam formando 90°.",
      "D": "Coincidentes são a mesma reta sobreposta."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Duas retas concorrentes formam um ângulo de <strong>115°</strong>. Qual é a medida (em graus) do ângulo agudo vizinho a ele?",
    "resposta": "65",
    "erros_previstos": [
      {
        "resposta": "115",
        "motivo": "115° é o ângulo oposto pelo vértice; o vizinho é suplementar (180° − 115° = 65°)."
      },
      {
        "resposta": "75",
        "motivo": "180 − 115 = 65, não 75."
      }
    ],
    "explicacao_acerto": "Correto! 180° − 115° = 65°.",
    "explicacao_erro": "Ângulos adjacentes suplementares somam 180°: 180 − 115 = 65°."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Os trilhos de uma linha férrea reta mantêm sempre a mesma distância entre si e nunca se cruzam. Geometricament
- Qual símbolo matemático indica que a reta r é perpendicular à reta s?
- Um relógio analógico marca exatamente 3 horas. Os ponteiros das horas e dos minutos formam um ângulo de 90°. A
- Em um plano, duas retas concorrentes se cruzam formando um ângulo de 42°. Quanto mede cada um dos dois ângulos
- Se no mesmo plano temos r // s (r paralela a s) e t ⊥ r (t perpendicular a r), então podemos afirmar que a ret
- Em um mapa de ruas de um bairro: a Rua A é paralela à Rua B, e a Avenida Central é perpendicular à Rua A. Um m
- Quantos pontos em comum possuem duas retas concorrentes e distintas?
- Duas retas concorrentes formam dois ângulos opostos pelo vértice que medem (3x − 15)° e (x + 25)°. Qual é a me
- No plano, sejam r e s duas retas perpendiculares a uma mesma reta t. Sobre as retas r e s (sendo distintas), p
- Em uma caixa em forma de paralelepípedo (como uma sala de aula), observe a aresta horizontal da frente no teto
- Duas retas concorrentes formam um ângulo de 115°. Qual é a medida (em graus) do ângulo agudo vizinho a ele?
- Duas retas são perpendiculares quando formam 90°. Se uma reta r forma um ângulo de (2x + 10)° com a reta s e s
- No cruzamento de duas retas concorrentes, dois ângulos vizinhos (suplementares) medem (4x − 10)° e (2x + 10)°.
- Julgue a afirmação: "Toda reta perpendicular é também uma reta concorrente, pois se cruza com a outra em um po
- Julgue a afirmação: "No plano, duas retas que se cruzam formando um ângulo de 60° são chamadas de perpendicula
- As linhas de um caderno pautado, que mantêm sempre a mesma distância entre si e não se cruzam, são:
- Duas retas perpendiculares formam entre si um ângulo de 90°.
- Em quantos pontos se cruzam duas retas concorrentes distintas?
- Os lados opostos de um retângulo são segmentos paralelos.
- No plano cartesiano, as retas x = 1 e x = 4 são:
- Qual é o ângulo formado entre duas retas perpendiculares (em graus)?
- No plano, se duas retas não têm ponto em comum, elas são:
- Duas retas coincidentes possuem infinitos pontos em comum.
- Quantos pares de lados perpendiculares se encontram nos 4 cantos de um quadrado?
- A reta y = 2 e a reta x = 3 no plano cartesiano são:
- Se duas retas paralelas são cortadas por uma reta transversal, quantos ângulos são formados ao todo?
- Os degraus horizontais de uma escada de mão são segmentos:
- Um triângulo pode ter dois lados paralelos entre si.
- Qual é a medida do menor ângulo formado por duas retas concorrentes se o maior mede 120°?
- Duas retas r e s, no mesmo plano, nunca se encontram. Dizemos que:
- Quantos pares de lados paralelos tem um hexágono regular?
- As retas que formam os eixos x e y do plano cartesiano são:
- No plano cartesiano, as retas y = 3x + 2 e y = 3x − 4 são:
- Se duas retas paralelas r e s estão a 5 cm de distância e s e t estão a 3 cm (com s entre r e t), qual é a dis
- Se uma reta r é paralela a s, e s é perpendicular a t, então r e t são:
- Duas retas concorrentes formam ângulos opostos pelo vértice 2x e x + 30°. Qual é o valor de x?
- Em um cubo, quantas arestas são paralelas a uma determinada aresta (não contando ela própria)?
- Para qual valor de m as retas y = (m − 1)x + 3 e y = 4x − 2 são paralelas?
- Para que y = mx + 1 seja perpendicular a y = 2x − 3, qual deve ser o valor de m?
- No plano cartesiano, qual é o número de pares de retas perpendiculares entre as 4 retas: x = 0, x = 2, y = 0, 
- Um ponto P está fora de uma reta r. Quantas retas passam por P e são paralelas a r?
- Qual é a condição para que duas retas ax + by = c e dx + ey = f (não verticais) sejam paralelas?
- As retas r e s representadas na figura mantêm sempre a mesma distância entre si e não se encontram. Elas são:
- No retângulo ABCD da figura, quantos pares de lados opostos são paralelos? Escreva apenas o número.
- De acordo com a figura, as retas r e s são paralelas entre si.
- As retas u e v mostradas na figura se cruzam formando um ângulo de 55°. Como elas são classificadas?
- Quantos graus mede cada um dos quatro ângulos formados por duas retas perpendiculares? Escreva apenas o número
- Se uma reta r é paralela a uma reta s, e s é paralela a uma reta t (r // s e s // t), qual é a relação entre r
- Os trilhos retos de uma ferrovia, vistos de cima em um trecho plano, representam um exemplo de segmentos:
- No croqui de bairro da figura, a Rua A e a Rua B são paralelas, a Rua C é perpendicular a ambas e a Av. D cruz
- Em um plano, duas retas distintas que têm exatamente um ponto em comum são chamadas de:
- Em um trapézio comum (que não é paralelogramo), quantos pares de lados são paralelos? Escreva apenas o número.
- No hexágono regular ABCDEF mostrado na figura, os lados destacados AB e ED são:

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 3 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.9-L5-01 | múltipla escolha | fácil | A | com imagem |
| 9G1.9-L5-02 | numérica | média | sem letra | com imagem |
| 9G1.9-L5-03 | múltipla escolha | fácil | B | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.9-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 9 de 16: 9G1.1 (1 questões)

# Pedido: 1 questões da habilidade 9G1.1

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.1

Identificar, no plano cartesiano, figuras obtidas por uma ou mais transformações geométricas (reflexão, translação, rotação).

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual transformação geométrica apenas <strong>desliza</strong> uma figura no plano sem girá-la e sem inverter seu lado?",
    "alternativas": [
      "Reflexão",
      "Rotação",
      "Ampliação",
      "Translação"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! A translação desloca todos os pontos da figura na mesma direção, sentido e distância.",
    "explicacao_erro": "A resposta certa é Translação.",
    "explicacao_alternativas": {
      "A": "A reflexão espelha a figura (inverte a orientação).",
      "B": "A rotação gira a figura em torno de um ponto.",
      "C": "A ampliação muda o tamanho da figura (não é isometria)."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quantos graus correspondem a <strong>um quarto de volta</strong> (rotação de 90°)?",
    "resposta": "90",
    "erros_previstos": [
      {
        "resposta": "180",
        "motivo": "180° é meia volta. Releia o enunciado: a resposta correta é 90."
      }
    ],
    "explicacao_acerto": "Muito bem! 360° ÷ 4 = 90°.",
    "explicacao_erro": "A resposta correta é 90. 360° ÷ 4 = 90°."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual transformação geométrica apenas desliza uma figura no plano sem girá-la e sem inverter seu lado?
- Qual é a imagem do ponto P(4, 7) após uma reflexão em relação ao eixo x?
- Qual é a imagem do ponto A(−5, 2) após uma reflexão em relação ao eixo y?
- O ponto Q(1, 3) é transladado 4 unidades para a direita e 2 unidades para cima. Quais são suas novas coordenad
- Ao girar a tampa de uma garrafa ou os ponteiros de um relógio, estamos realizando qual transformação geométric
- Um triângulo tem vértices A(1, 2), B(4, 2) e C(2, 5). Se aplicarmos uma rotação de 180° em torno da origem (0,
- Uma translação levou o ponto P(−3, 5) ao ponto P'(2, 1). Para onde essa mesma translação levará o ponto Q(0, −
- O ponto M(3, −2) sofre primeiro uma reflexão no eixo x e, em seguida, uma reflexão no eixo y. Qual é o ponto f
- Um quadrado tem área igual a 16 cm². Após sofrer uma sequência de translações, rotações e reflexões no plano, 
- Ao rotacionar o ponto P(2, 0) em 90° no sentido anti-horário em torno da origem (0, 0), onde ele vai parar?
- Qual é a imagem do ponto P(3, 5) após uma rotação de 90° no sentido anti-horário em torno da origem (0, 0)?
- Um ponto A(2, 4) sofre uma reflexão em relação à reta vertical x = 5. Quais são as coordenadas da imagem A'?
- O ponto P(−1, 3) sofre uma reflexão em relação ao eixo y, e o ponto obtido é transladado 2 unidades para a esq
- Quantos eixos de simetria de reflexão possui um quadrado?
- Um ponto P(x, y) pertence ao 2º quadrante (x 0). Se aplicarmos uma rotação de 90° no sentido horário em torno 
- O triângulo F foi deslocado para a direita sem girar nem inverter. Essa transformação é uma:
- Uma reflexão em torno do eixo y mantém o tamanho e a forma da figura.
- Qual transformação corresponde ao movimento dos ponteiros de um relógio?
- O ponto A(2, 3) sofre uma translação de +4 unidades no eixo x. Qual é a nova coordenada x?
- Ao refletir o ponto (3, 2) em relação ao eixo x, obtemos (3, −2).
- Quando você se olha no espelho, a imagem formada ilustra uma:
- Quantos graus correspondem a um quarto de volta (rotação de 90°)?
- Qual é o simétrico do ponto (4, 1) em relação ao eixo y?
- Na translação, a figura muda de tamanho.
- O ponto (1, 2) sobe 3 unidades no eixo y. Qual é a nova coordenada y?
- Qual das transformações abaixo altera as dimensões (tamanho) de uma figura?
- Quantos graus tem uma meia volta de rotação?
- O triângulo F' foi obtido a partir de F por qual transformação?
- Quantos eixos de simetria tem um triângulo equilátero?
- Uma gaveta que abre em linha reta faz um movimento de:
- Se o ponto P(−2, 3) é refletido sobre o eixo x, para onde ele vai?
- O ponto (5, 4) sofre uma translação de −2 em x e −1 em y. Qual é a nova coordenada x?
- O ponto (3, −4) sofre uma rotação de 180° em torno da origem. Qual é a nova coordenada y?
- Uma figura foi multiplicada por fator k = 2 a partir da origem. Se um lado media 3 cm, quanto mede agora?
- Quantos eixos de simetria possui um hexágono regular?
- O triângulo F foi deslocado para F' seguindo qual vetor de translação (Δx, Δy)?
- O ponto P(−3, 2) é refletido sobre o eixo y e depois sobre o eixo x. Qual é a coordenada x final?
- Refletir uma figura sobre o eixo x e depois sobre o eixo y equivale a uma:
- Se um retângulo tem área 10 cm² e sofre homotetia de fator k = 3, qual será sua nova área?
- O ponto A(4, 2) sofre uma homotetia de fator k = 0,5 com centro na origem, seguida de translação (+3, +1). Qua
- Um polígono regular tem exatamente 8 eixos de simetria. Qual é esse polígono?
- Um triângulo com área 6 tem seus vértices multiplicados por k = 2 e depois transladados em (+5, +5). Qual é a 
- Qual é a distância entre o ponto P(3, 4) e seu simétrico em relação à origem P'(−3, −4)?
- Qual é o menor ângulo de rotação (em graus, > 0) que leva um pentágono regular exatamente sobre si mesmo?
- No plano cartesiano da figura, qual transformação geométrica leva o triângulo T₁ ao triângulo T₂?
- No plano cartesiano da figura, o retângulo F₂ foi obtido a partir de F₁ por qual transformação centrada na ori
- Observando o deslocamento do triângulo A para o triângulo B na figura, qual regra representa essa translação?
- Na figura, o ponto P(1, 2) sofreu uma translação horizontal para a direita até o ponto Q(5, 2). De quantas uni
- Qual é a imagem do ponto (4, −2) após uma reflexão em relação ao eixo x?
- Na figura, o ponto M(2, 3) sofre primeiro uma reflexão no eixo y e, em seguida, uma translação de 4 unidades p
- Uma translação altera a posição de uma figura no plano cartesiano, mas mantém inalterados seu tamanho e sua fo
- Aplicando a regra de translação (x − 2, y + 5) ao ponto (3, −1), qual ponto obtemos?
- Uma rotação de 180° em torno da origem (0, 0) leva o ponto (−3, 5) para qual quadrante?

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.1-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.1-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 10 de 16: 9G1.2 (1 questões)

# Pedido: 1 questões da habilidade 9G1.2

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.2

Relacionar o número de vértices, faces ou arestas de prismas ou pirâmides, em função do seu polígono da base.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quantos vértices (V), faces (F) e arestas (A) possui um <strong>cubo</strong>?",
    "alternativas": [
      "V = 6, F = 8, A = 12",
      "V = 12, F = 6, A = 8",
      "V = 8, F = 6, A = 10",
      "V = 8, F = 6, A = 12"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! O cubo (prisma quadrangular) tem 8 cantos (vértices), 6 quadrados (faces) e 12 segmentos (arestas). Euler: 8 + 6 = 12 + 2.",
    "explicacao_erro": "A resposta certa é V = 8, F = 6, A = 12.",
    "explicacao_alternativas": {
      "A": "Troca o número de vértices (8) pelo de faces (6).",
      "B": "Troca vértices com arestas.",
      "C": "10 arestas não fecha o cubo nem satisfaz V + F = A + 2."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quantas <strong>arestas</strong> possui um <strong>paralelepípedo</strong>?",
    "resposta": "12",
    "erros_previstos": [
      {
        "resposta": "8",
        "motivo": "8 é o número de vértices."
      }
    ],
    "explicacao_acerto": "Muito bem! 4 embaixo + 4 em cima + 4 laterais = 12.",
    "explicacao_erro": "Conte as linhas que unem as faces."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Quantos vértices (V), faces (F) e arestas (A) possui um cubo?
- Qual é a expressão correta da Relação de Euler para poliedros convexos?
- Quantas arestas possui uma pirâmide de base quadrada?
- Um prisma de base triangular (n = 3) possui quantas faces no total?
- Uma embalagem de chocolate tem o formato de um prisma hexagonal (base de 6 lados). Quantos vértices ela possui
- Um poliedro convexo tem 10 vértices e 7 faces. Quantas arestas ele possui?
- Uma pirâmide possui exatamente 14 arestas. Qual é o polígono da sua base?
- Um prisma possui 24 arestas. Quantas faces e quantos vértices ele tem?
- Um estudante quer montar o esqueleto de uma pirâmide pentagonal usando palitos para as arestas e bolinhas de m
- Qual dos sólidos abaixo NÃO é um poliedro?
- Em uma pirâmide, a soma do número de vértices com o número de faces é igual a 18. Quantas arestas tem essa pir
- Um poliedro convexo é formado exclusivamente por 4 faces triangulares e 4 faces hexagonais (como um tetraedro 
- Se cortarmos fora um único canto (vértice) de um cubo por um corte plano que passa pelas três arestas vizinhas
- Um prisma e uma pirâmide têm exatamente o mesmo número de arestas. Sabendo que o prisma tem base quadrada (n =
- Qual sólido geométrico regular (Poliedro de Platão) possui 8 faces triangulares e 6 vértices?
- Quantas faces possui um cubo?
- Uma lata de refrigerante tem o formato aproximado de qual sólido geométrico?
- Um cone possui duas bases circulares.
- Quantos vértices possui uma pirâmide de base quadrada?
- Qual dos sólidos abaixo é um corpo redondo?
- Quantas arestas possui um paralelepípedo?
- Em todo poliedro convexo vale a relação de Euler: V + F = A + 2.
- Qual sólido é representado pela figura?
- Uma bola de futebol tem formato aproximado de uma esfera. Quantos vértices uma esfera possui?
- Quantas faces laterais tem um prisma pentagonal?
- Um prisma sempre possui exatamente duas bases paralelas e congruentes.
- Quantas faces no total tem uma pirâmide de base triangular (tetraedro)?
- Uma casquinha de sorvete lembra qual sólido?
- Quantos vértices tem um prisma hexagonal?
- O cilindro é um poliedro.
- Qual é a forma das faces laterais de uma pirâmide?
- Em um poliedro com V = 8 e F = 6, quantas arestas (A) ele tem?
- O cubo tem 8 vértices.
- Quantas bases tem um cilindro?
- Quantas arestas tem uma pirâmide quadrada?
- Um poliedro convexo tem F = 10 faces e A = 18 arestas. Quantos vértices (V) ele possui?
- Quantas arestas tem um prisma pentagonal?
- Quantas faces no total tem um prisma octogonal?
- Em uma pirâmide hexagonal, qual é a soma V + F?
- Um prisma de base n tem sempre 2n vértices e 3n arestas.
- Quantas arestas tem uma pirâmide heptagonal (base de 7 lados)?
- Qual é o volume de um cubo de aresta 4 cm?
- Qual é a área total de um cubo de aresta 3 cm (em cm²)?
- Um poliedro convexo tem V = 12 e F = 8. Ele pode ser qual prisma?
- Um poliedro convexo tem 4 faces quadradas e 4 faces triangulares. Quantos vértices (V) ele possui?
- Um icosaedro regular tem 20 faces triangulares. Quantas arestas ele possui?
- Com base na questão anterior (icosaedro: F = 20, A = 30), quantos vértices (V) ele tem?
- Um dodecaedro regular tem 12 faces pentagonais. Quantos vértices ele possui?
- Um prisma tem 24 arestas no total. Quantas faces ele possui?
- Quantas arestas possui o prisma de base pentagonal mostrado na figura?
- Quantos vértices possui uma pirâmide cuja base é um octógono (8 lados)? Escreva apenas o número.
- Um prisma possui exatamente 14 vértices. Qual é o polígono da base desse prisma?
- A tabela indica os dois sólidos geométricos de uma atividade. Qual é a diferença entre o número de arestas do 

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.2-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.2-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 11 de 16: 9G1.5 (1 questões)

# Pedido: 1 questões da habilidade 9G1.5

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.5

Identificar propriedades e relações existentes entre os elementos de um triângulo (condição de existência, relações de ordem entre as medidas dos lados e as medidas dos ângulos internos, soma dos ângulos internos, determinação da medida de um ângulo interno ou externo).

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Dois ângulos internos de um triângulo medem <strong>50° e 60°</strong>. Qual é a medida do terceiro ângulo?",
    "alternativas": [
      "110°",
      "80°",
      "60°",
      "70°"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! 50° + 60° = 110°. Como a soma é 180°, o terceiro mede 180° − 110° = 70°.",
    "explicacao_erro": "A resposta certa é 70° (180° − 50° − 60° = 70°).",
    "explicacao_alternativas": {
      "A": "110° é a soma dos dois primeiros ângulos.",
      "B": "50 + 60 + 80 = 190° ≠ 180°.",
      "C": "50 + 60 + 60 = 170° ≠ 180°."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Um triângulo tem dois ângulos internos iguais a <strong>45°</strong> e <strong>85°</strong>. Quantos graus mede o terceiro ângulo?",
    "resposta": "50",
    "erros_previstos": [
      {
        "resposta": "130",
        "motivo": "130° é a soma dos dois primeiros ângulos; subtraia de 180°."
      },
      {
        "resposta": "40",
        "motivo": "45 + 85 = 130, e 180 − 130 = 50°."
      }
    ],
    "explicacao_acerto": "Correto! 180° − (45° + 85°) = 180° − 130° = 50°.",
    "explicacao_erro": "180 − 45 − 85 = 50°."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Dois ângulos internos de um triângulo medem 50° e 60°. Qual é a medida do terceiro ângulo?
- Qual dos trios de medidas abaixo NÃO pode formar um triângulo?
- Um esquadro em formato de triângulo retângulo tem um ângulo de 90° e outro de 35°. Quanto mede o terceiro ângu
- Os ângulos internos de um triângulo medem x, 2x e 3x. Qual é a medida do maior ângulo desse triângulo?
- Um carpinteiro tem duas ripas de madeira com comprimentos de 6 m e 10 m para montar uma estrutura triangular. 
- Em um triângulo isósceles, o ângulo do vértice (diferente dos da base) mede 40°. Quanto mede cada um dos dois 
- Pelo Teorema do Ângulo Externo, um ângulo externo de um triângulo é igual à soma dos dois internos não adjacen
- Um triângulo tem lados medindo 7 cm, 11 cm e x cm, onde x é um número inteiro. Qual é o maior valor inteiro po
- Em um triângulo ABC, o ângulo externo no vértice C mede 125° e o ângulo interno em A mede 58°. Qual é a medida
- Em um triângulo ABC, temos Â = 72°, B̂ = 44° e Ĉ = 64°. Qual é a ordem crescente dos comprimentos dos seus lad
- Um triângulo tem dois ângulos internos iguais a 45° e 85°. Quantos graus mede o terceiro ângulo?
- Os ângulos internos de um triângulo medem (x + 10)°, (2x − 20)° e (x + 30)°. Qual é o valor de x?
- Um triângulo tem dois lados medindo 8 cm e 13 cm. Qual é o menor valor inteiro possível (em cm) para o terceir
- Julgue a afirmação: "A soma dos três ângulos internos de qualquer triângulo é sempre 180°."
- Julgue a afirmação: "É possível construir um triângulo com dois ângulos internos obtusos (maiores que 90°)."
- Em um triângulo, dois ângulos internos medem 40° e 80°. Qual é a medida do terceiro ângulo?
- Um triângulo pode ter dois ângulos obtusos (maiores que 90°).
- Em um triângulo retângulo, um dos ângulos agudos mede 35°. Quanto mede o outro ângulo agudo?
- Quanto mede cada ângulo interno de um triângulo equilátero?
- Qual é a soma dos ângulos internos de um quadrilátero?
- Dois ângulos internos de um triângulo medem 55° e 55°. Quanto mede o terceiro?
- Um triângulo pode ter dois ângulos retos (90° cada).
- Qual é a medida do ângulo mostrado na figura?
- Qual é o complemento do ângulo de 30° (quanto falta para 90°)?
- Em um quadrilátero, três ângulos medem 90°, 90° e 80°. Quanto mede o quarto ângulo?
- O suplemento de um ângulo de 110° mede 70°.
- Quanto mede o ângulo suplementar de 135°?
- Um ângulo de 120° é classificado como:
- Em um triângulo isósceles, o ângulo do topo mede 80°. Quanto mede cada ângulo da base?
- Em todo triângulo, um ângulo externo é igual à soma dos dois internos não adjacentes.
- Dois ângulos internos de um triângulo medem 30° e 50°. Quanto mede o ângulo externo ao terceiro vértice?
- Em um triângulo, um ângulo interno mede 45° e o outro 90°. Quanto mede o terceiro?
- Quanto mede a soma dos ângulos internos de um triângulo obtusângulo?
- Qual é o ângulo que falta em um quadrilátero cujos outros três medem 100°, 80° e 90°?
- Os ângulos internos de um triângulo medem x, x + 20° e 2x. Qual é o valor de x (em graus)?
- Em um triângulo isósceles, um dos ângulos da base mede 65°. Quanto mede o ângulo do vértice?
- Um ângulo interno de um triângulo mede 2x + 10° e os outros dois medem 50° e 60°. Quanto vale x?
- A soma dos ângulos internos de um pentágono é:
- Em um paralelogramo, dois ângulos consecutivos são suplementares (somam 180°).
- Um triângulo tem um ângulo externo de 125° e um dos ângulos internos não adjacentes mede 55°. Quanto mede o ou
- Qual é a soma dos ângulos internos de um hexágono (em graus)?
- Em um triângulo, a bissetriz do ângulo de 80° forma com o lado oposto dois ângulos. Se um dos outros ângulos d
- Os ângulos internos de um quadrilátero são x, x + 20°, x + 40° e x + 60°. Quanto mede o maior ângulo?
- Se um polígono convexo tem soma dos ângulos internos igual a 1080°, quantos lados ele possui?
- Em um triângulo ABC, o ângulo A mede 50° e os outros dois são iguais. Quanto mede o ângulo externo no vértice 
- A soma dos ângulos internos de um polígono é o triplo da soma dos seus ângulos externos. Quantos lados ele tem
- Qual é a medida do ângulo formado por duas bissetrizes internas dos ângulos da base de um triângulo isósceles 
- Na figura, um dos ângulos internos do triângulo mede 45° e o ângulo externo não adjacente ao ângulo x mede 115
- Qual é a medida do ângulo indicado por '?' no triângulo da figura?
- No triângulo isósceles da figura, o ângulo diferente mede 50°. Qual é a medida, em graus, de cada um dos ângul
- Em um triângulo retângulo, um dos ângulos agudos mede 38°. Quanto mede, em graus, o outro ângulo agudo? Escrev
- Com qual dos conjuntos de três medidas abaixo é possível construir um triângulo?
- Em um triângulo ABC, o lado AB é o maior lado. Qual afirmação sobre seus ângulos internos é verdadeira?

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.5-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.5-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 12 de 16: 9G1.6 (1 questões)

# Pedido: 1 questões da habilidade 9G1.6

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.6

Classificar triângulos ou quadriláteros em relação aos lados ou aos ângulos internos.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Um triângulo que possui os <strong>três lados com a mesma medida</strong> é chamado de:",
    "alternativas": [
      "escaleno",
      "isósceles",
      "equilátero",
      "obtusângulo"
    ],
    "correta": "C",
    "explicacao_acerto": "Correto! Equilátero significa 'lados iguais' (todos os 3 lados congruentes).",
    "explicacao_erro": "A resposta certa é equilátero.",
    "explicacao_alternativas": {
      "A": "Escaleno possui os três lados com medidas diferentes.",
      "B": "Isósceles possui dois lados iguais (e um diferente, no sentido estrito).",
      "D": "Obtusângulo é classificação quanto aos ângulos (um ângulo > 90°)."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é a medida (em graus) de cada ângulo interno de um <strong>triângulo equilátero</strong>?",
    "resposta": "60",
    "erros_previstos": [
      {
        "resposta": "180",
        "motivo": "180° é a soma dos três ângulos; divida por 3 para achar cada um."
      },
      {
        "resposta": "90",
        "motivo": "90° é um ângulo reto (de quadrado ou triângulo retângulo); no equilátero é 180° ÷ 3 = 60°."
      }
    ],
    "explicacao_acerto": "Correto! Os 3 ângulos são iguais: 180° ÷ 3 = 60°.",
    "explicacao_erro": "180° ÷ 3 = 60°."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Um triângulo que possui os três lados com a mesma medida é chamado de:
- Como se classifica um triângulo cujos ângulos internos medem 50°, 60° e 70°?
- Qual quadrilátero possui apenas um par de lados paralelos?
- Uma pipa (papagaio) tem formato de quadrilátero com os quatro lados iguais, mas seus ângulos internos medem 60
- Um triângulo possui lados medindo 8 cm, 8 cm e 12 cm. Quanto aos lados, ele é classificado como:
- Qual propriedade é verdadeira para todo retângulo, mas não vale necessariamente para qualquer paralelogramo?
- Um triângulo tem dois ângulos internos medindo 28° e 42°. Classificando-o quanto aos ângulos, ele é:
- Sobre a relação entre os quadriláteros notáveis, assinale a alternativa correta:
- Um terreno tem o formato de um trapézio retângulo, com exatamente dois ângulos retos (90°) e um ângulo agudo d
- Um quadrilátero convexo possui suas duas diagonais perpendiculares entre si (cruzam-se formando 90°) e se cort
- Qual é a medida (em graus) de cada ângulo interno de um triângulo equilátero?
- Um paralelogramo tem um ângulo agudo medindo 65°. Quantos graus mede o ângulo obtuso vizinho a ele?
- Um losango tem diagonais medindo 12 cm e 16 cm, que se cruzam em ângulo reto formando 4 triângulos retângulos 
- Julgue a afirmação: "Todo triângulo equilátero também é um triângulo acutângulo, pois seus três ângulos medem 
- Julgue a afirmação: "Um triângulo retângulo pode ter um ângulo obtuso (maior que 90°)."
- Um triângulo com os três lados de medidas diferentes é chamado de:
- Todo triângulo equilátero possui os três ângulos internos iguais a 60°.
- Um triângulo que possui um ângulo interno de 90° é classificado como:
- Quantos lados iguais tem um triângulo equilátero?
- Um quadrilátero que tem todos os ângulos retos e os quatro lados iguais é um:
- Todo quadrado é também um retângulo.
- Quantos pares de lados paralelos possui um trapézio (propriamente dito)?
- O triângulo mostrado possui um ângulo maior que 90°. Ele é:
- Um paralelogramo tem os dois pares de lados opostos paralelos.
- Quantos lados iguais um triângulo isósceles tem pelo menos?
- Um triângulo com ângulos 50°, 60° e 70° é:
- Em um triângulo equilátero de perímetro 18 cm, quanto mede cada lado?
- Qual quadrilátero possui 4 ângulos retos e lados opostos congruentes?
- Um triângulo pode ter lados 3 cm, 3 cm e 4 cm e ser chamado de escaleno.
- Quantos lados possui um quadrilátero?
- Um triângulo com lados 5 cm, 5 cm e 8 cm é:
- Em um trapézio isósceles, os lados não paralelos são:
- Quantos ângulos retos possui um trapézio retângulo?
- Um triângulo tem ângulos internos 40°, 40° e 100°. Como ele é classificado quanto aos lados e aos ângulos?
- Em um triângulo isósceles de perímetro 22 cm, a base mede 6 cm. Quanto mede cada um dos lados congruentes?
- Um triângulo tem lados 6 cm, 8 cm e 10 cm. Quanto aos ângulos, ele é:
- Qual afirmação é falsa?
- Os lados de um triângulo equilátero medem 2x − 1 e x + 4. Qual é o valor de x?
- Em um triângulo retângulo com dois lados iguais (catetos congruentes), os ângulos agudos medem:
- Um triângulo tem lados 4 cm, 5 cm e 7 cm. Comparando 4² + 5² com 7², ele é:
- Um losango tem diagonais medindo 6 cm e 8 cm. Quanto mede cada lado do losango?
- Se as diagonais de um quadrilátero são congruentes e perpendiculares e se cortam ao meio, ele é necessariament
- Um triângulo isósceles tem base 10 cm e perímetro 36 cm. Qual é a altura relativa à base?
- Em um triângulo 5, 6 e 7, comparando 5² + 6² com 7², concluímos que ele é:
- Qual é a área de um losango cujas diagonais medem 10 cm e 6 cm?
- Como se classifica o triângulo mostrado na figura em relação aos ângulos e aos lados?
- Qual quadrilátero corresponde à figura apresentada, que tem lados opostos paralelos e iguais (8 cm e 5 cm) e â
- Qual é a classificação exata do quadrilátero mostrado na figura, que possui um único par de lados paralelos (b
- No losango da figura, os ângulos agudos opostos medem 70°. Qual é a medida, em graus, de cada ângulo obtuso x?
- Três ângulos internos de um quadrilátero medem 80°, 95° e 110°. Qual é a medida, em graus, do quarto ângulo in
- Todo retângulo é, ao mesmo tempo, um quadrado e um losango.
- Um triângulo que possui os três lados com medidas diferentes é classificado como:
- Em todo triângulo equilátero, cada um dos três ângulos internos mede exatamente:

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.6-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.6-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 13 de 16: 9G1.7 (1 questões)

# Pedido: 1 questões da habilidade 9G1.7

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G1.7

Reconhecer polígonos semelhantes ou as relações existentes entre ângulos e lados correspondentes nesses tipos de polígonos.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Para que dois polígonos com o mesmo número de lados sejam <strong>semelhantes</strong>, é necessário que:",
    "alternativas": [
      "os ângulos correspondentes sejam congruentes e os lados correspondentes sejam proporcionais.",
      "apenas os lados correspondentes tenham a mesma medida.",
      "apenas os ângulos correspondentes tenham a mesma medida.",
      "os dois polígonos tenham exatamente a mesma área."
    ],
    "correta": "A",
    "explicacao_acerto": "Correto! Semelhança exige ângulos correspondentes iguais e lados correspondentes proporcionais.",
    "explicacao_erro": "A resposta certa é: os ângulos correspondentes sejam congruentes e os lados correspondentes sejam proporcionais.",
    "explicacao_alternativas": {
      "B": "Lados com a mesma medida dão congruência, mas sem ângulos iguais não há nem semelhança.",
      "C": "Retângulos têm todos os ângulos de 90°, mas podem não ter lados proporcionais.",
      "D": "Figuras semelhantes podem ter áreas bem diferentes; mesma área não garante mesma forma."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Os lados de um triângulo medem <strong>2, 3 e 4</strong>. Se um triângulo semelhante tem razão <strong>k = 3</strong>, qual é o seu maior lado?",
    "resposta": "12",
    "erros_previstos": [
      {
        "resposta": "7",
        "motivo": "Somou 3 em vez de multiplicar."
      }
    ],
    "explicacao_acerto": "Muito bem! 4 × 3 = 12.",
    "explicacao_erro": "A resposta correta é 12. 4 × 3 = 12."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Para que dois polígonos com o mesmo número de lados sejam semelhantes, é necessário que:
- Qual par de polígonos é sempre semelhante entre si?
- Uma foto retangular de 10 cm × 15 cm foi ampliada sem distorção, ficando com 20 cm de largura. Qual deve ser o
- Um triângulo tem lados 3 cm, 4 cm e 5 cm. Outro triângulo semelhante a ele tem o menor lado medindo 9 cm. Qual
- Ao ampliar um triângulo na razão k = 2, o que acontece com a medida de seus ângulos internos?
- Considere quatro triângulos: T1 tem lados 6, 8, 10; T2 tem lados 9, 12, 15; T3 tem lados 6, 8, 12; T4 tem lado
- Uma quadra retangular tem 20 m de largura por 40 m de comprimento. Um aluno desenhou no caderno um retângulo d
- Um triângulo ABC possui ângulos internos de 50° e 65°. Um triângulo DEF possui ângulos internos de 65° e 65°. 
- Dois polígonos semelhantes têm razão de semelhança k = 1. O que podemos afirmar sobre eles?
- Qual critério garante que dois triângulos sejam semelhantes quando conhecemos apenas dois lados proporcionais 
- Um losango L1 tem lados de 6 cm e ângulos internos de 60° e 120°. Um losango L2 tem lados de 12 cm e ângulos i
- Um retângulo possui uma moldura de largura uniforme de 2 cm em toda a sua volta. Se o retângulo interno mede 1
- Um pentágono regular P1 tem perímetro 25 cm e um pentágono regular P2 tem perímetro 40 cm. Qual é a razão de s
- Em um triângulo ABC, traça-se um segmento MN paralelo ao lado BC, com M em AB e N em AC. Sobre os triângulos A
- Considere as afirmações sobre semelhança de polígonos: I. Todos os hexágonos regulares são semelhantes entre s
- Dois triângulos são semelhantes com razão de semelhança k = 2. Se um lado do menor mede 3 cm, quanto mede o la
- Dois polígonos semelhantes têm os ângulos correspondentes iguais (congruentes).
- Qual é o caso de semelhança que exige apenas dois ângulos correspondentes congruentes?
- Qual é a razão de semelhança (maior ÷ menor) entre um lado de 12 cm e seu correspondente de 4 cm?
- Dois triângulos congruentes são sempre semelhantes com razão k = 1.
- Dois quadrados quaisquer são sempre:
- Os lados de um triângulo medem 2, 3 e 4. Se um triângulo semelhante tem razão k = 3, qual é o seu maior lado?
- Qual é o perímetro do triângulo maior sabendo que o menor tem perímetro 10 cm e razão k = 2?
- Todos os triângulos equiláteros são semelhantes entre si.
- Na figura, os triângulos são semelhantes. Se AB = 4, BC = 3 e DE = 8, qual é o valor de EF?
- Duas figuras congruentes possuem:
- Dois retângulos quaisquer são sempre semelhantes.
- Se um lado de 10 cm foi reduzido pela metade (k = 0,5), qual é o novo comprimento?
- Dois triângulos têm lados (3, 4, 5) e (6, 8, 10). Eles são semelhantes pelo caso:
- Na semelhança, a razão entre as áreas é igual a k².
- Se a razão entre os lados é k = 3, por qual número a área fica multiplicada?
- Todos os círculos são sempre:
- Na congruência de triângulos, o caso AAA (três ângulos iguais) garante que os triângulos são congruentes.
- Na figura, os dois triângulos são semelhantes. Se o menor tem ângulo de 40°, quanto mede o ângulo corresponden
- Uma maquete está na escala 1:100. Uma parede de 4 cm na maquete mede na realidade:
- Nos triângulos semelhantes da figura, calcule o valor de x (lados 6 e 4 no menor; 9 e x no maior).
- Dois triângulos semelhantes têm áreas 10 cm² e 40 cm². Qual é a razão de semelhança k (maior ÷ menor) entre os
- Um poste de 6 m projeta uma sombra de 4 m. Ao mesmo tempo, uma árvore projeta sombra de 10 m. Qual é a altura 
- Qual é o perímetro do triângulo maior se os lados do menor são 3, 4 e 5 e o maior lado do triângulo semelhante
- Um retângulo tem área 12 cm². Um retângulo semelhante com lados 3 vezes maiores terá que área?
- Dois triângulos retângulos são sempre semelhantes se:
- Se dois triângulos semelhantes têm perímetros 18 cm e 30 cm, e um lado do menor mede 6 cm, quanto mede o corre
- A planta de um apartamento está na escala 1:50. Um quarto de 4 m de comprimento na realidade mede quanto na pl
- Dois quadrados têm áreas 16 cm² e 36 cm². Qual é a razão entre o perímetro do maior e o do menor (em decimal)?
- A razão de semelhança entre dois triângulos é 2/3. Se a área do maior é 45 cm², qual é a área do menor?
- Em uma maquete 1:100, a área de uma praça mede 5 cm². Qual é a área real da praça em m²?
- Os lados de um triângulo medem 4, 6 e 8. Um triângulo semelhante tem o perímetro igual a 54. Quanto mede o seu
- A sombra de um prédio mede 8 m no mesmo instante em que uma vara de 1,5 m projeta sombra de 2 m. Qual é a altu
- Os dois triângulos mostrados na figura são semelhantes. Qual é a medida do lado x no triângulo maior?
- Os dois retângulos da figura são semelhantes. Qual é a medida de x, em cm? Escreva apenas o número.
- Dois polígonos são semelhantes com razão de semelhança igual a 2. Se o perímetro do polígono menor é 18 cm, qu
- Os dois triângulos mostrados na figura são semelhantes, com bases de 5 cm e 10 cm. Qual é a medida do ângulo α
- Para que dois retângulos sejam semelhantes, é necessário que:

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G1.7-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G1.7-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 14 de 16: 9G2.1 (1 questões)

# Pedido: 1 questões da habilidade 9G2.1

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9G2.1

Descrever OU esboçar o deslocamento de pessoas e/ou de objetos em representações bidimensionais (mapas, croquis etc.), plantas de ambientes ou vistas, de acordo com condições dadas.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": true,
    "enunciado": "Um entregador está olhando para o <strong>Norte</strong> e faz um giro de <strong>90° à direita</strong>. Para qual ponto cardeal ele passou a olhar?",
    "alternativas": [
      "Sul",
      "Noroeste",
      "Oeste",
      "Leste"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! Na rosa dos ventos, à direita do Norte fica o Leste.",
    "explicacao_erro": "A resposta certa é Leste.",
    "explicacao_alternativas": {
      "A": "Sul é a direção oposta (giro de 180°).",
      "B": "Noroeste fica a 45° à esquerda do Norte.",
      "C": "Oeste fica a 90° à esquerda do Norte."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": true,
    "enunciado": "Quantos graus tem um giro de <strong>uma volta completa</strong>?",
    "resposta": "360",
    "erros_previstos": [
      {
        "resposta": "180",
        "motivo": "180° é meia volta. Releia o enunciado: a resposta correta é 360."
      }
    ],
    "explicacao_acerto": "Exato! Uma volta completa mede 360°.",
    "explicacao_erro": "Lembre da circunferência completa."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Um entregador está olhando para o Norte e faz um giro de 90° à direita. Para qual ponto cardeal ele passou a o
- Em uma planta baixa na escala 1 : 100, a largura de uma sala mede 4 cm no desenho. Qual é a largura real da sa
- Em uma malha quadriculada, um personagem parte do ponto (0, 0), anda 5 casas para a direita (Leste) e 2 casas 
- Uma turista caminha 300 m para o Leste, depois 400 m para o Norte e finalmente 300 m para o Oeste. Quantos met
- Se um motorista está indo em direção ao Sul e faz uma conversão de 90° à esquerda no cruzamento, para qual dir
- Um robô começa em (2, 3) olhando para o Norte. Ele avança 4 casas, gira 90° à direita, avança 5 casas e gira 9
- Em um mapa rodoviário de escala 1 : 500 000, a distância entre duas vilas é de 6 cm. Qual é a distância real e
- Uma quadra escolar tem dimensões reais de 30 m × 18 m e será desenhada em uma planta na escala 1 : 300. Quais 
- Um ciclista partiu de um ponto A, pedalou 9 km para o Oeste e depois 12 km para o Sul, chegando ao ponto B. Qu
- Para ir do ponto P(1, 2) ao ponto Q(5, −1) andando apenas sobre as linhas de uma malha quadriculada, qual coma
- Um drone parte da base B(0, 0), voa 500 m para o Leste, 700 m para o Norte, 200 m para o Oeste e 300 m para o 
- Em uma planta, uma distância real de 120 m está representada por um segmento de 6 cm. Qual é a escala numérica
- Um navio navega para o Nordeste (45° entre Norte e Leste) e faz um giro de 90° no sentido horário. Para qual d
- Em um mapa de escala 1 : 25 000, uma pessoa anda do ponto A(2 cm, 3 cm) até B(10 cm, 9 cm) em linha reta sobre
- Um robô executa uma rotina repetitiva: 'avance 3 m, gire 90° à direita'. Quantas vezes ele precisa executar es
- Quantos graus tem um giro de uma volta completa?
- Saindo de (1, 2) e andando 4 unidades para a direita, qual é a nova coordenada x?
- Voltado para o Sul, ao girar 90° no sentido horário você olha para:
- Partindo de (3, 5) e descendo 2 unidades, qual é a nova coordenada y?
- No mapa, um ponto está no 1º quadrante quando:
- Um robô anda 3 m para o Norte e depois 4 m para o Leste. Quantos metros ele andou ao todo?
- Um giro de 45° corresponde a que fração de uma volta completa?
- Qual é a distância horizontal (em unidades) entre os pontos A(2, 1) e B(7, 1)?
- Em um relógio analógico, de 12h até 3h o ponteiro dos minutos gira? Não — o ponteiro das horas gira:
- Saindo de (4, 4) e voltando para a esquerda 4 unidades, qual é a nova coordenada x?
- Andar 2 quarteirões para o Leste e depois 2 para o Oeste deixa você:
- Quantos graus o ponteiro das horas de um relógio avança em 1 hora?
- Um drone parte de (0, 0), voa 3 km para o Leste e 4 km para o Norte. Qual é a distância em linha reta até o po
- Uma pessoa parte de (2, 1), anda +6 em x e −1 em y, depois −3 em x. Qual é a coordenada x final?
- Qual é a distância em linha reta entre A(0, 0) e B(6, 8)?
- Um navio vai de (−2, 3) até (4, 3). Qual é a distância percorrida?
- No mapa em malha quadriculada, qual é o deslocamento de A(1, 1) até B(4, 5)?
- Um entregador sai de (0, 0), vai 8 km para o Leste, 3 km para o Norte, 4 km para o Oeste. Qual é a distância e
- Um caminhante sai de (−3, −1) e vai até (2, 11) em linha reta. Qual é a distância percorrida?
- Um robô gira 72° para a direita a cada comando. Quantos comandos seguidos ele precisa para dar uma volta compl
- Partindo de (1, 2), uma peça faz +2 em x e +1 em y, repetido 4 vezes. Qual é a coordenada x final?
- Uma pessoa está voltada para o Norte e faz um giro de 90° para a direita (sentido horário). Para qual direção 
- De Norte, uma pessoa faz: +90° horário, +180° e −90° anti-horário. Para onde ela olha no final?
- Um giro de 270° no sentido horário a partir do Norte leva para:
- Na malha do bairro mostrada na figura, cada lado de quadrícula equivale a 100 m. Qual é a distância total perc
- Seguindo o trajeto azul do ponto A até o ponto B na malha da figura, qual sequência de movimentos descreve exa
- De acordo com a planta baixa mostrada na figura, qual cômodo fica exatamente ao sul da Sala?
- No mapa cartesiano da figura, uma pessoa sai da Praça em (2, 2) para ir até o Museu em (6, 4). Qual deslocamen
- Na malha da figura, para ir em linha reta do ponto X até o ponto Y, qual deslocamento deve ser feito?
- No croqui de parque da figura, uma caminhada começa no portão P, vai 3 quadras para Leste até o lago L e depoi
- Uma pessoa caminha 3 quarteirões para o Leste e depois vira à esquerda. Para qual direção cardeal ela passou a
- Em uma planta de sala desenhada na escala 1 : 100 (1 cm no desenho = 100 cm reais), uma parede de 4 m aparece 
- No caminho azul da figura, saindo de A até B, a pessoa caminhou 3 quadras para Leste e 4 quadras para Sul.
- Quem caminha 5 quarteirões para o Norte e depois 5 quarteirões para o Sul retorna exatamente ao ponto de parti
- Um robô parte da origem (0, 0) e anda 6 m para Leste, 4 m para Norte e 2 m para Oeste. Qual é a coordenada x (
- Em um estacionamento, um carro está voltado para o Norte e faz uma curva de 90° para a direita. Para qual dire
- Vendo um dado comum ou um cubo de frente, qual é o formato bidimensional da vista frontal de um cubo?
- Um drone decola de um ponto A, voa 7 m para Leste e 3 m para Leste novamente. Quantos metros ele ficou distant

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9G2.1-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9G2.1-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 15 de 16: 9A1.5 (1 questões)

# Pedido: 1 questões da habilidade 9A1.5

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9A1.5

Associar uma equação polinomial de 1º grau com duas variáveis a uma reta no plano cartesiano.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual dos pares ordenados abaixo é <strong>solução</strong> da equação <strong>x + y = 10</strong>?",
    "alternativas": [
      "(3, 6)",
      "(2, 7)",
      "(5, 6)",
      "(4, 6)"
    ],
    "correta": "D",
    "explicacao_acerto": "Correto! Substituindo x = 4 e y = 6: 4 + 6 = 10.",
    "explicacao_erro": "A resposta certa é (4, 6).",
    "explicacao_alternativas": {
      "A": "3 + 6 = 9 ≠ 10.",
      "B": "2 + 7 = 9 ≠ 10.",
      "C": "5 + 6 = 11 ≠ 10."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual é o valor de <strong>y</strong> quando <strong>x = 0</strong> na equação <strong>y = 3x − 2</strong>?",
    "resposta": "-2",
    "erros_previstos": [
      {
        "resposta": "2",
        "motivo": "Esqueceu o sinal negativo."
      },
      {
        "resposta": "1",
        "motivo": "Calculou 3 − 2 sem zerar 3x."
      }
    ],
    "explicacao_acerto": "Muito bem! 3·0 − 2 = −2.",
    "explicacao_erro": "Para x = 0, o termo 3x vale zero."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual dos pares ordenados abaixo é solução da equação x + y = 10?
- O gráfico de uma equação do 1º grau com duas variáveis, como 2x + y = 6, é representado no plano cartesiano po
- Na equação 2x − y = 5, se x = 4, qual é o valor de y?
- Em qual ponto a reta da equação x + y = 7 corta o eixo y (onde x = 0)?
- Um estacionamento cobra R$ 5,00 por moto (x) e R$ 10,00 por carro (y). Em um período, arrecadou R$ 50,00. Qual
- Para que o par ordenado (2, k) seja solução da equação 3x + 4y = 22, qual deve ser o valor de k?
- Em qual ponto a reta 3x − 2y = 12 intercepta o eixo x?
- Qual dos pontos abaixo NÃO pertence à reta da equação y = 2x − 1?
- Qual é a equação da reta que passa exatamente pelos pontos (0, 3) e (3, 0)?
- O que representa no plano cartesiano a equação y = 4 (ou 0x + y = 4)?
- A reta da equação 4x + 3y = 24 forma um triângulo retângulo com os dois eixos coordenados (eixo x e eixo y). Q
- Qual é a equação da reta que passa pelos pontos (1, 5) e (3, 9)?
- Para uma excursão, serão alugadas vans de 12 lugares (x) e micro-ônibus de 20 lugares (y), totalizando exatame
- Se o par ordenado (m, m) (com coordenadas iguais) é solução da equação 5x − 2y = 18, qual é o valor de m?
- A reta da equação 2x + ay = 10 passa pelo ponto (−1, 3). Qual é o valor de a?
- Qual par ordenado (x, y) é solução da equação x + y = 7?
- Em uma feira, maçãs (x) e peras (y) somam 9 frutas: x + y = 9. Se foram compradas 4 maçãs, quantas peras foram
- Na equação y = 2x + 1, qual é o valor de y quando x = 3?
- O ponto (0, 4) pertence à reta da equação y = x + 4.
- Observe o ponto A marcado no plano cartesiano. Qual par ordenado representa A?
- Qual é o valor de y quando x = 0 na equação y = 3x − 2?
- Toda equação do 1º grau com duas variáveis (ax + by = c, com a e b não nulos) tem como gráfico uma reta no pla
- Qual dos pontos abaixo está sobre o eixo x (onde y = 0)?
- Um estacionamento cobra R$ 5 fixos mais R$ 2 por hora (y = 2x + 5). Quanto paga quem fica 4 horas?
- Na equação y = x − 3, quando y = 0, qual é o valor de x?
- O par (1, 2) é solução da equação 2x + y = 5.
- Pela tabela, qual equação relaciona x e y?
- Quantos pontos distintos são suficientes para determinar e traçar uma reta no plano cartesiano?
- A reta y = −x passa pela origem (0, 0).
- A soma de dois números x e y é 12 (x + y = 12). Se y = 7, quanto vale x?
- Na reta y = x + 2, qual é a coordenada y do ponto cuja coordenada x é 4?
- Qual par ordenado é solução de y = 3x?
- A equação x + y = 4 possui apenas uma única solução real.
- A reta do gráfico corta o eixo y em qual ponto?
- Qual é o valor de x na equação 2x + y = 10 quando y = 4?
- Qual equação corresponde à reta desenhada no plano cartesiano?
- Em qual valor de x a reta y = −x + 4 corta o eixo x?
- Um táxi cobra R$ 6 de bandeirada + R$ 2 por km (y = 2x + 6). Pela tabela, qual é o valor de y para x = 5 km?
- As retas y = x + 1 e y = x − 2 se cruzam no primeiro quadrante.
- O ponto (2, k) pertence à reta 3x + y = 11. Qual é o valor de k?
- Qual reta do gráfico representa a equação x + y = 3?
- Qual é a coordenada x do ponto de interseção das retas y = x + 1 e y = −x + 5?
- Escrevendo a equação 2x − y = 4 na forma reduzida y = ax + b, obtemos:
- A reta y = 0,5x + 1 passa pelo ponto (4, 3).
- Na reta x − 2y = 6, qual é o valor de y quando x = 0?
- Qual é a área do triângulo formado pelos eixos x e y e pela reta y = −2x + 6?
- Para qual valor de k o ponto (k, k + 1) pertence à reta 2x − y = 3?
- Dois planos de internet têm equações de custo: A: y = 10x + 20 e B: y = 15x (x em GB extras). Em que ponto (x,
- Qual é a soma x + y das coordenadas do ponto de encontro das retas y = 2x − 1 e y = x + 3?
- A reta desenhada no plano cartesiano passa pelos pontos (0, 2) e (1, 4). Mantendo essa inclinação, qual é o va
- Qual equação do 1º grau abaixo tem o par ordenado (3, 5) como solução?
- A tabela apresenta quatro pares ordenados que pertencem a uma mesma reta. Qual é a equação dessa reta?
- No plano cartesiano, a equação x = −3 representa uma reta:

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9A1.5-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9A1.5-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.


---

## Parte 16 de 16: 9A1.6 (1 questões)

# Pedido: 1 questões da habilidade 9A1.6

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) 9A1.6

Inferir uma equação polinomial de 2º grau que modela um problema.

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente 1 questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo:

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é <span class="frac"><span>3</span><span>4</span></span> + <span class="frac"><span>1</span><span>4</span></span>?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]
```

## Distribuição obrigatória

- Tipos: múltipla escolha: 1; numérica: 0; verdadeiro ou falso: 0.
- Dificuldade: fáceis: 1; médias: 0; difíceis: 0.
- Letra da alternativa certa nas questões de múltipla escolha: A: 1; B: 0; C: 0; D: 0 (a certa **não pode** ficar quase sempre em A).
- Verdadeiro ou falso: 0 verdadeiras e 0 falsas.
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).
- Apoio visual: 1 das 1 questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).

## Regras

1. Múltipla escolha: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.
4. "conta": para toda questão de cálculo (múltipla escolha e numérica), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em V/F, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente `<span class="frac"><span>3</span><span>4</span></span>`.
   Potência: `10<sup>2</sup>`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!" (em V/F falsa: "Correto, é falso!") e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche. O campo "codigo" é o único que você acrescenta.
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.

## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)

```json
[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Qual das equações abaixo é uma <strong>equação do 2º grau</strong> na incógnita x?",
    "alternativas": [
      "3x + 5 = 0",
      "x³ − x = 0",
      "2x² − 7x + 1 = 0",
      "0x² + 4x − 8 = 0"
    ],
    "correta": "C",
    "explicacao_acerto": "Correto! Tem a forma ax² + bx + c = 0 com o maior expoente de x igual a 2 e coeficiente a = 2 ≠ 0.",
    "explicacao_erro": "A resposta certa é 2x² − 7x + 1 = 0.",
    "explicacao_alternativas": {
      "A": "3x + 5 = 0 é do 1º grau.",
      "B": "x³ − x = 0 é do 3º grau.",
      "D": "Como a = 0, o termo x² desaparece e sobra 4x − 8 = 0 (1º grau)."
    }
  },
  {
    "tipo": "numerica",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Escrevendo <strong>x² = 16</strong> na forma geral <strong>ax² + bx + c = 0</strong> (com a = 1), qual é o valor de <strong>c</strong>?",
    "resposta": "-16",
    "erros_previstos": [
      {
        "resposta": "16",
        "motivo": "Ao passar 16 para o primeiro membro, o sinal muda."
      },
      {
        "resposta": "0",
        "motivo": "0 é o valor de b, pois não há termo em x."
      }
    ],
    "explicacao_acerto": "Muito bem! x² − 16 = 0, então c = −16.",
    "explicacao_erro": "Passe o 16 para o lado esquerdo subtraindo."
  }
]
```

## Enunciados que já existem (NÃO repita nem faça variação trivial deles)

- Qual das equações abaixo é uma equação do 2º grau na incógnita x?
- Na equação 3x² − 5x − 2 = 0, quais são respectivamente os coeficientes a, b e c?
- Qual equação traduz corretamente a frase: 'O quadrado de um número x diminuído de 16 é igual a zero'?
- Um retângulo tem largura x e comprimento (x + 5). Sabendo que sua área é 36 m², qual equação na forma reduzida
- Escrevendo a equação x² = 7x − 10 na forma reduzida ax² + bx + c = 0 (com a = 1), obtemos:
- O produto de dois números inteiros consecutivos é igual a 56. Chamando o menor número de x, qual equação do 2º
- Reduzindo a equação (x + 2)² = 9 à forma ax² + bx + c = 0 (com a = 1), obtemos:
- Um triângulo tem base (x + 4) e altura x. Se a sua área é 30 cm², qual equação do 2º grau reduzida representa 
- Qual equação na forma reduzida é equivalente a 3x(x − 2) = x² + 5?
- A soma dos quadrados de dois números naturais consecutivos é 61. Chamando o menor de x, qual equação modela o 
- Em um polígono convexo de n lados, o número de diagonais é dado por d = n(n − 3) / 2. Sabendo que um polígono 
- Uma foto retangular de 10 cm × 15 cm terá uma moldura de largura uniforme x em toda a sua volta (aumentando ca
- Um triângulo retângulo tem catetos medindo x e (x + 7), e hipotenusa medindo (x + 8). Aplicando Pitágoras e re
- Reduza a equação fracionária x + (6 / x) = 5 (com x ≠ 0) à forma de equação do 2º grau:
- Qual equação do 2º grau possui exatamente as raízes x₁ = 3 e x₂ = −4?
- Um terreno quadrado de lado x tem área de 49 m². Qual equação representa essa situação?
- Na equação 3x² − 5x + 2 = 0, quais são os coeficientes a, b e c?
- A equação 0x² + 4x − 8 = 0 é uma equação do 2º grau.
- Na equação x² − 7x + 12 = 0, qual é o valor do coeficiente a?
- Um retângulo tem base x + 2 e altura x, com área igual a 24 cm². Qual equação modela a área?
- Escrevendo x² = 16 na forma geral ax² + bx + c = 0 (com a = 1), qual é o valor de c?
- A equação 2x² − 10 = 0 é chamada de equação do 2º grau incompleta.
- Qual frase corresponde à equação x² − 3x = 0?
- Na equação 5x² + 9x = 0, qual é o valor do termo independente c?
- O produto de um número natural x pelo seu sucessor é 30. Qual equação representa isso?
- Na equação x² + 6x = 0, os coeficientes são a = 1, b = 6 e c = 0.
- Um quadrado de lado x teve sua área dobrada e chegou a 72 m². Qual equação traduz o problema?
- Qual é a soma a + b + c dos coeficientes da equação x² + 4x − 2 = 0?
- A equação (x + 1)² = 9 é uma equação do 2º grau.
- Expandindo x(x − 5) = 6 e igualando a zero, obtemos:
- Em −x² + 5x − 4 = 0, qual é o valor de b?
- Qual das equações abaixo tem a = 2, b = 0 e c = −18?
- A área de um triângulo retângulo de base x e altura x é x²/2.
- Qual é o grau da equação x³ − x² + 2 = 0?
- Um jardim quadrado de lado x ganha uma faixa lateral de 3 m, virando um retângulo de área 54 m². Qual equação 
- Colocando (x + 2)(x + 3) = 20 na forma x² + bx + c = 0, qual é o valor de c?
- A soma de dois números é 10 e o produto deles é 21. Chamando um deles de x, qual equação determina x?
- A equação x(x + 4) = x² + 8 é uma equação do 2º grau.
- Um triângulo tem base x + 4, altura x e área 15 cm². Na forma x² + bx + c = 0, quanto vale c?
- Passando 2x² + 3 = 5x + 1 para a forma geral, obtemos:
- Na equação (x − 3)² = 16 expandida na forma x² + bx + c = 0, qual é o valor de b?
- Um terreno retangular tem perímetro 20 m e área 24 m². Se um lado é x, o outro é 10 − x. Qual equação determin
- Uma foto quadrada de lado x recebe uma moldura de 1 cm em todos os lados, totalizando área de 100 cm². Qual eq
- A soma dos quadrados de dois inteiros consecutivos é 61. Na forma geral reduzida, qual equação representa o pr
- Em um triângulo retângulo de catetos x e x + 2 e hipotenusa 10, na forma x² + bx + c = 0, quanto vale c?
- Uma caixa aberta será feita recortando quadrados de lado x nos cantos de um papelão de 10 × 8 cm. Se a base fi
- Para qual valor de m a equação (m − 2)x² + 3x − 1 = 0 deixa de ser do 2º grau?
- Um polígono tem n(n − 3)/2 = 9 diagonais. Qual equação do 2º grau na forma geral determina n?
- Um jardim retangular de 12 m × 8 m possui um canteiro central de área 60 m² cercado por uma faixa de passeio d
- No triângulo retângulo da figura, os catetos medem x e x + 3, e a hipotenusa mede 15. Aplicando o teorema de P
- O retângulo da figura tem altura x, base 2x − 1 e área igual a 45 cm². Qual equação na forma reduzida represen
- Escrevendo a equação (x + 4)(x − 2) = 7 na forma reduzida x² + bx + c = 0, qual é o valor do coeficiente c? Es
- O triplo do quadrado de um número positivo x, diminuído de 12, é igual a zero. Qual equação representa essa si

## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo `"codigo"` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes 1 códigos, sem trocar nem repetir nenhum.

| Código | Tipo | Dificuldade | Resposta certa | Imagem |
| :-- | :-- | :-- | :-- | :-- |
| 9A1.6-L5-01 | múltipla escolha | fácil | A | com imagem |

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente `"imagem": { "descricao": "frase que diz o que a imagem mostra" }` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: `9A1.6-L5-01.svg`).
- O SVG começa em `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">` (o `viewBox` é obrigatório; a imagem se ajusta à tela do celular) e termina em `</svg>`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.
- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, atributos `onclick` e parecidos, `javascript:`, `@import` e qualquer link ou `url()` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.


Antes de responder, refaça cada conta e confirme a letra certa.
