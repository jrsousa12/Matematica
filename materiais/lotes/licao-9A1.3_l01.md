# Lição 9A1.3: Padrão de sequências numéricas e figurais

Arquivo: `conteudo-2027/rascunho/licao-9A1.3.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Uma sequência segue uma regra. Você pode descobrir como passar de um termo para o próximo ou achar o termo geral, fórmula que calcula qualquer termo pela posição n. Olhe as bolinhas: quantas entram em cada nova figura?

*Figura (sequencia):* Sequência de bolinhas em triângulo com 1, 3 e 6, e a próxima figura em branco.

## Tela 2: Exemplo resolvido

**Exemplo 1 — Encontrando a lei de formação.** Observe a sequência: 5, 9, 13, 17, ... Qual é o 10º termo?

1. Veja quanto aumenta de um termo para o outro: 9 − 5 = 4 e 13 − 9 = 4. Somamos sempre **4**.
2. Compare cada termo com 4 vezes a posição dele: na posição 1, 5 = 4·1 + 1; na posição 2, 9 = 4·2 + 1.
3. Então o termo da posição n é aₙ = **4n + 1**.
4. Para o 10º termo, troque n por 10: 4·10 + 1 = **41**. Resposta: 41.

## Tela 3: Exemplo resolvido

**Exemplo 2 — Sequência de figuras com palitos.** Um quadrado usa 4 palitos; dois quadrados lado a lado usam 7 palitos; três usam 10. Quantos palitos usam n quadrados?

1. De 4 para 7 e de 7 para 10, cada novo quadrado acrescenta **3** palitos, porque aproveita um lado do anterior.
2. Pense em 1 palito no começo e mais 3 para cada quadrado: 1 + **3n**.
3. Resposta: 3n + 1 palitos. Confira com n = 3: 3·3 + 1 = 10.

## Tela 4: Atenção

- **Erro comum:** Achar que o 10º termo de 5, 9, 13, ... é 10 × 4 = 40, porque a sequência aumenta de 4 em 4.
- **Jeito certo:** Falta acertar o começo: com n = 1, 4n dá 4, mas o primeiro termo é 5. Por isso a fórmula é 4n + 1. Teste sempre com n = 1 e n = 2.

## Tela 5: Agora é você

Qual expressão representa o termo geral da sequência 3, 6, 11, 18, 27, ... em função da posição n (para n = 1, 2, 3, ...)?

- Resposta: C
- Dica: Pense comigo: escreva os quadrados 1, 4, 9, 16 e 25 embaixo dos termos. Quanto falta de um para o outro?

## Ficha-resumo (também é a última tela)

- Veja a diferença entre termos vizinhos. Se ela for sempre a mesma, chamada r, a fórmula começa com r·n.
- Se a diferença mudar, teste multiplicações ou os quadrados das posições (n²).
- Confira a fórmula com n = 1, n = 2 e n = 3.

**Exemplo:** Qual é o 8º termo de 2, 5, 8, 11, ...? = Termo geral 3n − 1 → 3·8 − 1 = 23.

**Cuidado com:** Veja se a posição n começa em 1 ou em 0 antes de usar a fórmula.
