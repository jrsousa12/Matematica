# Catálogo de figuras (gerado por `node ferramentas/figuras/figura.mjs catalogo`: não editar)

29 moldes. Achar um molde: `node ferramentas/figuras/figura.mjs buscar <palavra>`. Ver o desenho: `figura.mjs ver <molde>`. Como usar e como criar um molde novo: `ferramentas/figuras/LEIA.md`.

## Números

### `fracao_pizza` (9N1.7, 9N1.8; usado 27x; impressão a1df60f2)

Fração em círculos divididos em partes iguais (pizza); mais de um círculo para frações maiores que 1.

- `partes`: partes iguais em cada círculo (1 a 24)
- `pintadas`: total de partes pintadas
- `inteiros`: opcional: quantos círculos desenhar (padrão: os necessários)

Exemplo: `{"molde":"fracao_pizza","dados":{"partes":8,"pintadas":3}}`

### `fracao_barra` (9N1.7, 9N1.8; usado 55x; impressão d292450f)

Fração em barras retangulares divididas em partes iguais; mais de uma barra para frações maiores que 1.

- `partes`: partes iguais em cada círculo (1 a 24)
- `pintadas`: total de partes pintadas
- `inteiros`: opcional: quantos círculos desenhar (padrão: os necessários)

Exemplo: `{"molde":"fracao_barra","dados":{"partes":5,"pintadas":7}}`

### `reta_numerica` (9N1.4, 9N1.7, 9N1.9; usado 91x; impressão adf51ba2)

Reta numérica com marcas igualmente espaçadas, subdivisões e pontos destacados com letra.

- `inicio`: primeiro valor marcado
- `fim`: último valor marcado
- `passo`: distância entre marcas com número
- `subdivisoes`: opcional: tracinhos entre duas marcas (0 a 9)
- `pontos`: opcional: [{ "valor": 1.5, "rotulo": "A" }]
- `ocultar`: opcional: valores cujo número não aparece (ex.: o que a questão pergunta)

Exemplo: `{"molde":"reta_numerica","dados":{"inicio":-2,"fim":3,"passo":1,"subdivisoes":1,"pontos":[{"valor":-1.5,"rotulo":"A"},{"valor":2.5,"rotulo":"B"}],"ocultar":[]}}`

## Radiciação

### `raizes` (9N1.6; usado 11x; impressão f324b4ad)

Um ou dois quadrados (área) ou cubos (volume), em escala, com a medida dentro e o lado ou a aresta embaixo: raiz quadrada e raiz cúbica.

- `itens`: de 1 a 2: [{ "tipo": "quadrado" ou "cubo", "medida": área ou volume, "unidade": "cm", "lado": texto embaixo, ex.: "?" ou "√50 cm" }]

Exemplo: `{"molde":"raizes","dados":{"itens":[{"tipo":"quadrado","medida":81,"unidade":"cm","lado":"√81 cm"},{"tipo":"cubo","medida":64,"unidade":"cm","lado":"∛64 cm"}]}}`

## Estatística: gráficos

### `grafico_colunas` (9E1.2, 9E2.1, 9E2.2; usado 115x; impressão 164a6c22)

Gráfico de colunas (ou de barras deitadas), simples ou agrupado, com valores e legenda.

- `categorias`: nomes no eixo (2 a 12)
- `series`: [{ "nome": "2025", "valores": [..] }] (1 a 4 séries)
- `orientacao`: opcional: "colunas" (padrão) ou "barras" (deitadas, boas para nomes longos)
- `titulo`: opcional
- `eixo`: opcional: nome do eixo dos valores
- `maximo`: opcional: topo do eixo
- `mostrarValores`: opcional: false esconde os números

Exemplo: `{"molde":"grafico_colunas","dados":{"titulo":"Livros lidos por mês","categorias":["Mar","Abr","Mai","Jun"],"series":[{"nome":"8º ano","valores":[12,18,9,15]},{"nome":"9º ano","valores":[10,22,14,11]}]}}`

### `grafico_linhas` (9E1.2, 9E2.1, 9E2.2, 9A2.5; usado 12x; impressão a49a1a56)

Gráfico de linhas (uma a quatro séries), com pontos marcados e valores.

- `rotulos`: marcas do eixo horizontal (2 a 12), ex.: meses
- `series`: [{ "nome": "Cidade A", "valores": [..] }]
- `titulo`: opcional
- `eixo`: opcional: nome do eixo dos valores
- `maximo`: opcional
- `mostrarValores`: opcional: false esconde os números

Exemplo: `{"molde":"grafico_linhas","dados":{"titulo":"Temperatura máxima (°C)","rotulos":["Seg","Ter","Qua","Qui","Sex"],"series":[{"valores":[24,27,25,30,28]}]}}`

### `grafico_setores` (9E1.2, 9E2.1, 9N2.3; usado 42x; impressão 18b92cd4)

Gráfico de setores (pizza) com legenda e porcentagens calculadas a partir dos valores.

- `fatias`: [{ "rotulo": "Futebol", "valor": 12 }] (2 a 6)
- `titulo`: opcional
- `mostrarPercentual`: opcional: false esconde as porcentagens

Exemplo: `{"molde":"grafico_setores","dados":{"titulo":"Esporte preferido","fatias":[{"rotulo":"Futebol","valor":12},{"rotulo":"Vôlei","valor":6},{"rotulo":"Basquete","valor":4},{"rotulo":"Outros","valor":2}]}}`

## Estatística: tabelas

### `tabela` (9E1.1, 9E1.2, 9E2.1, 9E1.5; usado 751x; impressão e54e8262)

Tabela simples ou de dupla entrada, com cabeçalho destacado e colunas que se ajustam ao texto.

- `cabecalho`: títulos das colunas (2 a 6)
- `linhas`: lista de linhas, cada uma com um valor por coluna (1 a 10)
- `titulo`: opcional
- `destacarLinha`: opcional: número da linha a destacar (1 = primeira)
- `fonteDados`: opcional: texto "Fonte: ..." embaixo

Exemplo: `{"molde":"tabela","dados":{"titulo":"Vendas da cantina","cabecalho":["Produto","Segunda","Terça"],"linhas":[["Suco",18,25],["Pão de queijo",30,22],["Fruta",12,15]],"fonteDados":"Dados fictícios."}}`

### `pictograma` (9E1.2, 9E2.1; usado 3x; impressão f36ae958)

Pictograma: cada símbolo vale uma quantidade (legenda); meio símbolo vale a metade.

- `itens`: [{ "rotulo": "Segunda", "quantidade": 25 }] (2 a 6)
- `valorIcone`: quanto vale cada símbolo
- `titulo`: opcional

Exemplo: `{"molde":"pictograma","dados":{"titulo":"Garrafas recolhidas","valorIcone":10,"itens":[{"rotulo":"Segunda","quantidade":30},{"rotulo":"Terça","quantidade":45},{"rotulo":"Quarta","quantidade":20}]}}`

## Probabilidade: sorteio

### `sorteio` (9E2.4; usado 41x; impressão 4b18ede8)

Sorteio para probabilidade: urna com bolas coloridas, roleta de partes iguais, as faces de um dado ou as faces de uma moeda.

- `objeto`: urna, roleta, dado ou moeda
- `bolas`: urna: lista de { cor, quantidade } (até 20 bolas)
- `recipiente`: urna: opcional, urna, caixa, saco ou sacola (só no texto falado)
- `setores`: roleta: lista de cores, uma por parte igual (2 a 12; "cinza" = parte sem cor citada)
- `numeros`: roleta: opcional, true numera as partes de 1 em diante
- `quantidade`: dado (1 ou 2) ou moeda (1 a 3): opcional, padrão 1

Exemplo: `{"molde":"sorteio","dados":{"objeto":"urna","bolas":[{"cor":"vermelha","quantidade":3},{"cor":"azul","quantidade":2},{"cor":"branca","quantidade":5}]}}`

## Geometria: figuras planas

### `triangulo` (9G1.5, 9G1.6, 9G2.3, 9G2.4; usado 59x; impressão b5ed3158)

Triângulo com nomes dos vértices, medidas dos lados e dos ângulos, ângulo reto e cevianas (altura, mediana, bissetriz).

- `lados`: opcional: [AB, BC, CA] em números; o desenho fica em escala
- `forma`: opcional sem "lados": equilatero, isosceles, escaleno, obtusangulo
- `reto`: opcional: "A", "B" ou "C" (marca o ângulo reto)
- `nomes`: opcional: ["A","B","C"]; [] esconde
- `rotulosLados`: opcional: [AB, BC, CA], ex.: ["5 cm", null, "x"]
- `rotulosAngulos`: opcional: [A, B, C], ex.: ["60°", "x", null]
- `cevianas`: opcional: [{ "tipo": "altura" | "mediana" | "bissetriz", "vertice": "A" }]

Exemplo: `{"molde":"triangulo","dados":{"lados":[5,4,3],"reto":"C","rotulosLados":["5 cm","4 cm","3 cm"]}}`

### `poligono` (9G1.4, 9G2.3, 9M2.2; usado 70x; impressão 3de0d998)

Polígono regular ou não regular (3 a 12 lados), com vértices, rótulos e diagonais a partir de um vértice.

- `lados`: número de lados (3 a 12)
- `regular`: opcional: false desenha um não regular
- `nomes`: opcional: true põe letras nos vértices
- `rotulosLados`: opcional: textos dos lados, na ordem
- `rotulosAngulos`: opcional: textos dos ângulos internos
- `diagonais`: opcional: true traça as diagonais do 1º vértice

Exemplo: `{"molde":"poligono","dados":{"lados":6,"nomes":true,"diagonais":true}}`

### `angulo` (9G1.5, 9G1.10, 9G2.3; usado 6x; impressão 0d430cbe)

Ângulo com vértice, dois lados (semirretas), arco e medida; ângulo reto ganha o quadradinho.

- `graus`: medida usada no desenho (1 a 180)
- `rotulo`: opcional: texto do arco (padrão: a medida, ex.: "50°"; use "x" para incógnita)
- `nomes`: opcional: [ponto do 1º lado, vértice, ponto do 2º lado], ex.: ["A","O","B"]

Exemplo: `{"molde":"angulo","dados":{"graus":50,"nomes":["A","O","B"]}}`

### `retangulo` (9M2.2, 9M2.3; usado 51x; impressão 87d7a18b)

Retângulo ou quadrado em escala, com medidas e malha opcional (contar quadradinhos de área).

- `base`: medida da base (número)
- `altura`: medida da altura (número)
- `rotuloBase`: opcional (ex.: "8 cm"; padrão: o número)
- `rotuloAltura`: opcional
- `malha`: opcional: true desenha a malha de 1 em 1 (medidas inteiras até 20)

Exemplo: `{"molde":"retangulo","dados":{"base":6,"altura":4,"rotuloBase":"6 m","rotuloAltura":"4 m","malha":true}}`

## Geometria: retas e circunferência

### `paralelas_transversal` (9G1.9, 9G1.10, 9G2.3; usado 33x; impressão a60d58df)

Duas paralelas (r e s) cortadas por uma transversal (t), com os 8 ângulos numerados de 1 a 8.

- `angulo`: inclinação da transversal em graus (15 a 165); é a medida dos ângulos 1, 3, 5 e 7
- `rotulos`: opcional: { "1": "x", "5": "60°" } (posições: 1 acima à direita, 2 acima à esquerda, 3 abaixo à esquerda, 4 abaixo à direita; 5 a 8 iguais na reta de baixo)
- `nomes`: opcional: false esconde as letras r, s e t

Exemplo: `{"molde":"paralelas_transversal","dados":{"angulo":60,"rotulos":{"3":"60°","5":"x"}}}`

### `tales` (9G2.6, 9A2.1; usado 1x; impressão f6d4b563)

Três paralelas cortadas por duas transversais (teorema de Tales), com as medidas dos segmentos.

- `esquerda`: dois textos dos segmentos na transversal da esquerda, de cima para baixo, ex.: ["4", "6"]
- `direita`: dois textos na transversal da direita, ex.: ["6", "x"]
- `proporcao`: opcional: [distância 1, distância 2] usadas no desenho (padrão [2, 3])

Exemplo: `{"molde":"tales","dados":{"esquerda":["4 cm","6 cm"],"direita":["6 cm","x"]}}`

### `circunferencia` (9G1.8, 9G2.7; usado 48x; impressão b7c97389)

Circunferência com centro O e os elementos escolhidos: raio, diâmetro, corda, arco, ângulo central, ângulo inscrito e tangente.

- `elementos`: lista com alguns de: raio, diametro, corda, arco, angulo_central, angulo_inscrito, tangente
- `rotulos`: opcional: { "raio": "5 cm", "angulo_central": "80°", ... }

Exemplo: `{"molde":"circunferencia","dados":{"elementos":["raio","arco","angulo_central","angulo_inscrito"],"rotulos":{"raio":"r","angulo_central":"80°","angulo_inscrito":"x"}}}`

## Geometria: Pitágoras e semelhança

### `pitagoras` (9G2.4, 9N1.6; usado 25x; impressão 2a24317e)

Triângulo retângulo com um quadrado sobre cada lado (ou modo limpo sem quadrados) e altura relativa opcional.

- `a`: cateto horizontal (número)
- `b`: cateto vertical (número)
- `hipotenusa`: opcional: se for dada, o conferidor checa a conta
- `mostrar`: opcional: "areas" (padrão: 9, 16, 25), "letras" (a², b², c²) ou "nada"
- `rotulosLados`: opcional: [cateto a, cateto b, hipotenusa], ex.: ["3", "4", "x"]
- `semQuadrados`: opcional: true desenha só o triângulo retângulo limpo (sem os quadrados nos lados)
- `altura`: opcional: true desenha a altura tracejada relativa à hipotenusa
- `rotuloAltura`: opcional: texto da altura quando altura=true, ex.: "h" ou "4,8"

Exemplo: `{"molde":"pitagoras","dados":{"a":3,"b":4,"mostrar":"areas"}}`

### `relacoes_metricas` (9G2.4; usado 0x; impressão 6e0af46a)

Triângulo retângulo com hipotenusa na base, altura tracejada h e projeções m e n (h² = m·n, b² = a·m, c² = a·n).

- `m`: projeção esquerda sobre a hipotenusa (número positivo)
- `n`: projeção direita sobre a hipotenusa (número positivo)
- `rotulos`: opcional: [m, n, h, b, c, a] para exibir nos segmentos (ex.: ["9", "16", "h", "", "", "25"])

Exemplo: `{"molde":"relacoes_metricas","dados":{"m":9,"n":16,"rotulos":["9","16","h","b","c","25"]}}`

### `semelhantes` (9G1.7, 9G2.5, 9A2.1; usado 32x; impressão 559e57c2)

Dois triângulos semelhantes lado a lado (o segundo ampliado ou reduzido pela razão), com medidas correspondentes.

- `lados`: [AB, BC, CA] do primeiro triângulo (números, dão a forma)
- `razao`: quanto o segundo é maior (ex.: 2) ou menor (ex.: 0.5)
- `nomes1`: opcional: ["A","B","C"]
- `nomes2`: opcional: ["D","E","F"]
- `rotulos1`: opcional: textos dos lados do 1º
- `rotulos2`: opcional: textos dos lados do 2º
- `rotulosAngulos`: opcional: textos dos ângulos (iguais nos dois)

Exemplo: `{"molde":"semelhantes","dados":{"lados":[4,3,2.5],"razao":1.5,"rotulos1":["4","3",null],"rotulos2":["6","x",null]}}`

## Plano cartesiano e malha

### `plano_cartesiano` (9G2.8, 9G1.1, 9A1.5, 9A1.8, 9A2.5; usado 128x; impressão 0d64134a)

Plano cartesiano com eixos, malha, pontos com nome, segmentos, polígonos (transformações) e gráficos de retas e parábolas.

- `x`: [mínimo, máximo] do eixo x
- `y`: [mínimo, máximo] do eixo y
- `pontos`: opcional: [{ "x": 2, "y": 3, "rotulo": "A" }]
- `segmentos`: opcional: [["A","B"]] (pelos nomes dos pontos)
- `poligonos`: opcional: [{ "pontos": [[1,1],[3,1],[2,3]], "rotulo": "F" }]
- `funcoes`: opcional: reta { "a": 2, "b": 1 } (y = ax + b) ou parábola { "a": 1, "b": 0, "c": -4 }
- `grade`: opcional: false esconde a malha
- `coordenadas`: opcional: true escreve (x, y) ao lado de cada ponto

Exemplo: `{"molde":"plano_cartesiano","dados":{"x":[-4,5],"y":[-3,5],"pontos":[{"x":1,"y":3,"rotulo":"A"},{"x":4,"y":-1,"rotulo":"B"}],"segmentos":[["A","B"]],"funcoes":[{"a":0.5,"b":1}]}}`

### `malha_quadriculada` (9M2.2, 9M2.3, 9G1.1, 9G2.1, 9G2.2; usado 81x; impressão b6687066)

Malha quadriculada com figuras (área, perímetro, ampliação, simetria), eixos numerados com escala e caminhos com seta (deslocamento em mapa).

- `colunas`: quadradinhos na horizontal (2 a 24)
- `linhas`: quadradinhos na vertical (2 a 20)
- `figuras`: opcional: [{ "pontos": [[0,0],[4,0],[4,3]], "rotulo": "A" }] (vértices nos cruzamentos; (0,0) = canto de baixo à esquerda)
- `caminhos`: opcional: [{ "pontos": [[0,0],[3,0],[3,2]] }] (seta no fim)
- `pontos`: opcional: [{ "x": 1, "y": 2, "rotulo": "Escola" }]
- `eixos`: opcional: true desenha eixos x e y com valores dos intervalos
- `passo`: opcional: valor de cada quadradinho nos eixos (padrão 1)
- `unidade`: opcional: unidade exibida nos eixos (ex.: "km", "m")

Exemplo: `{"molde":"malha_quadriculada","dados":{"colunas":10,"linhas":6,"figuras":[{"pontos":[[1,1],[5,1],[5,3],[3,3],[3,5],[1,5]],"rotulo":"F"}],"caminhos":[{"pontos":[[6,1],[9,1],[9,4]]}],"pontos":[{"x":9,"y":4,"rotulo":"Escola"}]}}`

## Sólidos

### `solido` (9G1.2, 9G1.3, 9M2.4; usado 28x; impressão 08d99afc)

Sólido em perspectiva (prisma, pirâmide, cubo, paralelepípedo, cilindro, cone, esfera), arestas escondidas tracejadas e medidas.

- `tipo`: prisma, piramide, cubo, paralelepipedo, cilindro, cone, esfera
- `lados`: para prisma e pirâmide: lados da base (3 a 8)
- `rotulos`: opcional: { "altura": "10 cm", "raio": "3 cm", "aresta": "4 cm", "comprimento": "..", "largura": ".." }

Exemplo: `{"molde":"solido","dados":{"tipo":"prisma","lados":5,"rotulos":{"altura":"h"}}}`

## Planificações

### `planificacao` (9G1.3, 9M2.3; usado 21x; impressão 038a3a53)

Planificação de sólidos: cubo (qualquer arranjo de 6 quadrados), prisma triangular, pirâmide quadrangular, cilindro e cone.

- `tipo`: cubo, prisma_triangular, piramide_quadrada, cilindro, cone
- `celulas`: só para cubo, opcional: 6 posições [coluna, linha] dos quadrados (padrão: a cruz)

Exemplo: `{"molde":"planificacao","dados":{"tipo":"cubo","celulas":[[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]]}}`

## Álgebra

### `balanca` (9A1.1, 9A1.2; usado 15x; impressão 1590915c)

Balança de dois pratos com caixas de valor desconhecido (x) e pesos numerados; equilibrada = equação.

- `esquerda`: itens do prato da esquerda, ex.: ["x", "x", 3] (texto = caixa desconhecida; número = peso)
- `direita`: itens do prato da direita, ex.: [11]
- `equilibrada`: opcional: false desenha a balança pendendo para o lado mais pesado (precisa de "valorX")
- `valorX`: opcional: valor da caixa, para o conferidor checar o equilíbrio

Exemplo: `{"molde":"balanca","dados":{"esquerda":["x","x",3],"direita":[11],"valorX":4}}`

### `sequencia` (9A1.3; usado 2x; impressão 8855de05)

Sequência de figuras com bolinhas (em quadrado, triângulo ou linha), com a figura seguinte em branco ("?").

- `termos`: quantidade de bolinhas de cada figura, ex.: [1, 3, 6, 10] (2 a 5 figuras, até 36 bolinhas)
- `arranjo`: opcional: quadrado (padrão), triangulo ou linha
- `proxima`: opcional: true acrescenta a figura seguinte com "?"

Exemplo: `{"molde":"sequencia","dados":{"termos":[1,3,6],"arranjo":"triangulo","proxima":true}}`

## Explicações

### `passos` (todas; usado 2x; impressão 192e31b7)

Explicação em passos numerados (até 6), com figura opcional em cima; animada, cada passo aparece por vez.

- `passos`: lista de textos (ou { "texto": "...", "destaque": true } para o passo principal)
- `titulo`: opcional
- `figura`: opcional: { "molde": "...", "dados": { ... } } desenhada acima dos passos

Exemplo: `{"molde":"passos","dados":{"titulo":"Fração de um número","figura":{"molde":"fracao_barra","dados":{"partes":4,"pintadas":3}},"passos":["Divida 20 em 4 partes iguais: 20 ÷ 4 = 5.","Cada parte vale 5. Pegue 3 partes.",{"texto":"3 × 5 = 15. Então 3/4 de 20 = 15.","destaque":true}]}}`

### `resolucao` (9A1.1, 9A1.7, 9N1.5, 9N2.1; usado 2x; impressão 30e2bed8)

Resolução de conta ou equação, linha por linha, alinhada pelo sinal de igual, com nota de cada passagem.

- `linhas`: lista de linhas da conta, ex.: ["2x + 3 = 11", "2x = 8", "x = 4"] (2 a 8)
- `notas`: opcional: o que foi feito para chegar a cada linha a partir da 2ª, ex.: [null, "tirei 3 dos dois lados", "dividi os dois lados por 2"]
- `dados`: opcional: lista de dados do problema, mostrada antes da conta
- `titulo`: opcional
- `figura`: opcional: figura em cima

Exemplo: `{"molde":"resolucao","dados":{"titulo":"Resolvendo a equação","linhas":["2x + 3 = 11","2x = 11 − 3","2x = 8","x = 8 ÷ 2","x = 4"],"notas":[null,"o 3 passa subtraindo",null,"o 2 passa dividindo",null]}}`

### `lado_a_lado` (todas; usado 23x; impressão c00fcab1)

Molde composto que exibe duas figuras lado a lado (ex.: tabela e gráfico, ou sólido e planificação).

- `esquerda`: figura esquerda: { "molde": "...", "dados": { ... } }
- `direita`: figura direita: { "molde": "...", "dados": { ... } }
- `titulo`: opcional: título acima do conjunto
- `rotuloEsquerda`: opcional: legenda curta abaixo da figura esquerda
- `rotuloDireita`: opcional: legenda curta abaixo da figura direita
- `empilhado`: opcional: true põe uma figura embaixo da outra, maiores (bom para barras e figuras largas no celular)

Exemplo: `{"molde":"lado_a_lado","dados":{"titulo":"Mesma fração em duas representações","esquerda":{"molde":"fracao_pizza","dados":{"partes":4,"pintadas":3}},"direita":{"molde":"fracao_barra","dados":{"partes":4,"pintadas":3}},"rotuloEsquerda":"Pizza (3/4)","rotuloDireita":"Barra (3/4)"}}`
