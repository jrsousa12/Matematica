# Lição 9A1.3: Padrão de sequências numéricas e figurais

Arquivo: `conteudo-2027/licoes/9A1.3.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Identificar o padrão de uma sequência é descobrir a regra que gera o próximo termo (lei recursiva) ou que calcula qualquer termo direto pela sua posição n (termo geral).

## Tela 2: Exemplo resolvido

**Exemplo 1 — Encontrando a lei de formação.** Observe a sequência: 5, 9, 13, 17, ... Qual é o 10º termo?

1. De um termo para o seguinte, somamos sempre **4** unidades.
2. Na posição n = 1 temos 5 = 4·1 + 1; na posição n = 2 temos 9 = 4·2 + 1.
3. A fórmula do termo na posição n é aₙ = **4n + 1**.
4. Resposta: Para n = 10, temos 4·10 + 1 = **41**.

## Tela 3: Exemplo resolvido

**Exemplo 2 — Sequência de figuras com palitos.** Um quadrado usa 4 palitos; dois quadrados lado a lado usam 7 palitos; três usam 10. Quantos palitos usam n quadrados?

1. Cada novo quadrado acrescenta **3** palitos ao anterior.
2. Fica 1 palito inicial fixo mais 3 palitos por quadrado: 1 + **3n**.
3. Resposta: A expressão é 3n + 1 (para n = 5, são 16 palitos).

## Tela 4: Atenção

- **Erro comum:** Achar que o 10º termo de 5, 9, 13, ... é 10 × 4 = 40, esquecendo de ajustar o ponto de partida.
- **Jeito certo:** Sempre teste sua fórmula nos primeiros termos (n = 1 e n = 2) para conferir se o valor inicial bate.

## Tela 5: Agora é você

Qual expressão representa o termo geral da sequência 3, 6, 11, 18, 27, ... em função da posição n (para n = 1, 2, 3, ...)?

- Resposta: C
- Dica: Compare cada termo com os quadrados perfeitos (1, 4, 9, 16, 25...).

## Ficha-resumo (também é a última tela)

- Verifique primeiro a diferença entre termos consecutivos: se for constante (r), a fórmula tem r·n.
- Se a diferença não for constante, teste multiplicações (razão), quadrados (n²) ou somas alternadas.
- Sempre valide a expressão encontrada substituindo n = 1, n = 2 e n = 3.

**Exemplo:** Qual é o 8º termo de 2, 5, 8, 11, ...? = Termo geral 3n − 1 → 3·8 − 1 = 23.

**Cuidado com:** Confirme se a contagem da posição n começa em 1 ou em 0 antes de aplicar a fórmula.
