# Jogos do 4º bimestre (app 2.61.0): ficha para revisar com o Gemini

**Situação:** no app de teste desde 27/12/2026. **Ainda não revisado.** Já está no app principal desde 28/12/2026, por ordem do professor.

**O que pedir ao Gemini:** se o texto é claro para o 9º ano, se há uma única resposta certa e se o porquê ensina. Devolver a lista do que mudar, por habilidade e item.

Habilidades: 9G2.8 (Ponto médio e distância no plano cartesiano); 9G1.1 (Transformações no plano (reflexão, translação, rotação)); 9G2.1 (Deslocamento em mapas e plantas); 9A1.5 (Equação com duas variáveis e reta); 9A1.8 (Representações de função afim e quadrática); 9A2.5 (Problemas com função afim); 9A1.6 (Montar equação do 2º grau); 9A1.7 (Resolver equação do 2º grau); 9A2.4 (Problemas com equação do 2º grau); 9G2.2 (Construir figuras com condições dadas); 9E1.1 (População, variáveis e tipos de variável); 9E1.3 (Finalidade de uma pesquisa); 9E2.3 (Passos de uma pesquisa); 9E2.2 (Argumentar com base em tabelas e gráficos).

Gerada por `ferramentas/ficha-jogos.mjs` a partir dos arquivos `jogos-*.json`. Traz tudo o que os três jogos têm nessas habilidades.

## Decida rápido

### 9G2.8: No plano cartesiano: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | O ponto médio de (2, 4) e (6, 10) é (4, 7) | Certa | (2 + 6) ÷ 2 = 4 e (4 + 10) ÷ 2 = 7. |
| 2 | O ponto médio de (0, 0) e (8, 6) é (8, 3) | Errada | É preciso dividir as duas somas por 2: (4, 3). |
| 3 | A distância de (0, 0) a (3, 4) é 5 | Certa | 3² + 4² = 25 e √25 = 5. |
| 4 | A distância de (0, 0) a (3, 4) é 7 | Errada | Não se somam os catetos: √(9 + 16) = 5. |
| 5 | A distância entre (1, 2) e (1, 9) é 7 | Certa | Mesmo x: basta 9 − 2 = 7. |
| 6 | A distância entre (2, 5) e (8, 5) é 10 | Errada | Mesmo y: 8 − 2 = 6. |
| 7 | O ponto (−3, 4) fica no 2º quadrante | Certa | x negativo e y positivo. |
| 8 | O ponto (2, −5) fica no 3º quadrante | Errada | x positivo e y negativo: 4º quadrante. |
| 9 | O ponto médio de (−4, 2) e (4, 2) é (0, 2) | Certa | As coordenadas x se anulam: (−4 + 4) ÷ 2 = 0. |
| 10 | O ponto (0, 7) está sobre o eixo x | Errada | x = 0 põe o ponto no eixo y. |
| 11 | A distância entre (1, 1) e (4, 5) é 5 | Certa | Diferenças 3 e 4: √(9 + 16) = 5. |

### 9G1.1: Sobre transformações no plano: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | A translação muda a figura de lugar sem girar | Certa | Todos os pontos andam o mesmo tanto na mesma direção. |
| 2 | A reflexão aumenta o tamanho da figura | Errada | Reflexão mantém o tamanho e a forma. |
| 3 | A rotação mantém as medidas da figura | Certa | Girar não estica nem encolhe. |
| 4 | Refletir (3, 2) no eixo x dá (3, −2) | Certa | No eixo x, o y troca de sinal. |
| 5 | Refletir (3, 2) no eixo y dá (3, −2) | Errada | No eixo y, o x troca de sinal: (−3, 2). |
| 6 | Transladar (1, 1) 4 unidades para a direita dá (5, 1) | Certa | Só o x aumenta: 1 + 4. |
| 7 | Transladar (2, 3) 2 unidades para cima dá (4, 3) | Errada | Para cima muda o y: (2, 5). |
| 8 | Girar (2, 0) 90° no sentido anti-horário na origem dá (0, 2) | Certa | O ponto passa do eixo x para o eixo y. |
| 9 | Girar (2, 0) 180° na origem dá (2, 0) | Errada | Meia volta leva a (−2, 0). |
| 10 | Girar uma figura 360° a devolve ao mesmo lugar | Certa | É uma volta completa. |
| 11 | Depois de uma reflexão, a figura fica espelhada | Certa | Direita e esquerda trocam de lado. |

### 9G2.1: Sobre mapas e trajetos: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Olhando para o Norte e virando à direita, fico de frente para o Leste | Certa | No sentido horário, depois do Norte vem o Leste. |
| 2 | Olhando para o Leste e virando à direita, fico de frente para o Norte | Errada | Depois do Leste, à direita, vem o Sul. |
| 3 | Olhando para o Sul e virando à esquerda, fico de frente para o Leste | Certa | De costas para o Norte, a esquerda é o Leste. |
| 4 | Dar meia volta é girar 90° | Errada | Meia volta é 180°. |
| 5 | 3 km para o Leste e 4 km para o Norte: a 5 km em linha reta | Certa | 3² + 4² = 5². |
| 6 | 2 quadras para o Leste e 2 para o Oeste: volto ao começo | Certa | São sentidos opostos. |
| 7 | De (1, 1) a (4, 1) andam-se 3 unidades para cima | Errada | O x mudou: são 3 para a direita. |
| 8 | Na escala 1 : 100, 1 cm da planta vale 1 m | Certa | 100 cm = 1 m. |
| 9 | Na escala 1 : 100, 5 cm da planta valem 50 m | Errada | 5 × 100 = 500 cm = 5 m. |
| 10 | O Oeste fica no lado oposto ao Leste | Certa | São os dois sentidos da mesma direção. |
| 11 | Partindo de (0, 0): 2 à direita e 3 acima chega a (3, 2) | Errada | Direita muda x e acima muda y: (2, 3). |

### 9A1.5: O par é solução da equação?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | (2, 3) é solução de x + y = 5 | Sim | 2 + 3 = 5. |
| 2 | (4, 4) é solução de x + y = 10 | Não | 4 + 4 = 8. |
| 3 | (7, 3) é solução de x − y = 4 | Sim | 7 − 3 = 4. |
| 4 | (3, 7) é solução de x − y = 4 | Não | 3 − 7 = −4: a ordem importa. |
| 5 | (1, 3) é solução de y = 2x + 1 | Sim | 2 × 1 + 1 = 3. |
| 6 | (3, 1) é solução de y = 2x + 1 | Não | 2 × 3 + 1 = 7, e y é 1. |
| 7 | (0, 4) é solução de y = x + 4 | Sim | 0 + 4 = 4. |
| 8 | (4, 0) é solução de y = x + 4 | Não | 4 + 4 = 8, e y é 0. |
| 9 | (2, 2) é solução de y = −x + 4 | Sim | −2 + 4 = 2. |
| 10 | (−1, 3) é solução de 2x + y = 1 | Sim | 2 × (−1) + 3 = 1. |
| 11 | (5, 1) é solução de x + 2y = 9 | Não | 5 + 2 × 1 = 7. |

### 9A1.8: É função?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | y = 2x + 3 | É função | Para cada valor de x existe um único valor de y. |
| 2 | Cada aluno da turma e o seu número de chamada. | É função | Cada aluno tem um único número de chamada. |
| 3 | Cada número positivo e as suas raízes quadradas: 4 → 2 e −2. | Não é função | O 4 fica ligado a dois valores (2 e −2). Cada entrada precisa de uma única saída. |
| 4 | Tabela: x = 1, 2, 3 e y = 5, 5, 5. | É função | Cada x tem um único y. Repetir o y não é problema. |
| 5 | Tabela: x = 1, 1, 2 e y = 3, 4, 5. | Não é função | O x = 1 aparece com dois valores de y (3 e 4). |
| 6 | y = x² | É função | Para cada x existe um único y, o quadrado de x. |
| 7 | A circunferência x² + y² = 9, com y em função de x. | Não é função | Para x = 0, y pode ser 3 ou −3: dois valores para o mesmo x. |
| 8 | Cada pessoa e a sua data de nascimento. | É função | Cada pessoa tem uma única data de nascimento. |
| 9 | Cada número natural e os seus divisores (por exemplo, 6 → 1, 2, 3 e 6). | Não é função | O 6 fica ligado a vários valores. |
| 10 | O preço a pagar por pães de R$ 0,50 cada, conforme a quantidade comprada. | É função | Cada quantidade tem um único preço: y = 0,5x. |
| 11 | Gráfico: uma reta vertical em x = 3. | Não é função | Uma reta vertical liga o mesmo x = 3 a infinitos valores de y. |
| 12 | Gráfico: uma reta inclinada que passa pela origem. | É função | Cada x encontra a reta em um único ponto. |
| 13 | y = 5, para qualquer x. | É função | É uma função constante: todo x tem o mesmo y. |
| 14 | Para cada x, y é qualquer número maior que x. | Não é função | Para x = 1, por exemplo, y pode ser 2, 3, 10... Não há um único y. |

### 9A2.5: Sobre situações de função afim: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Táxi de R$ 5 mais R$ 3 por km: 4 km custam R$ 17 | Certa | 5 + 3 × 4 = 17. |
| 2 | Táxi de R$ 5 mais R$ 3 por km: 10 km custam R$ 80 | Errada | 5 + 3 × 10 = 35. |
| 3 | Plano de R$ 40 mais R$ 2 por aula: P = 40 + 2a | Certa | A parte fixa soma à parte por aula. |
| 4 | Plano de R$ 40 mais R$ 2 por aula: P = 42a | Errada | Os R$ 40 não se multiplicam por aula. |
| 5 | Cada pão custa R$ 1: o total cresce de forma afim | Certa | P = 1 × n: aumento constante. |
| 6 | Salário de R$ 1 000 mais R$ 50 por venda: 4 vendas dão R$ 1 200 | Certa | 1 000 + 4 × 50 = 1 200. |
| 7 | Tanque com 100 L que perde 5 L por hora: após 3 h tem 85 L | Certa | 100 − 3 × 5 = 85. |
| 8 | Tanque com 100 L que perde 5 L por hora: V = 100 + 5t | Errada | O volume diminui: V = 100 − 5t. |
| 9 | Em P = 20 + 4n, a parte fixa é 4 | Errada | A parte fixa é 20; o 4 multiplica n. |
| 10 | Custo C = 100 + 10n e venda V = 20n: empatam com 10 unidades | Certa | 20 × 10 = 200 = 100 + 10 × 10. |
| 11 | Em L = 10n − 100, há lucro com 5 unidades | Errada | 10 × 5 − 100 = −50: é prejuízo. |

### 9A1.6: A equação traduz a frase?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | O quadrado de um número é 49: x² = 49 | Sim | Quadrado do número é x². |
| 2 | O quadrado de um número é 49: 2x = 49 | Não | 2x é o dobro, não o quadrado. |
| 3 | Um número vezes o seguinte dá 30: x(x + 1) = 30 | Sim | O seguinte de x é x + 1. |
| 4 | Um número vezes o seguinte dá 30: x + (x + 1) = 30 | Não | A frase fala em produto, não em soma. |
| 5 | O quadrado menos o dobro dá 8: x² − 2x = 8 | Sim | x² é o quadrado e 2x é o dobro. |
| 6 | Área 24 com lados x e x + 2: x(x + 2) = 24 | Sim | Área do retângulo é o produto dos lados. |
| 7 | Área 24 com lados x e x + 2: 4x + 4 = 24 | Não | 4x + 4 é o perímetro. |
| 8 | x² − 5x + 6 = 0 é uma equação do 2º grau | Sim | O maior expoente de x é 2. |
| 9 | 3x − 9 = 0 é uma equação do 2º grau | Não | Não há x²: é do 1º grau. |
| 10 | Em 2x² − 3x + 1 = 0, temos b = 3 | Não | O sinal faz parte: b = −3. |
| 11 | Soma dos quadrados de x e x + 1 é 61: x² + (x + 1)² = 61 | Sim | Cada número é elevado ao quadrado antes de somar. |

### 9A1.7: O número é raiz da equação?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | x = 3 é raiz de x² − 9 = 0 | Sim | 9 − 9 = 0. |
| 2 | x = 9 é raiz de x² − 9 = 0 | Não | 81 − 9 = 72. |
| 3 | x = −3 é raiz de x² − 9 = 0 | Sim | (−3)² = 9. |
| 4 | x = 2 é raiz de x² − 5x + 6 = 0 | Sim | 4 − 10 + 6 = 0. |
| 5 | x = 6 é raiz de x² − 5x + 6 = 0 | Não | 36 − 30 + 6 = 12. |
| 6 | x = 0 é raiz de x² − 4x = 0 | Sim | 0 − 0 = 0. |
| 7 | x = 4 é raiz de x² − 4x = 0 | Sim | 16 − 16 = 0. |
| 8 | x = −2 é raiz de x² − 4x = 0 | Não | 4 + 8 = 12. |
| 9 | x = 5 é raiz de x² − 8x + 15 = 0 | Sim | 25 − 40 + 15 = 0. |
| 10 | x = −1 é raiz de x² + 2x − 3 = 0 | Não | 1 − 2 − 3 = −4. |
| 11 | x = 1 é raiz de x² + 2x − 3 = 0 | Sim | 1 + 2 − 3 = 0. |

### 9A2.4: A resposta do problema está certa?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Quadrado de área 121 m²: o lado mede 11 m | Certa | 11² = 121. |
| 2 | Quadrado de área 64 m²: o lado mede 32 m | Errada | Raiz de 64 é 8, não a metade. |
| 3 | O quadrado de um positivo mais 11 é 60: o número é 7 | Certa | 49 + 11 = 60. |
| 4 | Lados x e 2x com área 32: x = 4 | Certa | 4 × 8 = 32. |
| 5 | Lados x e 2x com área 50: x = 25 | Errada | 2x² = 50 dá x = 5. |
| 6 | Dois naturais seguidos com produto 56: 7 e 8 | Certa | 7 × 8 = 56. |
| 7 | Soma 10 e produto 21: os números são 4 e 6 | Errada | 4 × 6 = 24. São 3 e 7. |
| 8 | Base 8 e altura 6: a área do triângulo é 48 | Errada | Área do triângulo é (8 × 6) ÷ 2 = 24. |
| 9 | Catetos 6 e 8: a hipotenusa mede 10 | Certa | 36 + 64 = 100. |
| 10 | O quadrado de um positivo é o dobro dele: o número é 2 | Certa | 2² = 2 × 2. |
| 11 | Medida de lado pode ser a raiz negativa | Errada | Comprimento é positivo: descarta-se a negativa. |

### 9G2.2: Dá para construir a figura?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Lados 3, 4 e 5 | Dá | 3 + 4 é maior que 5. |
| 2 | Lados 1, 2 e 6 | Não dá | 1 + 2 é menor que 6. |
| 3 | Lados 5, 5 e 5 | Dá | É um triângulo equilátero. |
| 4 | Lados 4, 4 e 10 | Não dá | 4 + 4 é menor que 10. |
| 5 | Lados 2, 3 e 5 | Não dá | 2 + 3 = 5: fica em linha reta. |
| 6 | Lados 6, 7 e 8 | Dá | 6 + 7 é maior que 8. |
| 7 | Lados 10, 6 e 6 | Dá | 6 + 6 é maior que 10. |
| 8 | Triângulo com dois ângulos de 90° | Não dá | A soma passaria de 180°. |
| 9 | Triângulo com ângulos de 60°, 60° e 60° | Dá | A soma é 180°. |
| 10 | Quadrado de lado 4 cm | Dá | Quatro lados iguais e ângulos retos. |
| 11 | Triângulo com ângulos de 100° e 90° | Não dá | Os dois já passam de 180°. |

### 9E1.1: Sobre população e variáveis: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | População é o grupo todo que se quer estudar | Certa | A amostra é só uma parte dela. |
| 2 | Amostra é uma parte da população | Certa | Ela representa o grupo todo. |
| 3 | A amostra pode ser maior que a população | Errada | É um pedaço da população. |
| 4 | Cor preferida é uma variável qualitativa | Certa | A resposta é uma qualidade, não um número. |
| 5 | Altura é uma variável qualitativa | Errada | É medida com número: quantitativa contínua. |
| 6 | Número de irmãos é quantitativa discreta | Certa | Vem de uma contagem. |
| 7 | Tempo de uma corrida é quantitativa discreta | Errada | Vem de medição: contínua. |
| 8 | Escolaridade é qualitativa ordinal | Certa | As categorias têm ordem. |
| 9 | Time do coração é qualitativa ordinal | Errada | Não há ordem entre os times: é nominal. |
| 10 | CEP é uma variável quantitativa | Errada | É um código: não faz sentido somar. |
| 11 | Peso de uma mochila é quantitativa contínua | Certa | Pode ter qualquer valor numa medição. |

### 9E1.3: Sobre pesquisas: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Censo pesquisa todos os elementos da população | Certa | Ninguém fica de fora. |
| 2 | Pesquisa amostral pergunta a todos | Errada | Ela ouve só uma parte. |
| 3 | Amostra economiza tempo e dinheiro | Certa | Há menos gente a ouvir. |
| 4 | Para testar a duração de lâmpadas, usa-se amostra | Certa | Testar todas gastaria todas. |
| 5 | Uma pesquisa de opinião garante quem vai ganhar | Errada | Ela estima, com margem de erro. |
| 6 | Perguntar só a amigos representa a escola toda | Errada | O grupo é escolhido: a amostra fica viciada. |
| 7 | Uma pesquisa pode ajudar a decidir o lanche da cantina | Certa | Ela mostra a preferência dos alunos. |
| 8 | Perguntar a 10 pessoas basta para representar um país inteiro | Errada | A amostra é pequena demais. |
| 9 | Sortear os entrevistados ajuda a evitar preferência | Certa | Todos têm chance de ser escolhidos. |
| 10 | Saber antes o objetivo da pesquisa não faz diferença | Errada | O objetivo decide as perguntas e o público. |
| 11 | Pesquisas de saúde ajudam a planejar vacinas | Certa | Mostram onde está a necessidade. |

### 9E2.3: Na organização de uma pesquisa: certo ou errado?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Definir o objetivo vem antes de coletar os dados | Certa | Sem objetivo não se sabe o que perguntar. |
| 2 | O gráfico é feito antes da coleta | Errada | Sem dados não há o que desenhar. |
| 3 | Escolher o público faz parte do planejamento | Certa | É quem vai responder. |
| 4 | Organizar em tabela ajuda a ler os dados | Certa | Os valores ficam agrupados. |
| 5 | A conclusão é escrita antes de analisar os dados | Errada | Ela vem da análise. |
| 6 | Questionário é um instrumento de coleta | Certa | Registra as respostas. |
| 7 | Uma boa pergunta já sugere a resposta | Errada | Isso influencia quem responde. |
| 8 | As opções de resposta devem cobrir os casos possíveis | Certa | Ninguém fica sem onde se encaixar. |
| 9 | Formulários em branco contam como respostas válidas | Errada | Não trazem informação. |
| 10 | Conferir os dados antes de analisar evita erros | Certa | Respostas erradas ou repetidas saem. |
| 11 | Depois da conclusão, não é preciso divulgar | Errada | O resultado deve chegar a quem interessa. |

### 9E2.2: O argumento está certo?

| # | Item | Certa | Porquê |
| :-: | :--- | :--- | :--- |
| 1 | Vendas 120, 150 e 180 livros: as vendas cresceram | Certa | Cada mês vendeu mais que o anterior. |
| 2 | Vendas de 180 para 90: caíram pela metade | Certa | 180 ÷ 2 = 90. |
| 3 | Faltas de 10 para 15: dobraram | Errada | O dobro de 10 é 20. |
| 4 | 40 de 50 alunos aprovaram: 80% | Certa | 40 ÷ 50 = 0,8. |
| 5 | Setor de 90° num gráfico de setores vale 25% | Certa | 90 ÷ 360 = 1/4. |
| 6 | Setor de 180° vale 18% | Errada | É meia volta: 50%. |
| 7 | Eixo que não começa no zero pode exagerar diferenças | Certa | As barras parecem muito mais diferentes. |
| 8 | Se duas coisas cresceram juntas, uma causou a outra | Errada | Podem ter outra causa em comum. |
| 9 | Gráfico sem título e sem unidades está completo | Errada | O leitor não sabe o que está vendo. |
| 10 | Turma A: 10 de 20; turma B: 12 de 40. B teve maior percentual | Errada | A teve 50% e B, 30%. |
| 11 | A fonte dos dados ajuda a julgar a confiança | Certa | Mostra de onde vieram. |

## Classifique

### 9G2.8: A que distância está de (0, 0)?

Dica: Some os quadrados das coordenadas e tire a raiz.

- **5:** (3, 4) · (−3, 4) · (0, 5) · (5, 0) · (4, −3) · (−4, −3)
- **10:** (6, 8) · (−8, 6) · (10, 0) · (0, −10) · (8, −6) · (−6, −8)
- **13:** (5, 12) · (−12, 5) · (13, 0) · (0, 13) · (12, −5) · (−5, −12)

### 9G1.1: Qual é a transformação?

Dica: Espelha, desliza ou gira?

- **Reflexão:** Imagem no espelho · Montanha refletida no lago · Asas da borboleta · Carimbo e sua marca · (x, y) → (x, −y) · (x, y) → (−x, y)
- **Translação:** Gaveta abrindo · Elevador subindo · Porta de correr · Caixa empurrada reto · (x, y) → (x + 3, y) · (x, y) → (x, y − 2)
- **Rotação:** Ponteiro do relógio · Hélice do ventilador · Volante do carro · Pás do catavento · Porta com dobradiça · (x, y) → (−y, x)

### 9A1.8: Cresce ou decresce?

Dica: Olhe o número que multiplica x.

- **Crescente:** y = 2x + 1 · y = x − 5 · y = 0,5x · y = 4x − 7
- **Decrescente:** y = −3x + 4 · y = 5 − x · y = −x/2 · y = 10 − 2x

### 9A1.7: Quantas raízes reais?

Dica: Veja o sinal de Δ = b² − 4ac.

- **Duas:** x² − 9 = 0 · x² − 5x + 6 = 0 · x² + 2x − 3 = 0 · x² − 4x = 0 · 2x² − 8 = 0 · x² + x − 6 = 0
- **Uma só:** x² − 2x + 1 = 0 · x² + 4x + 4 = 0 · x² − 6x + 9 = 0 · x² = 0 · x² + 10x + 25 = 0 · 4x² − 4x + 1 = 0
- **Nenhuma:** x² + 1 = 0 · x² + 4 = 0 · x² + x + 1 = 0 · x² − 2x + 5 = 0 · 2x² + 3 = 0 · x² + 3x + 4 = 0

### 9E1.1: Que tipo de variável é?

Dica: É uma qualidade, uma contagem ou uma medida?

- **Qualidade:** Cor dos olhos · Esporte favorito · Cidade onde mora · Tipo sanguíneo · Meio de transporte · Sabor preferido
- **Contagem:** Número de irmãos · Gols no jogo · Livros lidos no ano · Alunos na turma · Faltas no mês · Carros na garagem
- **Medida:** Altura · Massa do corpo · Tempo até a escola · Temperatura do dia · Água gasta no banho · Distância até a escola

## Qual é?

### 9G2.8 · medio: Que ponto é?

1. Está no meio de um segmento
2. As pontas são (2, 2) e (8, 6)
3. Faça a média de cada coordenada

**Certa:** (5, 4). Outras: (10, 8) · (6, 4) · (3, 2).
Porquê: (2 + 8) ÷ 2 = 5 e (2 + 6) ÷ 2 = 4.

### 9G2.8 · quadrante3: Onde está o ponto?

1. Seu x é negativo
2. Seu y é negativo
3. É o ponto (−2, −7)

**Certa:** 3º quadrante. Outras: 1º quadrante · 2º quadrante · 4º quadrante.
Porquê: Com x e y negativos, o ponto fica no 3º quadrante.

### 9G1.1 · espelho: Qual é a transformação?

1. Mantém o tamanho
2. Inverte direita e esquerda
3. Funciona como um espelho

**Certa:** Reflexão. Outras: Translação · Rotação · Ampliação.
Porquê: A reflexão espelha a figura em relação a um eixo.

### 9G1.1 · deslizar: Qual é a transformação?

1. Mantém o tamanho
2. Não gira nada
3. A figura só desliza

**Certa:** Translação. Outras: Rotação · Reflexão · Redução.
Porquê: Na translação todos os pontos andam o mesmo tanto.

### 9G2.1 · leste: Para onde estou olhando?

1. Comecei olhando para o Norte
2. Virei só uma vez
3. Girei 90° para a direita

**Certa:** Leste. Outras: Oeste · Sul · Norte.
Porquê: Do Norte, um quarto de volta à direita leva ao Leste.

### 9G2.1 · escala: Quanto mede de verdade?

1. Está numa planta
2. A escala é 1 : 200
3. No desenho tem 3 cm

**Certa:** 6 m. Outras: 600 m · 60 m · 3 m.
Porquê: 3 × 200 = 600 cm, ou seja, 6 m.

### 9A1.5 · par: Qual par é solução?

1. A equação é x + y = 9
2. O x vale 4
3. Some os dois números do par

**Certa:** (4, 5). Outras: (4, 4) · (9, 4) · (5, 5).
Porquê: 4 + 5 = 9.

### 9A1.5 · cortey: Onde a reta corta o eixo y?

1. A equação é y = 3x + 2
2. No eixo y o x vale zero
3. Calcule 3 × 0 + 2

**Certa:** (0, 2). Outras: (2, 0) · (0, 3) · (0, 5).
Porquê: Com x = 0, y = 2.

### 9A1.8 · afim-2x1: Que função sou eu?

1. Sou uma função afim.
2. Meu gráfico é uma reta que passa pelo ponto (0, 1).
3. Quando x = 3, eu valho 7.

**Certa:** f(x) = 2x + 1. Outras: f(x) = x + 2 · f(x) = 3x + 1 · f(x) = 2x − 1.
Porquê: O termo independente é 1 (a reta corta o eixo y em 1) e f(3) = 2 · 3 + 1 = 7. Com 3x + 1, f(3) daria 10.

### 9A1.8 · constante: Que função sou eu?

1. Sou uma função afim.
2. Meu gráfico é uma reta horizontal.
3. Dou sempre o mesmo valor, qualquer que seja x.

**Certa:** Função constante. Outras: Função crescente · Função decrescente · Função quadrática.
Porquê: Reta horizontal significa coeficiente angular zero: f(x) = b para todo x.

### 9A2.5 · corrida: Quanto custa a corrida?

1. Há uma taxa de R$ 6
2. Cada km custa R$ 2
3. A corrida teve 5 km

**Certa:** R$ 16. Outras: R$ 40 · R$ 13 · R$ 32.
Porquê: 6 + 2 × 5 = 16.

### 9A2.5 · lei: Qual é a expressão?

1. Há uma matrícula de R$ 50
2. A mensalidade é de R$ 80
3. m é o número de meses

**Certa:** 50 + 80m. Outras: 80 + 50m · 130m · 50m + 80m.
Porquê: A matrícula é paga uma vez; a mensalidade, m vezes.

### 9A1.6 · consecutivos: Qual é a equação?

1. Fala de dois números seguidos
2. O menor é x
3. O produto deles é 42

**Certa:** x(x + 1) = 42. Outras: x + (x + 1) = 42 · x² + 1 = 42 · 2x + 1 = 42.
Porquê: O produto de x por x + 1 é 42.

### 9A1.6 · grau2: Qual é do 2º grau?

1. Tem uma incógnita
2. O maior expoente é 2
3. Não tem x³

**Certa:** x² − 4x = 0. Outras: 4x − 8 = 0 · x³ − x = 0 · 2x + y = 1.
Porquê: Só ela tem x² como maior potência.

### 9A1.7 · delta: Quanto vale Δ?

1. A equação é x² − 5x + 6 = 0
2. Use Δ = b² − 4ac
3. b = −5, a = 1 e c = 6

**Certa:** 1. Outras: 49 · −1 · 11.
Porquê: 25 − 24 = 1.

### 9A1.7 · raizes: Quais são as raízes?

1. A equação é do 2º grau
2. É x² − 16 = 0
3. Há duas, opostas

**Certa:** −4 e 4. Outras: 0 e 16 · Só 4 · −8 e 8.
Porquê: (±4)² = 16.

### 9A2.4 · terreno: Quanto mede o lado?

1. O terreno é quadrado
2. A área é 144 m²
3. Procure a raiz quadrada

**Certa:** 12 m. Outras: 72 m · 36 m · 14 m.
Porquê: 12² = 144.

### 9A2.4 · jardim: Qual é a largura?

1. O jardim é retangular
2. O comprimento é o dobro da largura
3. A área é 18 m²

**Certa:** 3 m. Outras: 6 m · 9 m · 4,5 m.
Porquê: 3 × 6 = 18.

### 9G2.2 · terceiro-lado: Qual lado serve?

1. Quero um triângulo
2. Dois lados medem 3 e 7
3. O terceiro tem de ficar entre 4 e 10

**Certa:** 6. Outras: 4 · 10 · 12.
Porquê: Só 6 é maior que 7 − 3 e menor que 7 + 3.

### 9G2.2 · quadrado-regua: Que figura foi construída?

1. Tem quatro lados
2. Todos medem 5 cm
3. Todos os ângulos são retos

**Certa:** Quadrado. Outras: Losango qualquer · Retângulo de 5 por 10 · Trapézio.
Porquê: Lados iguais e ângulos retos formam o quadrado.

### 9E1.1 · discreta: Que tipo de variável é?

1. A resposta é um número
2. Vem de contagem
3. É o número de filhos

**Certa:** Quantitativa discreta. Outras: Quantitativa contínua · Qualitativa nominal · Qualitativa ordinal.
Porquê: Contagem dá valores inteiros.

### 9E1.1 · amostra: Que nome se dá?

1. É um grupo de pessoas
2. Faz parte de um grupo maior
3. É quem responde à pesquisa no lugar de todos

**Certa:** Amostra. Outras: População · Censo · Variável.
Porquê: A amostra representa a população.

### 9E1.3 · censo: Que pesquisa é?

1. Ninguém fica de fora
2. Custa mais caro
3. No Brasil, o IBGE faz uma dessas

**Certa:** Censo. Outras: Pesquisa amostral · Enquete · Sorteio.
Porquê: O censo ouve toda a população.

### 9E1.3 · lampadas: Como pesquisar?

1. Uma fábrica quer saber quanto duram suas lâmpadas
2. O teste queima a lâmpada
3. São milhares de lâmpadas

**Certa:** Testar uma amostra. Outras: Fazer um censo · Perguntar aos clientes · Testar só a primeira.
Porquê: Um censo gastaria todas as lâmpadas.

### 9E2.3 · primeiro: Qual é o passo?

1. Faz parte de uma pesquisa
2. Vem antes de todos os outros
3. Responde: o que quero descobrir?

**Certa:** Definir o objetivo. Outras: Coletar os dados · Fazer o gráfico · Escrever a conclusão.
Porquê: O objetivo orienta todo o resto.

### 9E2.3 · questionario: O que é?

1. É usado na coleta
2. Tem perguntas
3. Quem é pesquisado responde nele

**Certa:** Questionário. Outras: Gráfico · Relatório · Amostra.
Porquê: O questionário registra as respostas.

### 9E2.2 · metade: Quanto é o setor?

1. Está num gráfico de setores
2. O ângulo é de 180°
3. Ocupa metade do círculo

**Certa:** 50%. Outras: 18% · 25% · 180%.
Porquê: 180 ÷ 360 = 0,5.

### 9E2.2 · maior-queda: Em que mês houve a maior queda?

1. Janeiro 120 e fevereiro 150
2. Março 180
3. Abril 90

**Certa:** Abril. Outras: Fevereiro · Março · Janeiro.
Porquê: De 180 para 90 é a única queda.
