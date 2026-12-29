# Revisão dos textos: lição da 9A1.3 (antes e depois)

Só os textos mudam. Números destacados, contas, enunciados, respostas e figuras são os mesmos.

## 9A1.3_l01: Padrão de sequências numéricas e figurais

| Onde | Antes | Depois |
| :--- | :--- | :--- |
| Tela 1 texto | Identificar o padrão de uma sequência é descobrir a regra que gera o próximo termo (lei recursiva) ou que calcula qualquer termo direto pela sua posição n (termo geral). | Uma sequência segue uma regra. Você pode descobrir como passar de um termo para o próximo ou achar o termo geral, fórmula que calcula qualquer termo pela posição n. Olhe as bolinhas: quantas entram em cada nova figura? |
| Tela 2 passo 1 | De um termo para o seguinte, somamos sempre 4 unidades. | Veja quanto aumenta de um termo para o outro: 9 − 5 = 4 e 13 − 9 = 4. Somamos sempre 4. |
| Tela 2 passo 2 | Na posição n = 1 temos 5 = 4·1 + 1; na posição n = 2 temos 9 = 4·2 + 1. | Compare cada termo com 4 vezes a posição dele: na posição 1, 5 = 4·1 + 1; na posição 2, 9 = 4·2 + 1. |
| Tela 2 passo 3 | A fórmula do termo na posição n é aₙ = 4n + 1. | Então o termo da posição n é aₙ = 4n + 1. |
| Tela 2 passo 4 | Resposta: Para n = 10, temos 4·10 + 1 = 41. | Para o 10º termo, troque n por 10: 4·10 + 1 = 41. Resposta: 41. |
| Tela 3 passo 1 | Cada novo quadrado acrescenta 3 palitos ao anterior. | De 4 para 7 e de 7 para 10, cada novo quadrado acrescenta 3 palitos, porque aproveita um lado do anterior. |
| Tela 3 passo 2 | Fica 1 palito inicial fixo mais 3 palitos por quadrado: 1 + 3n. | Pense em 1 palito no começo e mais 3 para cada quadrado: 1 + 3n. |
| Tela 3 passo 3 | Resposta: A expressão é 3n + 1 (para n = 5, são 16 palitos). | Resposta: 3n + 1 palitos. Confira com n = 3: 3·3 + 1 = 10. |
| Tela 4 erro comum | Achar que o 10º termo de 5, 9, 13, ... é 10 × 4 = 40, esquecendo de ajustar o ponto de partida. | Achar que o 10º termo de 5, 9, 13, ... é 10 × 4 = 40, porque a sequência aumenta de 4 em 4. |
| Tela 4 jeito certo | Sempre teste sua fórmula nos primeiros termos (n = 1 e n = 2) para conferir se o valor inicial bate. | Falta acertar o começo: com n = 1, 4n dá 4, mas o primeiro termo é 5. Por isso a fórmula é 4n + 1. Teste sempre com n = 1 e n = 2. |
| Tela 5 ao acertar | Correto! Testando n² + 2: para n=1 dá 1+2=3; n=2 dá 4+2=6; n=3 dá 9+2=11; n=4 dá 16+2=18. | Isso mesmo! Cada termo é o quadrado da posição mais 2: 1 + 2 = 3, 4 + 2 = 6, 9 + 2 = 11 e 16 + 2 = 18. |
| Tela 5 ao errar | A resposta certa é n² + 2, pois cada termo é o quadrado da posição somado com 2. | Compare com os quadrados 1, 4, 9, 16 e 25. Cada termo da sequência tem 2 a mais, então a fórmula é n² + 2. |
| Tela 5 alternativa A | Para n = 2, 3·2 = 6, mas para n = 3 dá 9 (e não 11). | Dá certo para n = 1 e n = 2, mas falha para n = 3: 3·3 = 9, e o terceiro termo é 11. |
| Tela 5 alternativa B | Para n = 2, 2·2 + 1 = 5 (e não 6). | Dá certo para n = 1, mas falha para n = 2: 2·2 + 1 = 5, e o segundo termo é 6. |
| Tela 5 alternativa D | Para n = 1, 1² + 1 = 2 (e não 3). | Falha logo no começo: para n = 1, dá 1² + 1 = 2, e o primeiro termo é 3. |
| Tela 5 dica | Compare cada termo com os quadrados perfeitos (1, 4, 9, 16, 25...). | Pense comigo: escreva os quadrados 1, 4, 9, 16 e 25 embaixo dos termos. Quanto falta de um para o outro? |
| Ficha tópico 1 | Verifique primeiro a diferença entre termos consecutivos: se for constante (r), a fórmula tem r·n. | Veja a diferença entre termos vizinhos. Se ela for sempre a mesma, chamada r, a fórmula começa com r·n. |
| Ficha tópico 2 | Se a diferença não for constante, teste multiplicações (razão), quadrados (n²) ou somas alternadas. | Se a diferença mudar, teste multiplicações ou os quadrados das posições (n²). |
| Ficha tópico 3 | Sempre valide a expressão encontrada substituindo n = 1, n = 2 e n = 3. | Confira a fórmula com n = 1, n = 2 e n = 3. |
| Ficha cuidado | Confirme se a contagem da posição n começa em 1 ou em 0 antes de aplicar a fórmula. | Veja se a posição n começa em 1 ou em 0 antes de usar a fórmula. |
| Quero ler mais, parágrafo 1 | As sequências estão em toda parte: nos juros compostos de um financiamento, no crescimento de populações e até na famosa sequência de Fibonacci (1, 1, 2, 3, 5, 8, 13...), em que cada termo é a soma dos dois anteriores e aparece na natureza em espirais de girassóis e conchas. | Uma sequência famosa é a de Fibonacci: 1, 1, 2, 3, 5, 8, 13... Cada termo, a partir do terceiro, é a soma dos dois anteriores. Esses números costumam aparecer na contagem das espirais do girassol. |
| Quero ler mais, parágrafo 2 | Quando a diferença entre termos vizinhos é sempre a mesma, temos uma progressão aritmética (PA); quando a razão (divisão) entre termos vizinhos é constante, temos uma progressão geométrica (PG). | Quando somamos sempre o mesmo número para chegar ao próximo termo, a sequência é uma progressão aritmética (PA). Quando multiplicamos sempre pelo mesmo número, é uma progressão geométrica (PG). |
