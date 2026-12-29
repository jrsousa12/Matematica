# Textos dos 12 laboratórios: ficha para revisar com o Gemini

## Mensagem para o Gemini (copiar e colar)

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo `materiais/lotes/textos-laboratorios.md`. Ele tem os textos dos 12 laboratórios interativos do meu app. Confira: (1) o texto é claro e curto para um aluno do 9º ano; (2) a Matemática está correta; (3) a explicação do acerto e do erro ensina, sem entregar a resposta no erro; (4) o português está correto.
> Na ficha, […] é um número ou trecho que o app preenche na hora, e [um | outro] são as palavras que o app escolhe conforme o caso. Não mude esses colchetes. Não use emojis. Não reescreva o que está bom.
> Devolva só uma tabela do que mudar, com as colunas: laboratório, onde, texto atual, texto proposto e motivo.

A coluna **Onde** serve para o Claude Code achar o texto. Ficha gerada por `ferramentas/ficha-labs.mjs`; alguns pedaços soltos são partes de uma mesma frase montada na tela.

## Pizza das frações

Subtítulo na lista: Frações e equivalência.

| Onde | Texto |
| :--- | :--- |
| lab-pizza.js:22 | cerca de |
| lab-pizza.js:31 | […] = […]. Multiplicou em cima e embaixo por 2, e a quantidade de pizza não mudou. |
| lab-pizza.js:35 | […] e […] são equivalentes: a mesma quantidade de pizza. |
| lab-pizza.js:36 | […] é [maior \| menor] que […]: a pizza [da esquerda \| da direita] tem mais. |
| lab-pizza.js:41 | Mais fatias no total, cada uma ficou menor: agora vale 1/[…] da pizza. |
| lab-pizza.js:42 | Menos fatias no total, cada uma ficou maior: agora vale 1/[…] da pizza. |
| lab-pizza.js:43 | Sem nenhuma fatia, a fração vale 0. |
| lab-pizza.js:44 | […] é a pizza inteira: vale 1, ou 100%. |
| lab-pizza.js:46 | […] é a mesma quantidade que […]/[…]. |
| lab-pizza.js:46 | Cada fatia vale 1/[…]. Com […], você tem […]. |
| lab-pizza.js:64 | Deixe a pizza em 75%. |
| lab-pizza.js:66 | […] é 75%: três quartos da pizza. |
| lab-pizza.js:67 | Sua pizza está em […]. [Com esse total de fatias não dá 75%. Tente outro total. \| Falta pôr fatias. \| Tem fatias demais.] |
| lab-pizza.js:68 | Monte uma fração igual a 2/3, com 12 fatias no total. |
| lab-pizza.js:70 | 2/3 = 8/12: multiplicou em cima e embaixo por 4. A quantidade de pizza é a mesma. |
| lab-pizza.js:71 | O total está em […]. Deixe em 12 fatias. |
| lab-pizza.js:71 | […] é [menos \| mais] que 2/3. Por quanto o 3 foi multiplicado para virar 12? Faça o mesmo com o 2. |
| lab-pizza.js:72 | Monte uma fração maior que 1/2 e menor que 3/4. |
| lab-pizza.js:74 | […] fica entre 50% e 75%. Há outras respostas certas. |
| lab-pizza.js:75 | […] é […]. Precisa ficar entre 50% e 75%, sem ser igual a nenhum dos dois. |
| pizza.js:7 | Arraste o dedo em volta da pizza, ou use os botões. |
| pizza.js:34 | fatias com pizza |
| pizza.js:34 | Tirar uma fatia |
| pizza.js:34 | Pôr uma fatia |
| pizza.js:34 | total de fatias |
| pizza.js:34 | Diminuir o total |
| pizza.js:34 | Aumentar o total |
| pizza.js:43 | Cortar cada fatia ao meio |
| pizza.js:52 | Pizza com […] de […] fatias |

## Loja da porcentagem

Subtítulo na lista: Descontos, acréscimos e juros.

| Onde | Texto |
| :--- | :--- |
| lab-porcentagem.js:6 | Desconto |
| lab-porcentagem.js:6 | Acréscimo |
| lab-porcentagem.js:6 | Juros |
| lab-porcentagem.js:34 | […]% de […] são […] por mês. Em […]: […] de juros. |
| lab-porcentagem.js:35 | Com 0%, o preço não muda. |
| lab-porcentagem.js:37 | Desconto de 100%: sai de graça. |
| lab-porcentagem.js:38 | […]% de […] são […]. [Tirar \| Somar] […]% é pagar […]% do preço: […] × […] = […]. |
| lab-porcentagem.js:43 | Uma camiseta de R$ 80 vai sair por R$ 60. Ajuste o desconto. |
| lab-porcentagem.js:46 | O desconto é de R$ 20, e 20 é um quarto de 80: 25%. |
| lab-porcentagem.js:47 | Com […]% de desconto, a camiseta sai por […]. Quanto R$ 20 representa de R$ 80? |
| lab-porcentagem.js:48 | Um tênis de R$ 200 passou a custar R$ 230. Ajuste o acréscimo. |
| lab-porcentagem.js:51 | Subiu R$ 30. 10% de 200 são 20 e 5% são 10: ao todo, 15%. |
| lab-porcentagem.js:52 | Com […]%, o tênis vai a […]. [R$ 30 é o aumento em reais, não em porcentagem. \| Comece por 10% de 200.] |
| lab-porcentagem.js:53 | Um empréstimo de R$ 500 cobra juros simples de 2% ao mês. Em quantos meses os juros chegam a R$ 60? |
| lab-porcentagem.js:56 | 2% de 500 são R$ 10 por mês. 60 ÷ 10 = 6 meses. |
| lab-porcentagem.js:57 | Em […], os juros somam […]. Descubra quanto se paga de juros por mês. |
| porcentagem.js:9 | Arraste na faixa do preço, ou use os botões. |
| porcentagem.js:14 | Você paga |
| porcentagem.js:14 | Total a pagar |
| porcentagem.js:23 | Preço: […] |
| porcentagem.js:35 | Preço, em reais |
| porcentagem.js:35 | Taxa |
| porcentagem.js:35 | Meses |
| porcentagem.js:44 | Faixa do preço: […] de […]%[ao mês, […] meses] |

## Mercadinho

Subtítulo na lista: Orçamento e as quatro operações.

| Onde | Texto |
| :--- | :--- |
| lab-mercadinho.js:7 | Caderno |
| lab-mercadinho.js:7 | Lápis |
| lab-mercadinho.js:8 | Régua |
| lab-mercadinho.js:8 | Compasso |
| lab-mercadinho.js:20 | Carrinho vazio |
| lab-mercadinho.js:25 | Passou R$ […] do orçamento. |
| lab-mercadinho.js:25 | Gastou tudo, sem sobrar nada. |
| lab-mercadinho.js:25 | […] − […] = […]. Sobram R$ […]. |
| lab-mercadinho.js:28 | O carrinho está vazio: escolha um produto. |
| lab-mercadinho.js:35 | Você tem R$ 60. Compre 2 cadernos e gaste todo o resto em lápis. |
| lab-mercadinho.js:37 | 2 × 18 = 36. Sobram 60 − 36 = 24, e 24 ÷ 4 = 6 lápis. |
| lab-mercadinho.js:38 | Leve só cadernos e lápis. |
| lab-mercadinho.js:38 | Você pôs […]. O pedido é de 2. |
| lab-mercadinho.js:39 | Com […], a conta dá […]. […] |
| lab-mercadinho.js:40 | Gaste exatamente R$ 50, levando pelo menos 3 produtos diferentes. |
| lab-mercadinho.js:43 | Deu R$ 50, mas com […]. Precisa de pelo menos 3 diferentes. |
| lab-mercadinho.js:44 | Um kit tem 1 lápis e 1 régua. Com R$ 70, monte o maior número de kits. |
| lab-mercadinho.js:46 | Cada kit custa 4 + 8 = 12. 70 ÷ 12 dá 5 kits e sobram R$ 10. |
| lab-mercadinho.js:47 | O kit só tem lápis e régua. |
| lab-mercadinho.js:47 | Há […] e […]: os kits não fecham. |
| lab-mercadinho.js:48 | Com […], sobram R$ […]. Ainda dá para montar mais. |
| mercadinho.js:9 | Escolha o orçamento e ponha produtos no carrinho. |
| mercadinho.js:27 | Orçamento: R$ […] |
| mercadinho.js:42 | Orçamento de R$ […] e […] produtos no carrinho |
| mercadinho.js:43 | Gasto |

## Lab de medidas

Subtítulo na lista: Conversões e notação científica.

| Onde | Texto |
| :--- | :--- |
| lab-medidas.js:8 | Comprimento |
| lab-medidas.js:9 | Massa |
| lab-medidas.js:10 | Capacidade |
| lab-medidas.js:11 | Área |
| lab-medidas.js:12 | Tempo |
| lab-medidas.js:49 | mesma unidade |
| lab-medidas.js:55 | Digite um número, como 2,4 ou 150. |
| lab-medidas.js:56 | As duas unidades são iguais: o número não muda. |
| lab-medidas.js:58 | […] é menor que […]: cabem mais, então multiplica por […]. |
| lab-medidas.js:58 | […] é maior que […]: cabem menos, então divide por […]. |
| lab-medidas.js:68 | Digite a resposta com um número, como 2,4 ou 150. |
| lab-medidas.js:70 | Você repetiu o número do enunciado. Mudando a unidade, o número também muda. |
| lab-medidas.js:73 | Em […], o número tem de ficar [menor \| maior]: a unidade é [maior \| menor]. |
| lab-medidas.js:74 | A ideia está certa, mas confira quantas casas a vírgula anda. |
| lab-medidas.js:79 | Uma caminhada tem 3,5 km. Quantos metros são? |
| lab-medidas.js:80 | 1 km tem 1.000 m: 3,5 × 1.000 = 3.500 m. |
| lab-medidas.js:80 | 350 é 3,5 × 100. Quantos metros há em 1 km? |
| lab-medidas.js:81 | Uma garrafa tem 750 mL. Quantos litros são? |
| lab-medidas.js:82 | 1 L tem 1.000 mL: 750 ÷ 1.000 = 0,75 L. |
| lab-medidas.js:82 | 7,5 é 750 ÷ 100. Quantos mililitros há em 1 litro? |
| lab-medidas.js:83 | Um tapete tem 2 m². Quantos cm² são? |
| lab-medidas.js:84 | Um quadrado de 1 m tem 100 cm por 100 cm, ou 10.000 cm². Então 2 × 10.000 = 20.000 cm². |
| lab-medidas.js:84 | 1 m tem 100 cm, mas 1 m² é um quadrado de 100 cm por 100 cm. Quantos cm² cabem nele? |
| medidas.js:9 | Digite um número e toque num degrau da escada. |
| medidas.js:36 | O que medir |
| medidas.js:46 | Escada das unidades: de […] para […] |
| medidas.js:51 | Conta: […] |
| medidas.js:51 | Notação científica: […] […] |

## Plano cartesiano

Subtítulo na lista: Ponto médio e distância.

| Onde | Texto |
| :--- | :--- |
| lab-cartesiano.js:20 | A e B estão no mesmo lugar: a distância é 0. |
| lab-cartesiano.js:21 | Os pontos estão na mesma [linha horizontal \| linha vertical]: é só contar, […]. |
| lab-cartesiano.js:22 | De A até B: […] na horizontal e […] na vertical. Pitágoras: […]² + […]² = […], e a distância é […]. |
| lab-cartesiano.js:26 | Leve B até o simétrico de A em relação ao eixo y (o eixo em pé). |
| lab-cartesiano.js:28 | No espelho do eixo y, só o sinal do x muda: de (−3, 2) para (3, 2). |
| lab-cartesiano.js:29 | Esse é o simétrico em relação ao eixo x. O espelho agora é o eixo y. |
| lab-cartesiano.js:29 | B está em […]. Imagine um espelho no eixo y: A e B ficam na mesma altura e à mesma distância dele. |
| lab-cartesiano.js:30 | Leve B até um lugar em que o ponto médio de A e B seja (0, 3). |
| lab-cartesiano.js:32 | (−4 + 4) ÷ 2 = 0 e (1 + 5) ÷ 2 = 3. O ponto médio é a média das coordenadas. |
| lab-cartesiano.js:33 | Agora o ponto médio é […]. O caminho de A até o meio é igual ao do meio até B. |
| lab-cartesiano.js:34 | Deixe B a 5 unidades de A, sem ficar na mesma linha nem na mesma coluna. |
| lab-cartesiano.js:36 | […] são os catetos: […] = 25, e √25 = 5. Há outros lugares certos. |
| lab-cartesiano.js:37 | A distância agora é […]. Procure dois catetos com quadrados que somem 25. |
| lab-cartesiano.js:37 | B está na mesma linha ou coluna de A. Ande nos dois sentidos. |
| cartesiano.js:10 | Arraste os pontos A e B. |
| cartesiano.js:30 | Plano cartesiano com A em […] e B em […] |
| cartesiano.js:31 | Ponto médio |
| cartesiano.js:31 | Distância |

## Equação passo a passo

Subtítulo na lista: 1º e 2º grau.

| Onde | Texto |
| :--- | :--- |
| lab-equacao.js:40 | Dividiu os dois lados por […] |
| lab-equacao.js:40 | Somou […] aos dois lados |
| lab-equacao.js:40 | Tirou […] dos dois lados |
| lab-equacao.js:48 | Ainda há x dos dois lados. Tire o x de um deles. |
| lab-equacao.js:50 | O […] […] ainda está junto do x. Faça a operação contrária nos dois lados. |
| lab-equacao.js:51 | O x está negativo. Leve o x para o outro lado, somando. |
| lab-equacao.js:51 | O x está multiplicado por […]. Qual operação desfaz a multiplicação? |
| lab-equacao.js:59 | Resolva: […]. Deixe o x sozinho. |
| lab-equacao.js:60 | x = […]. […] Prova: […][…]. |
| lab-equacao.js:65 | Primeiro saiu o 5, depois o 3. |
| lab-equacao.js:66 | O x ficou de um lado só. |
| lab-equacao.js:67 | Para tirar o −7, somou 7. |
| equacao.js:10 | Escolha um número e uma operação. Ela vale para os dois lados. |
| equacao.js:59 | Operação nos dois lados |
| equacao.js:59 | Desfazer |
| equacao.js:63 | Outra equação |
| equacao.js:69 | Balança em equilíbrio: […] |
| equacao.js:71 | […] dos dois lados |
| equacao.js:87 | Voltou para […]. |
| equacao.js:93 | Nova equação: […]. |
| lab-segundo-grau.js:13 | Δ = 0: as duas raízes são iguais, x = […]. A curva só encosta no eixo. |
| lab-segundo-grau.js:14 | Com a = 1, a soma é […], o contrário do b, e o produto é […], igual ao c. Δ = […], positivo: duas raízes. |
| segundo-grau.js:10 | Arraste as raízes no eixo x e veja a equação mudar. |
| segundo-grau.js:19 | Parábola que corta o eixo x em […] e […] |

## Espaço amostral

Subtítulo na lista: Resultados possíveis e probabilidade.

| Onde | Texto |
| :--- | :--- |
| lab-espaco.js:10 | 2 moedas |
| lab-espaco.js:11 | 1 dado |
| lab-espaco.js:12 | Moeda e dado |
| lab-espaco.js:13 | 2 dados |
| lab-espaco.js:30 | Nenhum marcado: evento impossível, probabilidade 0. |
| lab-espaco.js:31 | Todos os […] marcados: evento certo, probabilidade 1, ou 100%. |
| lab-espaco.js:32 | […] em […] possíveis: […]. |
| lab-espaco.js:42 | Toque nos resultados que servem. |
| lab-espaco.js:44 | O resultado "[…]" não serve. Leia o pedido de novo. |
| lab-espaco.js:45 | Todos os marcados servem, mas ainda falta resultado. Procure de um jeito organizado, sem pular nenhum. |
| lab-espaco.js:51 | Lançando 2 moedas, marque todos os resultados com pelo menos uma cara. |
| lab-espaco.js:52 | "Pelo menos uma" inclui duas caras. Cara e coroa é diferente de coroa e cara. |
| lab-espaco.js:53 | Lançando uma moeda e um dado, marque: cara e número par. |
| lab-espaco.js:54 | São cara com 2, com 4 e com 6. |
| lab-espaco.js:55 | Lançando 2 dados, marque todos os resultados com soma 8. |
| espaco.js:9 | Escolha o experimento e toque nos resultados. |
| espaco.js:28 | C: cara. K: coroa. |
| espaco.js:32 | […] de […] marcados |
| espaco.js:44 | São […] resultados possíveis, todos com a mesma chance. |

## Simulador de sorte

Subtítulo na lista: Cara ou coroa na prática.

| Onde | Texto |
| :--- | :--- |
| lab-sorte.js:7 | Moeda |
| lab-sorte.js:8 | Dado |
| lab-sorte.js:36 | A probabilidade de sair […] é […]. Lance e veja o que acontece. |
| lab-sorte.js:38 | Com poucos lançamentos, a linha pula muito. |
| lab-sorte.js:38 | Com muitos, a linha chega perto da tracejada. |
| lab-sorte.js:38 | Lance mais: a linha tende a se aproximar da tracejada. |
| lab-sorte.js:39 | Saiu […] em […] de […]: […]. […] |
| lab-sorte.js:44 | Foram […] lançamentos. Faça pelo menos […]. |
| lab-sorte.js:45 | A frequência está em […]. Lance mais e veja a linha se aproximar da tracejada. |
| lab-sorte.js:48 | Lance a moeda 100 vezes ou mais, até a cara ficar entre 45% e 55%. |
| lab-sorte.js:50 | Saiu cara em […] dos […] lançamentos, perto dos 50% esperados. |
| lab-sorte.js:51 | Um dado será lançado 60 vezes. Quantas vezes você espera que saia o 6? Dê o seu palpite. |
| lab-sorte.js:53 | O 6 é 1 das 6 faces: 60 ÷ 6 = 10. Na prática pode sair um pouco mais ou um pouco menos. |
| lab-sorte.js:54 | […] em 60 [é pouco \| é muito]. O 6 é uma das 6 faces, e todas têm a mesma chance. |
| lab-sorte.js:55 | Lance o dado 300 vezes ou mais, até o 6 ficar entre 13,7% e 19,7%. |
| lab-sorte.js:57 | O 6 saiu em […] dos […] lançamentos. A probabilidade é 1/6, cerca de 16,7%. |
| sorte.js:9 | Lance uma vez, depois muitas, e acompanhe a linha. |
| sorte.js:29 | Seu palpite |
| sorte.js:30 | Lançar |
| sorte.js:32 | Lançar […] |
| sorte.js:33 | Zerar |
| sorte.js:41 | Frequência de sair […]: […]% em […] lançamentos |
| sorte.js:42 | Linha tracejada: a probabilidade de sair […], […]. |
| sorte.js:43 | Saiu […] |
| sorte.js:43 | Frequência |

## Gráfico de função

Subtítulo na lista: Reta e parábola.

| Onde | Texto |
| :--- | :--- |
| lab-funcao.js:6 | Reta |
| lab-funcao.js:6 | Parábola |
| lab-funcao.js:42 | em todos os pontos |
| lab-funcao.js:42 | não há |
| lab-funcao.js:45 | Sem x², o gráfico é uma reta. |
| lab-funcao.js:45 | Com x², o gráfico é uma parábola. |
| lab-funcao.js:47 | a = 0: a reta fica deitada, f(x) é sempre o mesmo valor. |
| lab-funcao.js:47 | a = […]: a cada 1 para a direita, a reta [sobe \| desce] […]. |
| lab-funcao.js:48 | a = […]: abre para [cima \| baixo]. Quanto mais longe do 0 o a, mais fechada fica. |
| lab-funcao.js:50 | Corta o eixo y em […]: é o valor de f(0).[…] |
| lab-funcao.js:51 | b = […]: o vértice foi para x = […]. Δ = […]: [nenhuma raiz real \| uma raiz \| duas raízes]. |
| lab-funcao.js:55 | Monte a reta que corta o eixo y em 3 e desce 2 a cada passo para a direita. |
| lab-funcao.js:57 | f(x) = −2x + 3. O b é onde corta o eixo y, e o a diz quanto sobe ou desce. |
| lab-funcao.js:58 | A sua reta corta o eixo y em […]. |
| lab-funcao.js:58 | A sua reta [sobe […] a cada passo \| desce […] a cada passo \| fica deitada]. |
| lab-funcao.js:59 | Monte a reta que passa pelos pontos (0, −1) e (2, 5). |
| lab-funcao.js:61 | De x = 0 a x = 2, o y subiu 6: são 3 por passo. f(x) = 3x − 1. |
| lab-funcao.js:62 | Em x = 0, a sua reta está em […], e devia estar em −1. |
| lab-funcao.js:62 | Passa em (0, −1), mas em x = 2 está em […], e devia estar em 5. |
| lab-funcao.js:63 | Monte uma parábola que corta o eixo x em 1 e em 3. |
| lab-funcao.js:66 | Raízes agora: […]. Com a = 1, a soma das raízes é o contrário do b, e o produto é o c. |
| funcao.js:10 | Mude os números e veja o gráfico, ou arraste o gráfico. |
| funcao.js:32 | Gráfico de […] |
| funcao.js:36 | […]Corta o eixo x |
| funcao.js:36 | […]Corta o eixo y |
| funcao.js:36 | […]Vértice |

## Quem é este?

Subtítulo na lista: Gráfico em pedaço ampliado.

| Onde | Texto |
| :--- | :--- |
| lab-quem-e.js:4 | Reta que sobe |
| lab-quem-e.js:4 | Reta que desce |
| lab-quem-e.js:4 | Parábola para cima |
| lab-quem-e.js:4 | Parábola para baixo |
| lab-quem-e.js:15 | Numa reta que sobe, y cresce sempre o mesmo tanto: a é positivo. |
| lab-quem-e.js:16 | Numa reta que desce, y diminui sempre o mesmo tanto: a é negativo. |
| lab-quem-e.js:17 | A inclinação muda, então é parábola. Abre para cima: o a de x² é positivo. |
| lab-quem-e.js:18 | A inclinação muda, então é parábola. Abre para baixo: o a de x² é negativo. |
| lab-quem-e.js:23 | Olhe a inclinação: ela é igual no pedaço todo. |
| lab-quem-e.js:23 | Compare o começo e o fim do pedaço: a inclinação muda. |
| lab-quem-e.js:24 | É reta, mas veja da esquerda para a direita: ela sobe ou desce? |
| lab-quem-e.js:24 | É parábola, mas imagine o resto da curva: ela abre para que lado? |
| lab-quem-e.js:29 | Ainda não. […] |
| lab-quem-e.js:31 | De perto, até uma parábola parece quase reta. |
| lab-quem-e.js:31 | De longe, dá para ver o gráfico com os eixos. |
| lab-quem-e.js:31 | Mais longe, aparece mais da curva. |
| lab-quem-e.js:33 | Toque em uma das opções. |
| lab-quem-e.js:41 | x² + 4 abre para cima e corta o eixo y no 4. Este gráfico abre para que lado? |
| lab-quem-e.js:42 | x² − 4 abre para cima e corta o eixo y no −4. Veja onde este gráfico corta o eixo y. |
| lab-quem-e.js:43 | −x + 4 não tem x²: o gráfico seria uma reta. |
| lab-quem-e.js:46 | Este é um pedaço de um gráfico. Qual gráfico é? |
| lab-quem-e.js:47 | E este pedaço: de qual gráfico ele saiu? |
| lab-quem-e.js:48 | Qual é a lei deste gráfico? |
| lab-quem-e.js:51 | Abre para baixo, então o a é negativo, e corta o eixo y no 4: f(x) = −x² + 4. |
| queme.js:9 | Que gráfico é este? Escolha e depois afaste para conferir. |
| queme.js:22 | Pedaço ampliado de um gráfico |
| queme.js:23 | Aproximar |
| queme.js:23 | Afastar |
| queme.js:25 | Outro pedaço |

## Pitágoras em ordem

Subtítulo na lista: Quadrados dos lados e demonstração.

| Onde | Texto |
| :--- | :--- |
| lab-pitagoras.js:29 | A primeira etapa ainda não é essa. O que vem antes de qualquer conta? |
| lab-pitagoras.js:29 | [A 1ª etapa está \| As […] primeiras etapas estão] no lugar. Confira a […]ª. |
| lab-pitagoras.js:33 | Os catetos medem 6 cm e 8 cm. Ponha em ordem o cálculo da hipotenusa. |
| lab-pitagoras.js:34 | Primeiro a relação, depois os quadrados, a soma e, por último, a raiz: a = 10 cm. |
| lab-pitagoras.js:35 | a = √100 = 10 cm |
| lab-pitagoras.js:36 | A hipotenusa mede 13 cm e um cateto mede 5 cm. Ponha em ordem o cálculo do outro cateto. |
| lab-pitagoras.js:37 | O 13 é a hipotenusa: fica sozinho de um lado. Por isso o 25 sai subtraindo, e c = 12 cm. |
| lab-pitagoras.js:38 | c = √144 = 12 cm |
| lab-pitagoras.js:39 | Por que a² = b² + c²? Ponha a demonstração em ordem. |
| lab-pitagoras.js:40 | Tirando os mesmos 4 triângulos do mesmo quadrado, o que sobra é igual: a² = b² + c². |
| lab-pitagoras.js:41 | Desenhe um quadrado de lado b + c. |
| lab-pitagoras.js:41 | Ponha 4 triângulos iguais nos cantos: no meio sobra um quadrado de área a². |
| lab-pitagoras.js:42 | No mesmo quadrado, junte os 4 triângulos em 2 retângulos: agora sobram b² e c². |
| lab-pitagoras.js:42 | O que sobrou é igual nos dois: a² = b² + c². |
| sequencia.js:10 | Arraste a ponta do triângulo, ou use os botões. |
| sequencia.js:11 | O quadrado grande e os 4 triângulos são os mesmos nos dois desenhos. O que sobra é igual: a² = b² + c². |
| sequencia.js:44 | 8 cm |
| sequencia.js:44 | 6 cm |
| sequencia.js:44 | 5 cm |
| sequencia.js:44 | 13 cm |
| sequencia.js:51 | Triângulo retângulo com catetos de 6 cm e 8 cm |
| sequencia.js:51 | Triângulo retângulo com hipotenusa de 13 cm e um cateto de 5 cm |
| sequencia.js:51 | O mesmo quadrado arrumado de dois jeitos, com os mesmos 4 triângulos |
| sequencia.js:55 | Subir a […]ª etapa |
| sequencia.js:55 | Descer a […]ª etapa |
| sequencia.js:89 | Triângulo retângulo com catetos […] e […] e um quadrado em cada lado |

## Barras e reta numérica

Subtítulo na lista: Média, mediana e moda.

| Onde | Texto |
| :--- | :--- |
| lab-barras.js:20 | não há |
| lab-barras.js:25 | […] A mediana continuou […]: o valor do meio não mudou. |
| lab-barras.js:26 | […] A mediana foi de […] para […], o valor do meio de […]. |
| lab-barras.js:29 | Agora a soma é […] e a média é […]. |
| lab-barras.js:31 | Mexa nas barras até a média ser 6. |
| lab-barras.js:33 | Com 5 valores, a média 6 pede soma 5 × 6 = 30. Há outras respostas certas. |
| lab-barras.js:34 | […] Que soma dividida por 5 dá 6? |
| lab-barras.js:35 | Deixe a mediana em 5 e a média maior que a mediana. |
| lab-barras.js:37 | Em ordem: […]. O do meio é 5, e os valores altos puxam a média para […]. |
| lab-barras.js:38 | Em ordem: […]. O valor do meio é […]. |
| lab-barras.js:38 | A mediana está certa, mas a média é […]. Aumente os valores maiores. |
| lab-barras.js:39 | Deixe a moda em 8 e a média em 6. |
| lab-barras.js:41 | O 8 é o que mais se repete, e a soma é 30: 30 ÷ 5 = 6. Em ordem: […]. |
| lab-barras.js:42 | Moda agora: […]. O 8 precisa ser o valor que mais se repete. |
| lab-barras.js:42 | A moda está certa. […] |
| barras.js:9 | Arraste uma barra para cima ou para baixo. |
| barras.js:33 | Tracejado e triângulo: a média. |
| barras.js:39 | Barras com os valores […] |
| barras.js:40 | Média |
| barras.js:40 | Mediana |
| barras.js:40 | Moda |

## Partes comuns a todos

| Onde | Texto |
| :--- | :--- |
| labs.js:13 | Laboratórios interativos |
| moldura.js:40 | Explorar |
| moldura.js:40 | Desafios |
| moldura.js:47 | Ler a lição: […] |
| moldura.js:55 | […] de […] desafios feitos |
| moldura.js:56 | […]Laboratório completo! |
| moldura.js:56 | Você fez os […] desafios. |
| moldura.js:57 | Desafio […] de […] |
| moldura.js:60 | O que mudou? |
| moldura.js:61 | Próximo laboratório |
| moldura.js:61 | Fazer os desafios de novo |
| moldura.js:65 | Conferir |
| moldura.js:95 | Ainda não |
| moldura.js:95 | Certo! +[…] moedas |
| moldura.js:95 | Certo! |
| cartao.js:13 | […] [feito \| […] de […] desafios feitos] |
| cartao.js:13 | Abrir |
| pecas.js:5 | Diminuir: […] |
| pecas.js:5 | Aumentar: […] |
