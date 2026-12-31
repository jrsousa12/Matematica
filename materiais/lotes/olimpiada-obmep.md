# Questões no estilo da OBMEP

50 questões próprias, escritas no estilo da prova (nenhuma é cópia de prova oficial). **Estão só no app de teste. As dos simulados 1 e 2 você revisou em 30/12/2026; as marcadas "só treino" entraram depois e esperam o seu "pode ir" para o app principal.**
As contas já foram conferidas por outro caminho. O que falta ver é a parte pedagógica: clareza, dificuldade e se as erradas são erros que o aluno comete mesmo.

**Mensagem para o Gemini (copiar):**

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo `materiais/lotes/olimpiada-obmep.md`. São questões de treino para a OBMEP, nível 2. Em cada uma, confira se o enunciado é claro, se só uma alternativa está certa, se cada motivo explica mesmo aquela alternativa errada, se a solução se entende sem ajuda e se a dificuldade marcada combina. Não reescreva o que está bom. Devolva só uma tabela com: questão, parte, texto atual, texto proposto e motivo.

## Contagem

### obmep_q01 · fácil · simulado 1

Uma lanchonete monta sanduíches com 1 tipo de pão, 1 recheio e 1 molho. Há 3 pães, 4 recheios e 2 molhos. Quantos sanduíches diferentes dá para montar?

- A) 9 (Somou 3 + 4 + 2. Cada pão combina com todos os recheios e molhos, então multiplica.)
- B) 12 (Combinou só pães e recheios e esqueceu os molhos.)
- C) 24 **(certa)**
- D) 14 (Fez 3 × 4 + 2. O molho também multiplica.)
- E) 8 (Combinou só recheios e molhos e esqueceu os pães.)

Acertou: Isso! Para cada pão há 4 recheios, e para cada par há 2 molhos.

Errou: Quando as escolhas são feitas uma depois da outra, multiplique as quantidades.

- Passo 1: Escolha o pão e depois o recheio. **3 × 4 = 12**
- Passo 2: Para cada um desses 12 pares, há 2 molhos. **12 × 2 = 24**

### obmep_q05 · fácil · simulado 2

A senha de um cadeado tem 2 letras seguidas de 1 algarismo. As letras são escolhidas entre A, B e C e podem se repetir; o algarismo vai de 0 a 9. Quantas senhas existem?

- A) 60 (Não deixou repetir as letras, mas o enunciado permite.)
- B) 90 **(certa)**
- C) 16 (Somou 3 + 3 + 10. As escolhas se combinam, então multiplica.)
- D) 81 (Contou só 9 algarismos. De 0 a 9 são 10.)
- E) 30 (Contou só uma letra.)

Acertou: Isso! São 3 opções, 3 opções e 10 opções.

Errou: Multiplique as opções de cada posição. De 0 a 9 há 10 algarismos.

- Passo 1: Cada letra tem 3 opções, e elas podem se repetir. **3 × 3 = 9**
- Passo 2: O algarismo tem 10 opções, de 0 a 9. **9 × 10 = 90**

### obmep_q41 · fácil · só treino

Para montar um lanche, Clara escolhe 1 fruta (maçã, banana ou pera) e 1 bebida (suco, leite, água ou vitamina). De quantas maneiras diferentes ela pode montar o lanche?

- A) 7 (Somou 3 + 4. Cada fruta combina com todas as bebidas, então multiplica.)
- B) 12 **(certa)**
- C) 10 (Contou 2 opções a menos na multiplicação.)
- D) 9 (Fez 3 × 3, esquecendo a quarta opção de bebida.)
- E) 14 (Contou 2 combinações a mais do que o produto 3 × 4.)

Acertou: Isso! Cada uma das 3 frutas pode ser combinada com as 4 bebidas.

Errou: Quando fazemos duas escolhas seguidas, multiplicamos as quantidades: 3 × 4.

- Passo 1: Há 3 opções de fruta e 4 opções de bebida.
- Passo 2: Multiplique as possibilidades. **3 × 4 = 12**

### obmep_q02 · média · simulado 1

Usando só os algarismos 1, 2, 3, 4 e 5, sem repetir nenhum, quantos números pares de três algarismos podemos formar?

- A) 60 (Contou todos os números de três algarismos diferentes, também os ímpares.)
- B) 50 (Permitiu repetir algarismos.)
- C) 12 (Contou só os que terminam em um dos dois algarismos pares.)
- D) 36 (Contou os ímpares: os que terminam em 1, 3 ou 5.)
- E) 24 **(certa)**

Acertou: Isso! Começar pela última casa, que tem a restrição, deixa a conta simples.

Errou: Comece pela casa que tem restrição: a das unidades só aceita 2 ou 4.

- Passo 1: Para ser par, a última casa só pode ser 2 ou 4: são 2 opções.
- Passo 2: Sobram 4 algarismos para a primeira casa e depois 3 para a do meio. **2 × 4 × 3 = 24**

### obmep_q03 · média · simulado 1

Num torneio com 8 times, cada time joga uma única vez contra cada um dos outros. Quantos jogos há no torneio?

- A) 56 (Contou cada jogo duas vezes: A contra B e B contra A são o mesmo jogo.)
- B) 64 (Fez 8 × 8, como se cada time também jogasse contra ele mesmo.)
- C) 28 **(certa)**
- D) 36 (Somou 1 + 2 + … + 8. O último time já não tem adversário novo.)
- E) 16 (Fez 8 × 2. Cada time joga 7 vezes, e não 2.)

Acertou: Isso! São 7 jogos por time, e cada jogo envolve dois times.

Errou: Cada um dos 8 times joga 7 vezes, mas assim todo jogo é contado duas vezes.

- Passo 1: Cada um dos 8 times enfrenta 7 adversários. **8 × 7 = 56**
- Passo 2: Cada jogo foi contado duas vezes, uma por time. **56 ÷ 2 = 28**

### obmep_q06 · média · simulado 2

Ana, Bia, Caio, Davi e Eva vão formar uma fila. Ana e Bia querem ficar uma ao lado da outra. De quantas maneiras a fila pode ser formada?

- A) 48 **(certa)**
- B) 120 (Contou todas as filas, também aquelas em que Ana e Bia ficam separadas.)
- C) 24 (Esqueceu que Ana e Bia podem trocar de lugar entre si.)
- D) 60 (Dividiu o total de filas por 2. Ana e Bia não ficam juntas em metade das filas.)
- E) 96 (Dobrou duas vezes. A troca entre Ana e Bia conta uma vez só.)

Acertou: Isso! Juntar as duas num bloco só transforma o problema em 4 lugares.

Errou: Trate Ana e Bia como uma pessoa só e, no fim, conte a troca entre elas.

- Passo 1: Junte Ana e Bia num bloco. Agora há 4 peças para pôr em fila. **4 × 3 × 2 × 1 = 24**
- Passo 2: Dentro do bloco, pode ser Ana e Bia ou Bia e Ana. **24 × 2 = 48**

### obmep_q07 · média · simulado 2

Uma bandeira tem 3 faixas verticais, lado a lado. Cada faixa recebe uma de 4 cores, e faixas vizinhas não podem ter a mesma cor. De quantas maneiras ela pode ser pintada?

- A) 64 (Deixou faixas vizinhas com a mesma cor.)
- B) 24 (Usou três cores diferentes. A 1ª e a 3ª faixa podem ser iguais, porque não são vizinhas.)
- C) 12 (Contou só as duas primeiras faixas.)
- D) 36 **(certa)**
- E) 27 (Usou só 3 cores também na 1ª faixa, que pode ter qualquer uma das 4.)

Acertou: Isso! A 3ª faixa só precisa ser diferente da 2ª.

Errou: Cada faixa só precisa ser diferente da faixa ao lado.

- Passo 1: A 1ª faixa pode ter 4 cores. A 2ª, qualquer uma menos a da 1ª. **4 × 3 = 12**
- Passo 2: A 3ª faixa só não pode repetir a 2ª: são 3 opções. **12 × 3 = 36**

### obmep_q04 · difícil · simulado 1

Na malha, uma formiga vai de A até B andando sobre as linhas, sempre para a direita ou para cima. Ela precisa passar pelo ponto C. Quantos caminhos diferentes ela pode fazer?

Figura: Malha quadriculada de 6 por 5; pontos: A, C, B.

- A) 35 (Contou todos os caminhos de A até B, também os que não passam por C.)
- B) 9 (Somou os caminhos: 3 + 6. Cada começo combina com todos os finais, então multiplica.)
- C) 12 (Contou só 4 caminhos de C até B. São 6.)
- D) 7 (Contou quantos passos há no caminho, e não quantos caminhos existem.)
- E) 18 **(certa)**

Acertou: Isso! São 3 caminhos até C e, para cada um, 6 caminhos até B.

Errou: Separe em duas partes, de A até C e de C até B, e multiplique.

- Passo 1: De A até C são 3 passos, e só um é para cima: ele pode ser o 1º, o 2º ou o 3º. São 3 caminhos.
- Passo 2: De C até B são 2 passos para a direita e 2 para cima. Listando as ordens, são 6 caminhos.
- Passo 3: Cada começo combina com cada final. **3 × 6 = 18**

### obmep_q08 · difícil · simulado 2

A figura é um retângulo dividido em 6 quadradinhos. Contando os de todos os tamanhos, quantos retângulos há nela? Lembre: todo quadrado também é retângulo.

Figura: Retângulo de base   e altura  , desenhado sobre malha quadriculada.

- A) 18 **(certa)**
- B) 6 (Contou só os quadradinhos.)
- C) 8 (Contou só os quadrados: 6 pequenos e 2 maiores.)
- D) 12 (Contou só os que têm um quadradinho de altura.)
- E) 17 (Esqueceu o retângulo maior, a figura inteira.)

Acertou: Isso! Cada retângulo é uma escolha de duas linhas deitadas e duas em pé.

Errou: Organize a contagem pela altura: primeiro os de altura 1, depois os de altura 2.

- Passo 1: Numa fileira há 3 retângulos de largura 1, 2 de largura 2 e 1 de largura 3. **3 + 2 + 1 = 6**
- Passo 2: São 2 fileiras com altura 1. **2 × 6 = 12**
- Passo 3: Com altura 2, há mais 6, um para cada largura. **12 + 6 = 18**

### obmep_q42 · difícil · só treino

Quantos números naturais de três algarismos distintos podem ser formados usando apenas os algarismos 0, 2, 4, 5 e 7?

- A) 125 (Permitiu repetir algarismos e ainda colocou o 0 na centena.)
- B) 60 (Esqueceu que o algarismo 0 não pode ocupar a casa das centenas.)
- C) 36 (Deixou o 0 de fora também nas dezenas: 4 × 3 × 3.)
- D) 48 **(certa)**
- E) 50 (Contou 2 números a mais do que o total correto.)

Acertou: Isso! Na centena não pode ir o 0, mas ele volta a valer na dezena.

Errou: A centena tem só 4 opções (sem o 0). Depois, a dezena também tem 4 (o 0 entra).

- Passo 1: A centena não pode ser 0: restam 4 opções (2, 4, 5 ou 7).
- Passo 2: Na dezena, o 0 pode entrar e 1 algarismo já foi usado: restam 4 opções.
- Passo 3: Na unidade restam 3 opções. Multiplique tudo. **4 × 4 × 3 = 48**

## Lógica e padrões

### obmep_q09 · fácil · simulado 1

As figuras seguem sempre o mesmo padrão: cada uma ganha uma fileira com uma bolinha a mais. Quantas bolinhas tem a 10ª figura?

Figura: Sequência de 4 figuras com 1, 3, 6, 10 bolinhas, seguida de uma figura desconhecida.

- A) 55 **(certa)**
- B) 30 (Fez 10 × 3. O número de bolinhas acrescentadas muda a cada figura.)
- C) 45 (Parou na 9ª figura.)
- D) 66 (Passou para a 11ª figura.)
- E) 100 (Fez 10 × 10, como se a figura fosse um quadrado.)

Acertou: Isso! A 10ª figura tem fileiras de 1 até 10 bolinhas.

Errou: A figura de número 10 tem 10 fileiras: 1, 2, 3 e assim por diante, até 10.

- Passo 1: A 10ª figura tem fileiras com 1, 2, 3, até 10 bolinhas.
- Passo 2: Junte as pontas: 1 + 10, 2 + 9, 3 + 8. São 5 pares de 11. **5 × 11 = 55**

### obmep_q10 · fácil · simulado 1

Numa corrida, Edu chegou em primeiro. Ana chegou antes de Beto. Caio chegou depois de Beto e antes de Duda. Só os cinco correram. Quem chegou em terceiro lugar?

- A) Ana (Ana chegou em segundo, logo depois de Edu.)
- B) Beto **(certa)**
- C) Caio (Caio chegou depois de Beto, em quarto.)
- D) Duda (Duda chegou depois de Caio, em último.)
- E) Edu (O enunciado diz que Edu chegou em primeiro.)

Acertou: Isso! A ordem é Edu, Ana, Beto, Caio e Duda.

Errou: Monte a fila aos poucos, colocando um nome por informação.

- Passo 1: Edu é o primeiro. Ana vem antes de Beto, e Beto vem antes de Caio.
- Passo 2: Caio vem antes de Duda. A ordem é Edu, Ana, Beto, Caio, Duda, e o terceiro é Beto.

### obmep_q13 · fácil · simulado 2

A sequência 2, 5, 11, 23, 47, … segue sempre a mesma regra. Qual é o próximo número?

- A) 71 (Somou 24 de novo. O aumento dobra a cada passo.)
- B) 94 (Dobrou o 47 e esqueceu de somar 1.)
- C) 93 (Dobrou e tirou 1, em vez de somar.)
- D) 96 (Dobrou e somou 2, em vez de 1.)
- E) 95 **(certa)**

Acertou: Isso! Cada número é o dobro do anterior mais 1.

Errou: Compare cada número com o dobro do anterior.

- Passo 1: Dobre o 2 e some 1: dá 5. Dobre o 5 e some 1: dá 11. A regra é essa.
- Passo 2: Aplique a regra ao 47. **2 × 47 + 1 = 95**

### obmep_q14 · fácil · simulado 2

Com palitos iguais, montamos quadrados em fila. A figura mostra 3 quadrados, feitos com 10 palitos. Quantos palitos são necessários para uma fila de 20 quadrados?

Figura: Retângulo de base   e altura  , desenhado sobre malha quadriculada.

- A) 80 (Contou 4 palitos por quadrado, mas os vizinhos dividem um palito.)
- B) 60 (Contou 3 palitos por quadrado e esqueceu o que fecha a fila.)
- C) 61 **(certa)**
- D) 64 (Contou um quadrado a mais.)
- E) 58 (Contou um quadrado a menos.)

Acertou: Isso! O primeiro quadrado usa 4 palitos, e cada novo usa só 3.

Errou: Cada quadrado novo aproveita um lado do anterior: precisa de só 3 palitos.

- Passo 1: O 1º quadrado usa 4 palitos. Cada um dos outros 19 usa só 3. **19 × 3 = 57**
- Passo 2: Some os 4 palitos do primeiro. **57 + 4 = 61**

### obmep_q11 · média · simulado 1

Hoje é quarta-feira. Que dia da semana será daqui a 100 dias?

- A) Quinta-feira (Avançou 1 dia. O resto de 100 por 7 é 2.)
- B) Quarta-feira (Seria quarta se 100 fosse múltiplo de 7.)
- C) Sábado (Avançou 3 dias, talvez contando hoje como o primeiro.)
- D) Sexta-feira **(certa)**
- E) Segunda-feira (Voltou 2 dias em vez de avançar.)

Acertou: Isso! A cada 7 dias o dia da semana se repete, e sobram 2.

Errou: Os dias se repetem de 7 em 7: só o resto da divisão por 7 importa.

- Passo 1: A semana se repete a cada 7 dias. Veja quantas semanas cabem em 100 dias. **7 × 14 + 2 = 100**
- Passo 2: Sobram 2 dias depois de 14 semanas. Dois dias depois de quarta-feira é sexta-feira.

### obmep_q15 · média · simulado 2

Qual é o algarismo das unidades de 3^2027?

- A) 1 (É o final quando o expoente é múltiplo de 4, como 2028.)
- B) 3 (É o final quando o expoente deixa resto 1 na divisão por 4.)
- C) 9 (É o final quando o expoente deixa resto 2 na divisão por 4.)
- D) 7 **(certa)**
- E) 5 (Nenhuma potência de 3 termina em 5.)

Acertou: Isso! Os finais se repetem de 4 em 4.

Errou: Escreva as primeiras potências de 3 e observe o último algarismo.

- Passo 1: As potências 3, 9, 27, 81, 243 terminam em 3, 9, 7, 1, 3. Os finais se repetem de 4 em 4.
- Passo 2: Veja a posição do expoente 2027 no ciclo. **4 × 506 + 3 = 2027**
- Passo 3: O resto é 3, então o final é o terceiro do ciclo: 7.

### obmep_q43 · média · só treino

Um relógio está marcando exatamente 15 horas. Que horas ele marcará daqui a 50 horas?

- A) 17 horas **(certa)**
- B) 15 horas (Seriam 15 horas apenas se 50 fosse múltiplo de 24.)
- C) 19 horas (Avançou 4 horas em vez de 2 (o resto de 50 por 24 é 2).)
- D) 13 horas (Voltou 2 horas em vez de avançar.)
- E) 16 horas (Avançou apenas 1 hora depois de dois dias inteiros.)

Acertou: Isso! Dois dias completos somam 48 horas, então sobram só 2 horas.

Errou: O relógio repete a cada 24 horas: veja quanto sobra na divisão de 50 por 24.

- Passo 1: A cada 24 horas o relógio volta ao mesmo horário. **2 × 24 = 48**
- Passo 2: Sobram 2 horas além dos dois dias inteiros. **50 - 48 = 2**
- Passo 3: Duas horas depois das 15h são 17 horas. **15 + 2 = 17**

### obmep_q12 · difícil · simulado 1

Só uma de três caixas tem um prêmio. Na caixa 1 está escrito: “O prêmio está aqui”. Na caixa 2: “O prêmio não está aqui”. Na caixa 3: “O prêmio não está na caixa 1”. Só uma das frases é verdadeira. Onde está o prêmio?

- A) Na caixa 2 **(certa)**
- B) Na caixa 1 (Assim as frases das caixas 1 e 2 seriam verdadeiras: duas, e não uma.)
- C) Na caixa 3 (Assim as frases das caixas 2 e 3 seriam verdadeiras: duas, e não uma.)
- D) Na caixa 1 ou na 3, sem dar para decidir (Nos dois casos haveria duas frases verdadeiras.)
- E) Em nenhuma das três (O enunciado garante que uma das caixas tem o prêmio.)

Acertou: Isso! Só com o prêmio na caixa 2 fica uma única frase verdadeira.

Errou: Teste uma caixa de cada vez e conte quantas frases ficam verdadeiras.

- Passo 1: Prêmio na caixa 1: as frases 1 e 2 são verdadeiras. Não serve.
- Passo 2: Prêmio na caixa 3: as frases 2 e 3 são verdadeiras. Não serve.
- Passo 3: Prêmio na caixa 2: só a frase 3 é verdadeira. É esta.

### obmep_q16 · difícil · simulado 2

Um dos cinco amigos quebrou o vaso. Ana diz: “Foi Bia”. Bia diz: “Foi Davi”. Caio diz: “Não fui eu”. Davi diz: “Não fui eu”. Eva diz: “Foi Ana”. Só um deles falou a verdade. Quem quebrou o vaso?

- A) Ana (Assim Caio, Davi e Eva teriam falado a verdade.)
- B) Caio **(certa)**
- C) Bia (Assim Ana, Caio e Davi teriam falado a verdade.)
- D) Davi (Assim Bia e Caio teriam falado a verdade.)
- E) Eva (Assim Caio e Davi teriam falado a verdade.)

Acertou: Isso! Com Caio culpado, só Davi fala a verdade.

Errou: Suponha um culpado por vez e conte quantas frases ficam verdadeiras.

- Passo 1: Se não foi Caio nem Davi, os dois falam a verdade. São duas verdades: não serve.
- Passo 2: Se foi Davi, Bia e Caio falam a verdade. Também não serve.
- Passo 3: Se foi Caio, só Davi fala a verdade. Foi Caio.

### obmep_q44 · difícil · só treino

Em uma gaveta escura há 6 meias brancas, 6 meias pretas e 6 meias azuis, todas soltas. Qual é o número mínimo de meias que Bia deve retirar, sem olhar, para ter certeza de formar pelo menos um par da mesma cor?

- A) 2 (Com 2 meias, podem sair uma de cada cor.)
- B) 3 (Com 3 meias, pode sair exatamente uma branca, uma preta e uma azul.)
- C) 7 (7 garante muitas repetições, mas não é o mínimo necessário.)
- D) 4 **(certa)**
- E) 13 (Com 13 já saem as três cores com certeza, mas basta um par da mesma cor.)

Acertou: Isso! No pior caso saem 3 cores diferentes; a 4ª meia obrigatoriamente repete uma delas.

Errou: Pense no pior caso: primeiro saem uma meia de cada cor. Só depois uma cor se repete.

- Passo 1: No pior caso, as 3 primeiras meias têm cores diferentes: 1 branca, 1 preta e 1 azul.
- Passo 2: A 4ª meia tem que ser de uma dessas 3 cores, formando um par. **3 + 1 = 4**

## Números e divisibilidade

### obmep_q17 · fácil · simulado 1

Qual destes números é divisível por 3 e por 4 ao mesmo tempo?

- A) 114 (É divisível por 3, mas 14 não é múltiplo de 4.)
- B) 124 (É divisível por 4, mas a soma dos algarismos é 7.)
- C) 134 (Não é divisível por 3 nem por 4.)
- D) 132 **(certa)**
- E) 142 (Não é divisível por 3 nem por 4.)

Acertou: Isso! A soma dos algarismos é 6, e 32 é múltiplo de 4.

Errou: Por 3: some os algarismos. Por 4: olhe os dois últimos.

- Passo 1: Por 4, os dois últimos algarismos formam um múltiplo de 4: servem 124 e 132.
- Passo 2: Por 3, a soma dos algarismos é múltipla de 3. No 132, serve. **1 + 3 + 2 = 6**

### obmep_q21 · fácil · simulado 2

A soma de três números naturais consecutivos é 72. Qual é o maior deles?

- A) 24 (É o número do meio.)
- B) 23 (É o menor dos três.)
- C) 26 (Somou 2 ao número do meio. Os três são seguidos.)
- D) 36 (Dividiu 72 por 2, mas são três números.)
- E) 25 **(certa)**

Acertou: Isso! O do meio é a terça parte da soma.

Errou: Em três números seguidos, o do meio é a soma dividida por 3.

- Passo 1: O número do meio é a média dos três. **72 ÷ 3 = 24**
- Passo 2: O maior é o seguinte. **24 + 1 = 25**

### obmep_q46 · fácil · só treino

Qual é o menor número natural maior que 10 que deixa resto 2 tanto quando dividido por 3 quanto quando dividido por 5?

- A) 15 (15 é divisível por 3 e por 5 (resto 0).)
- B) 16 (16 deixa resto 1 na divisão por 3 e por 5.)
- C) 17 **(certa)**
- D) 20 (20 deixa resto 0 na divisão por 5.)
- E) 22 (22 deixa resto 1 na divisão por 3.)

Acertou: Isso! 15 é múltiplo comum de 3 e 5, então 15 + 2 = 17 deixa resto 2 nos dois casos.

Errou: Encontre o primeiro múltiplo comum de 3 e 5 maior que 10 e some 2.

- Passo 1: O menor múltiplo comum positivo de 3 e 5 é 15. **3 × 5 = 15**
- Passo 2: Para deixar resto 2 nas duas divisões, some 2. **15 + 2 = 17**

### obmep_q18 · média · simulado 1

Um número natural, dividido por 12, deixa resto 7. Que resto ele deixa na divisão por 4?

- A) 3 **(certa)**
- B) 7 (O resto da divisão por 4 precisa ser menor que 4.)
- C) 0 (O 12 é múltiplo de 4, mas o 7 que sobra não é.)
- D) 1 (Trocou o resto pelo quociente: 7 dividido por 4 dá 1.)
- E) 2 (Conferiu mal: o número 7, por exemplo, deixa outro resto.)

Acertou: Isso! A parte múltipla de 12 também é múltipla de 4: só o 7 importa.

Errou: Teste com um exemplo: 19 dividido por 12 deixa resto 7.

- Passo 1: O número é um múltiplo de 12 mais 7. Todo múltiplo de 12 é múltiplo de 4.
- Passo 2: Então basta dividir o 7 por 4. O resto é 3. **4 × 1 + 3 = 7**

### obmep_q19 · média · simulado 1

Dois ônibus saem juntos do terminal às 6h. Um sai de novo a cada 18 minutos e o outro, a cada 24 minutos. A que horas eles saem juntos de novo pela primeira vez?

- A) 6h42 (Somou 18 + 24. É preciso um múltiplo comum dos dois.)
- B) 6h36 (É múltiplo de 18, mas não de 24.)
- C) 13h12 (Multiplicou 18 × 24. Dá certo, mas não é a primeira vez.)
- D) 6h06 (Usou o maior divisor comum, e não o menor múltiplo comum.)
- E) 7h12 **(certa)**

Acertou: Isso! O menor múltiplo comum de 18 e 24 é 72 minutos.

Errou: Procure o menor número que é múltiplo de 18 e de 24.

- Passo 1: Múltiplos de 24: 24, 48, 72. O primeiro que também é múltiplo de 18 é 72. **18 × 4 = 72**
- Passo 2: São 72 minutos depois das 6h, ou seja, 1 hora e 12 minutos: 7h12. **60 + 12 = 72**

### obmep_q22 · média · simulado 2

No número de quatro algarismos 47A2, a letra A representa um algarismo. O número é divisível por 9. Quanto vale A?

- A) 2 (A soma seria 15: divisível por 3, mas não por 9.)
- B) 8 (A soma seria 21: divisível por 3, mas não por 9.)
- C) 5 **(certa)**
- D) 4 (A soma seria 17, que não é múltiplo de 9.)
- E) 7 (A soma seria 20, que não é múltiplo de 9.)

Acertou: Isso! A soma dos algarismos fica 18, múltiplo de 9.

Errou: Um número é divisível por 9 quando a soma dos algarismos é múltipla de 9.

- Passo 1: Some os algarismos conhecidos. **4 + 7 + 2 = 13**
- Passo 2: O próximo múltiplo de 9 é 18. O seguinte, 27, pediria A = 14, que não é algarismo. **18 - 13 = 5**

### obmep_q23 · média · simulado 2

Uma professora tem 84 lápis e 60 canetas. Ela quer montar o maior número possível de kits iguais, sem sobrar nada. Quantos kits ela monta?

- A) 6 (Divide os dois, mas não é o maior divisor comum.)
- B) 4 (Divide os dois, mas não é o maior divisor comum.)
- C) 24 (Não divide 84 nem 60 sem sobra.)
- D) 12 **(certa)**
- E) 420 (Calculou o menor múltiplo comum: daria mais kits que lápis.)

Acertou: Isso! Cada kit fica com 7 lápis e 5 canetas.

Errou: Procure o maior número que divide 84 e 60 sem sobra.

- Passo 1: Divisores de 60, do maior para o menor: 60, 30, 20, 15, 12. O primeiro que divide 84 é 12.
- Passo 2: Cada kit tem 7 lápis e 5 canetas. **84 ÷ 12 = 7**

### obmep_q45 · média · só treino

Quantos números inteiros positivos de 1 até 100 são divisíveis por 4 ou por 6, mas não por ambos ao mesmo tempo?

- A) 41 (Somou 25 + 16 sem tirar os múltiplos de 12.)
- B) 33 (Tirou os 8 múltiplos de 12 apenas uma vez.)
- C) 25 **(certa)**
- D) 17 (Tirou 8 a mais do que o necessário.)
- E) 26 (Errou a contagem dos múltiplos de 6 até 100 (são 16, não 17).)

Acertou: Isso! Há 25 múltiplos de 4, 16 de 6 e 8 de 12 (ambos). Excluindo os 8 de cada grupo, ficam 25.

Errou: Retire os múltiplos de 12 (8 números) tanto da lista do 4 quanto da lista do 6.

- Passo 1: Até 100, há 25 múltiplos de 4 e 16 múltiplos de 6. **25 + 16 = 41**
- Passo 2: O mmc(4, 6) é 12; há 8 múltiplos de 12 até 100. **8 × 12 = 96**
- Passo 3: Tire esses 8 dos dois grupos. **41 - 16 = 25**

### obmep_q20 · difícil · simulado 1

Quantos divisores positivos tem o número 360?

- A) 6 (Multiplicou os expoentes 3, 2 e 1. É preciso somar 1 a cada expoente antes.)
- B) 24 **(certa)**
- C) 9 (Somou 4 + 3 + 2 em vez de multiplicar.)
- D) 12 (Contou pares de divisores, como 1 e 360. Cada par tem dois.)
- E) 23 (Esqueceu de contar o próprio 360.)

Acertou: Isso! Cada divisor é uma escolha de expoentes para 2, 3 e 5.

Errou: Fatore 360 e conte as escolhas para o expoente de cada primo.

- Passo 1: Fatore o 360 em primos. **2^3 × 3^2 × 5 = 360**
- Passo 2: No divisor, o expoente do 2 vai de 0 a 3, o do 3 de 0 a 2 e o do 5 de 0 a 1.
- Passo 3: São 4, 3 e 2 opções. **4 × 3 × 2 = 24**

### obmep_q24 · difícil · simulado 2

Quantos algarismos tem o resultado de 2^10 × 5^8?

- A) 9 **(certa)**
- B) 8 (Contou só os zeros e esqueceu o 4 da frente.)
- C) 10 (Contou um zero a mais: os pares de 2 e 5 são 8.)
- D) 11 (Usou 10 zeros, mas só há 8 fatores 5 para formar pares.)
- E) 18 (Somou os expoentes 10 e 8.)

Acertou: Isso! O resultado é 400.000.000.

Errou: Junte cada 2 com um 5: cada par vale 10.

- Passo 1: Cada 2 com um 5 forma um 10. Há oito 5, então são 8 pares, e sobram dois 2. **2 × 2 = 4**
- Passo 2: O resultado é 4 seguido de 8 zeros: são 9 algarismos. **1 + 8 = 9**

## Geometria e áreas

### obmep_q25 · fácil · simulado 1

Na malha, o lado de cada quadradinho mede 1 cm. Quanto mede o contorno (perímetro) da figura pintada?

Figura: Malha quadriculada de 6 por 6, com a figura  de 6 vértices.

- A) 12 cm (Contou os quadradinhos: isso é a área, em cm².)
- B) 14 cm (Esqueceu um dos lados de 2 cm.)
- C) 8 cm (Somou só o lado de baixo e o da esquerda.)
- D) 16 cm **(certa)**
- E) 20 cm (Contou também a linha de dentro, que não faz parte do contorno.)

Acertou: Isso! Basta dar a volta na figura somando os lados.

Errou: Percorra o contorno com o dedo e some cada lado.

- Passo 1: Comece embaixo e dê a volta: os lados medem 4, 2, 2, 2, 2 e 4.
- Passo 2: Some todos. O contorno mede 16 cm. **4 + 2 + 2 + 2 + 2 + 4 = 16**

### obmep_q29 · fácil · simulado 2

Um terreno retangular tem 48 m de perímetro. O comprimento é o dobro da largura. Qual é a área do terreno?

Figura: Retângulo de base 2x e altura x.

- A) 512 m² (Usou 48 como a soma de só dois lados. São quatro.)
- B) 128 m² **(certa)**
- C) 64 m² (Multiplicou a largura por ela mesma.)
- D) 24 m² (Somou comprimento e largura: 16 + 8. A área é o produto.)
- E) 256 m² (Multiplicou o comprimento por ele mesmo.)

Acertou: Isso! O terreno mede 16 m por 8 m.

Errou: No contorno cabem 6 larguras: duas em cada comprimento e uma em cada largura.

- Passo 1: Cada comprimento vale 2 larguras. No contorno inteiro cabem 6 larguras. **48 ÷ 6 = 8**
- Passo 2: O comprimento é o dobro. **2 × 8 = 16**
- Passo 3: A área é comprimento vezes largura: 128 m². **16 × 8 = 128**

### obmep_q26 · média · simulado 1

Um quadrado de 48 cm de perímetro foi cortado em 3 retângulos iguais, como na figura. Qual é o perímetro de cada retângulo?

Figura: Malha quadriculada de 6 por 6, com a figura  de 4 vértices e a figura  de 4 vértices e a figura  de 4 vértices.

- A) 16 cm (Dividiu o perímetro por 3. Os cortes criam lados novos.)
- B) 48 cm (Calculou a área: 12 × 4 = 48, em cm².)
- C) 28 cm (Somou só três lados do retângulo.)
- D) 24 cm (Somou só os dois lados maiores.)
- E) 32 cm **(certa)**

Acertou: Isso! Cada retângulo mede 12 cm por 4 cm.

Errou: Descubra primeiro o lado do quadrado e depois as medidas de cada retângulo.

- Passo 1: O lado do quadrado é a quarta parte do perímetro. **48 ÷ 4 = 12**
- Passo 2: Cada retângulo tem 12 cm de altura e um terço de 12 cm de largura. **12 ÷ 3 = 4**
- Passo 3: Some os quatro lados. O perímetro é 32 cm. **12 + 4 + 12 + 4 = 32**

### obmep_q30 · média · simulado 2

No triângulo ABC, AB = AC e o ângulo A mede 40°. A bissetriz do ângulo B encontra o lado AC no ponto D. Quanto mede o ângulo BDC?

Figura: Triângulo ABC; ângulo A = 40°; traçada(s): bissetriz de B.

- A) 35° (É a metade do ângulo B.)
- B) 70° (É a medida dos ângulos B e C.)
- C) 105° (É o ângulo BDA, do outro lado de D.)
- D) 75° **(certa)**
- E) 110° (Fez 180° − 70° e esqueceu a metade do ângulo B.)

Acertou: Isso! No triângulo BDC, os ângulos são 35°, 70° e 75°.

Errou: Ache os ângulos B e C e depois olhe só o triângulo BDC.

- Passo 1: Como AB = AC, os ângulos B e C são iguais e dividem 140°. **(180 - 40) ÷ 2 = 70**
- Passo 2: A bissetriz divide o ângulo B ao meio. **70 ÷ 2 = 35**
- Passo 3: No triângulo BDC, falta o ângulo em D: 75°. **180 - 70 - 35 = 75**

### obmep_q47 · média · só treino

Dois quadrados iguais de lado 5 cm são colados lado a lado, sem sobreposição, formando um retângulo. Qual é o perímetro desse retângulo?

- A) 40 cm (Somou os perímetros dos dois quadrados sem descontar o lado colado por dentro.)
- B) 35 cm (Descontou apenas um lado de 5 cm em vez de dois.)
- C) 25 cm (Descontou três lados de 5 cm em vez de dois.)
- D) 20 cm (É o perímetro de apenas um dos quadrados.)
- E) 30 cm **(certa)**

Acertou: Isso! O retângulo formado mede 10 cm por 5 cm, então seu contorno soma 30 cm.

Errou: Os dois lados colados ficam por dentro e não entram no contorno.

- Passo 1: O retângulo tem base igual a dois lados do quadrado. **5 + 5 = 10**
- Passo 2: A altura continua 5 cm. Some os quatro lados. **10 + 5 + 10 + 5 = 30**

### obmep_q27 · difícil · simulado 1

O quadrado maior tem 8 cm de lado. Ligando os pontos médios dos lados, formamos outro quadrado. Repetindo, formamos um terceiro, o menor da figura. Qual é a área dele?

Figura: Malha quadriculada de 8 por 8, com a figura  de 4 vértices e a figura  de 4 vértices e a figura  de 4 vértices.

- A) 32 cm² (É a área do segundo quadrado.)
- B) 16 cm² **(certa)**
- C) 8 cm² (Dividiu por 2 uma vez a mais.)
- D) 4 cm² (Dividiu o lado por 2 a cada quadrado. É a área que cai pela metade.)
- E) 48 cm² (Subtraiu 16 de 64: é a área que fica de fora do menor.)

Acertou: Isso! A cada passo a área cai pela metade.

Errou: Dobre os quatro cantos do quadrado para dentro: eles cobrem o quadrado de dentro.

- Passo 1: A área do quadrado maior é o lado vezes o lado. **8 × 8 = 64**
- Passo 2: Os quatro cantos, dobrados para dentro, cobrem o segundo quadrado. Então ele tem metade da área. **64 ÷ 2 = 32**
- Passo 3: Pelo mesmo motivo, o terceiro tem metade do segundo. **32 ÷ 2 = 16**

### obmep_q28 · difícil · simulado 1

A figura mostra um pentágono regular ABCDE e as diagonais que saem de A. Quanto mede o ângulo entre o lado AB e a diagonal AC?

Figura: Polígono regular de 5 lados (pentágono), com as 2 diagonais que saem de um vértice.

- A) 108° (É o ângulo interno do pentágono, em B.)
- B) 54° (É a metade do ângulo interno. As diagonais dividem o ângulo A em três partes.)
- C) 36° **(certa)**
- D) 72° (É o que sobra para os dois ângulos iguais juntos. Falta dividir por 2.)
- E) 45° (Seria o ângulo da diagonal num quadrado.)

Acertou: Isso! O triângulo ABC tem dois lados iguais, então dois ângulos iguais.

Errou: Olhe o triângulo ABC: AB e BC são lados do pentágono, portanto iguais.

- Passo 1: A soma dos ângulos internos do pentágono é 540°. Cada um mede a quinta parte. **540 ÷ 5 = 108**
- Passo 2: No triângulo ABC, o ângulo B mede 108°. Sobram 72° para os outros dois. **180 - 108 = 72**
- Passo 3: Como AB = BC, os dois são iguais: 36° cada um. **72 ÷ 2 = 36**

### obmep_q31 · difícil · simulado 2

Na malha, cada quadradinho tem 1 cm² de área. Qual é a área do triângulo pintado?

Figura: Malha quadriculada de 7 por 7, com a figura  de 3 vértices.

- A) 16 cm² **(certa)**
- B) 18 cm² (Achou que era a metade do quadrado de 6 por 6.)
- C) 20 cm² (É a área que fica fora do triângulo, dentro do quadrado de 6 por 6.)
- D) 24 cm² (Descontou só os dois triângulos compridos e esqueceu o do canto.)
- E) 36 cm² (É a área do quadrado de 6 por 6 inteiro.)

Acertou: Isso! Cercar a figura com um quadrado resolve sem precisar da altura.

Errou: Desenhe o quadrado de 6 por 6 em volta e desconte o que sobra.

- Passo 1: Cerque o triângulo com um quadrado de 6 por 6. **6 × 6 = 36**
- Passo 2: Fora dele há dois triângulos de lados 6 e 2 e um de lados 4 e 4. **6 + 6 + 8 = 20**
- Passo 3: Desconte o que ficou de fora: 16 cm². **36 - 20 = 16**

### obmep_q32 · difícil · simulado 2

Um cubo de madeira com 3 cm de aresta foi pintado por fora e depois cortado em 27 cubinhos de 1 cm. Quantos cubinhos têm exatamente duas faces pintadas?

Figura: Cubo; medidas indicadas: aresta 3 cm.

- A) 8 (São os dos cantos, que têm três faces pintadas.)
- B) 6 (São os do centro de cada face, com uma só face pintada.)
- C) 12 **(certa)**
- D) 24 (Contou cada aresta duas vezes: ela pertence a duas faces.)
- E) 1 (É o cubinho do centro, que não tem nenhuma face pintada.)

Acertou: Isso! Há um deles no meio de cada uma das 12 arestas.

Errou: Pense onde ficam: os que têm duas faces pintadas estão nas arestas, fora dos cantos.

- Passo 1: Cubinhos com duas faces pintadas ficam nas arestas do cubo, mas não nos cantos.
- Passo 2: Cada aresta tem 3 cubinhos, e 2 são cantos. **3 - 2 = 1**
- Passo 3: O cubo tem 12 arestas. **12 × 1 = 12**

### obmep_q48 · difícil · só treino

Um quadrado tem 144 cm² de área. Outro quadrado tem lado igual à metade do lado do primeiro. Qual é a área do quadrado menor?

- A) 72 cm² (Dividiu a área por 2. Quando o lado cai pela metade, a área cai para a quarta parte.)
- B) 48 cm² (Dividiu a área por 3 em vez de por 4.)
- C) 24 cm² (Calculou o perímetro do quadrado menor (4 × 6), não a área.)
- D) 18 cm² (Dividiu a área por 8.)
- E) 36 cm² **(certa)**

Acertou: Isso! O lado do maior é 12 cm, o do menor é 6 cm e a área do menor é 36 cm².

Errou: Ache primeiro o lado do quadrado maior e depois divida esse lado por 2.

- Passo 1: O lado do quadrado maior é a raiz quadrada de 144: 12 cm. **12 × 12 = 144**
- Passo 2: O lado do menor é metade. **12 ÷ 2 = 6**
- Passo 3: A área do menor é 36 cm². **6 × 6 = 36**

## Frações e proporção

### obmep_q33 · fácil · simulado 1

Um tanque estava com 1/4 da capacidade. Depois de receber mais 15 litros, ficou pela metade. Quantos litros cabem no tanque cheio?

Figura: Um retângulo dividido em 4 partes iguais, com 1 parte pintada no total.

- A) 30 litros (É o que há no tanque pela metade.)
- B) 45 litros (É quanto cabe em três quartos do tanque.)
- C) 75 litros (Somou os 15 litros outra vez.)
- D) 60 litros **(certa)**
- E) 120 litros (Achou que 15 litros eram um oitavo do tanque.)

Acertou: Isso! De um quarto até a metade há um quarto do tanque.

Errou: De 1/4 até a metade falta 1/4: é isso que os 15 litros enchem.

- Passo 1: A metade é o mesmo que 2/4. De 1/4 a 2/4 falta 1/4 do tanque. **2/4 - 1/4 = 1/4**
- Passo 2: Então 1/4 do tanque são 15 litros. O tanque cheio tem 60 litros. **4 × 15 = 60**

### obmep_q37 · fácil · simulado 2

Numa turma, 3/5 dos alunos são meninas. Os meninos são 12. Quantos alunos há na turma?

Figura: Um retângulo dividido em 5 partes iguais, com 3 partes pintadas no total.

- A) 20 (Usou 12 como 3/5 da turma, mas 12 são os meninos.)
- B) 18 (É o número de meninas.)
- C) 60 (Multiplicou 12 por 5. Os 12 meninos são 2 partes, e não 1.)
- D) 24 (Dobrou o 12, como se metade fosse menino.)
- E) 30 **(certa)**

Acertou: Isso! Os meninos são 2 das 5 partes.

Errou: Se 3 das 5 partes são meninas, as outras 2 são os meninos.

- Passo 1: Os meninos são as outras 2 partes das 5. Cada parte tem 6 alunos. **12 ÷ 2 = 6**
- Passo 2: A turma tem as 5 partes. **5 × 6 = 30**

### obmep_q49 · fácil · só treino

Numa caixa havia 40 balas. Davi comeu 1/4 delas e deu 1/5 do total inicial para sua irmã. Quantas balas sobraram na caixa?

- A) 22 **(certa)**
- B) 18 (É a quantidade de balas retiradas (10 + 8), não a que sobrou.)
- C) 24 (Calculou apenas 40 − 16.)
- D) 20 (Tirou apenas metade do total.)
- E) 16 (Descontou uma parte a mais do que o pedido.)

Acertou: Isso! Saíram 10 + 8 = 18 balas e sobraram 22.

Errou: Calcule 1/4 de 40 e 1/5 de 40, some e subtraia do total.

- Passo 1: Davi comeu 1/4 de 40 balas. **40 ÷ 4 = 10**
- Passo 2: A irmã recebeu 1/5 de 40 balas. **40 ÷ 5 = 8**
- Passo 3: Subtraia do total inicial. **40 - 10 - 8 = 22**

### obmep_q34 · média · simulado 1

Três pedreiros levantam um muro em 8 dias. Trabalhando no mesmo ritmo, em quantos dias quatro pedreiros levantam um muro igual?

- A) 7 dias (Tirou um dia porque entrou um pedreiro. A relação não é de soma.)
- B) 6 dias **(certa)**
- C) 9 dias (Aumentou os dias. Com mais gente, o tempo diminui.)
- D) 24 dias (É o tempo de um pedreiro sozinho.)
- E) 32 dias (Multiplicou 8 por 4. Com mais gente, o tempo diminui.)

Acertou: Isso! O trabalho total é de 24 dias de um pedreiro.

Errou: Calcule quanto tempo um só pedreiro levaria e depois divida.

- Passo 1: Um pedreiro sozinho levaria o triplo do tempo. **3 × 8 = 24**
- Passo 2: Com quatro, o trabalho se divide por 4: 6 dias. **24 ÷ 4 = 6**

### obmep_q35 · média · simulado 1

Para fazer refresco, misturam-se 2 partes de suco concentrado com 5 partes de água. Quanto concentrado há em 3,5 litros de refresco pronto?

- A) 1 litro **(certa)**
- B) 1,4 litro (Calculou 2/5 de 3,5. O refresco tem 7 partes no total, e não 5.)
- C) 0,7 litro (É o tamanho de cada parte se fossem 5. São 7 partes.)
- D) 2,5 litros (É a quantidade de água.)
- E) 1,75 litro (Dividiu ao meio, mas as partes não são iguais.)

Acertou: Isso! O refresco tem 7 partes de meio litro.

Errou: O total é a soma das partes: 2 de concentrado mais 5 de água.

- Passo 1: O refresco pronto tem 2 + 5 partes iguais. **2 + 5 = 7**
- Passo 2: Cada parte tem meio litro. **3,5 ÷ 7 = 0,5**
- Passo 3: São 2 partes de concentrado: 1 litro. **2 × 0,5 = 1**

### obmep_q38 · média · simulado 2

Uma torneira enche um tanque em 6 horas. Outra enche o mesmo tanque em 3 horas. Com as duas abertas ao mesmo tempo, em quanto tempo o tanque enche?

- A) 9 horas (Somou os tempos. Com duas torneiras, enche mais rápido.)
- B) 2 horas **(certa)**
- C) 4,5 horas (Fez a média. Isso é mais do que a segunda leva sozinha.)
- D) 3 horas (É o tempo da segunda torneira sozinha. A primeira também ajuda.)
- E) 1,5 hora (Dividiu 3 por 2, como se as duas fossem iguais à mais rápida.)

Acertou: Isso! Em 1 hora, juntas, elas enchem metade do tanque.

Errou: Pense em quanto do tanque cada torneira enche em 1 hora.

- Passo 1: Em 1 hora, uma enche 1/6 do tanque e a outra, 1/3. **1/6 + 1/3 = 1/2**
- Passo 2: Se em 1 hora enchem metade, o tanque todo leva 2 horas. **2 × 1/2 = 1**

### obmep_q39 · média · simulado 2

A balança está em equilíbrio. As caixas marcadas com x têm todas o mesmo peso, e os números são pesos em quilogramas. Quanto pesa cada caixa?

Figura: Balança de dois pratos em equilíbrio. Prato da esquerda: caixa x, caixa x, caixa x, peso de 2. Prato da direita: caixa x, peso de 10.

- A) 8 kg (É o peso de duas caixas. Falta dividir por 2.)
- B) 6 kg (Somou 10 + 2 em vez de tirar 2 dos dois pratos.)
- C) 2 kg (Dividiu 8 pelas quatro caixas dos dois pratos.)
- D) 3 kg (Somou 10 + 2 e dividiu pelas quatro caixas.)
- E) 4 kg **(certa)**

Acertou: Isso! Tirar o mesmo dos dois pratos mantém o equilíbrio.

Errou: Tire o mesmo dos dois pratos até sobrar só caixa de um lado e só peso do outro.

- Passo 1: Tire uma caixa de cada prato. À esquerda ficam 2 caixas e 2 kg; à direita, 10 kg.
- Passo 2: Tire 2 kg de cada prato. **10 - 2 = 8**
- Passo 3: Duas caixas pesam 8 kg. Cada uma pesa 4 kg. **8 ÷ 2 = 4**

### obmep_q50 · média · só treino

Se 3 máquinas iguais produzem 90 peças em 2 horas, quantas peças 5 dessas mesmas máquinas produzem em 4 horas?

- A) 150 (Considerou só 2 horas de trabalho em vez de 4.)
- B) 300 **(certa)**
- C) 180 (Dobrou o tempo, mas manteve apenas 3 máquinas.)
- D) 250 (Usou uma produção de 12,5 peças por hora por máquina em vez de 15.)
- E) 240 (Errou a multiplicação de 5 × 4 × 15.)

Acertou: Isso! Cada máquina faz 15 peças por hora; 5 máquinas em 4 horas fazem 300 peças.

Errou: Descubra primeiro quantas peças 1 máquina faz em 1 hora.

- Passo 1: Em 2 horas, 1 máquina faz um terço de 90 peças. **90 ÷ 3 = 30**
- Passo 2: Em 1 hora, 1 máquina faz 15 peças. **30 ÷ 2 = 15**
- Passo 3: Cinco máquinas em 4 horas fazem 300 peças. **5 × 4 × 15 = 300**

### obmep_q36 · difícil · simulado 1

Lia gastou 1/3 do dinheiro que tinha com um livro. Depois gastou 1/4 do que sobrou com um lanche. Ficou com R$ 60,00. Quanto ela tinha no começo?

- A) R$ 144,00 (Somou 1/3 e 1/4 do total. O segundo gasto foi 1/4 do que sobrou.)
- B) R$ 80,00 (É o que ela tinha depois de comprar o livro.)
- C) R$ 120,00 **(certa)**
- D) R$ 90,00 (Descontou só o gasto com o livro e esqueceu o lanche.)
- E) R$ 240,00 (Dobrou uma vez a mais.)

Acertou: Isso! Ela terminou com metade do que tinha.

Errou: Volte de trás para a frente: primeiro desfaça o lanche, depois o livro.

- Passo 1: Depois do lanche sobraram 3/4, que são R$ 60,00. Então 1/4 são R$ 20,00. **60 ÷ 3 = 20**
- Passo 2: Antes do lanche ela tinha 4 vezes isso. **4 × 20 = 80**
- Passo 3: Esses 80 são 2/3 do começo, e 1/3 são 40. No começo, R$ 120,00. **3 × 40 = 120**

### obmep_q40 · difícil · simulado 2

Duas velas têm a mesma altura. Uma queima por completo em 4 horas e a outra, em 6 horas, sempre no mesmo ritmo. Acesas juntas, depois de quantas horas uma terá o dobro da altura da outra?

- A) 2 horas (Restariam 1/2 e 2/3 das velas: uma não é o dobro da outra.)
- B) 1 hora (Restariam 3/4 e 5/6 das velas: uma não é o dobro da outra.)
- C) 3 horas **(certa)**
- D) 5 horas (Fez a média de 4 e 6. Nessa hora, uma das velas já acabou.)
- E) 2,4 horas (Juntou os ritmos, como em problemas de torneira.)

Acertou: Isso! Restam 1/4 de uma e 1/2 da outra.

Errou: Faça uma tabela com a fração que resta de cada vela a cada hora.

- Passo 1: Depois de 3 horas, a vela de 4 horas queimou 3/4. **1 - 3/4 = 1/4**
- Passo 2: A vela de 6 horas queimou 3/6, a metade. **1 - 3/6 = 1/2**
- Passo 3: Metade é o dobro de um quarto. Isso acontece depois de 3 horas. **2 × 1/4 = 1/2**
