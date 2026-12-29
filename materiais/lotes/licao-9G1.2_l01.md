# Lição 9G1.2: Vértices, faces e arestas de prismas e pirâmides

Arquivo: `conteudo-2027/rascunho/licao-9G1.2.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Prismas têm duas bases iguais e paralelas. Pirâmides têm uma base e um vértice fora dela. Nos poliedros convexos vale a Relação de Euler: V + F = A + 2, com vértices (V), faces (F) e arestas (A).

## Tela 2: Exemplo resolvido

**Exemplo 1 — Contando elementos de um prisma.** Quantos vértices (V), faces (F) e arestas (A) tem um prisma de base pentagonal (n = 5)?

1. Pense nas duas bases. Se cada base tem n lados, V = 2n, F = n + 2 e A = 3n. Aqui, n = 5.
2. São 5 vértices em cada base: V = 2 × 5 = **10** vértices.
3. São 5 faces laterais e 2 bases: F = 5 + 2 = **7** faces.
4. São 5 arestas em cada base e 5 laterais: A = 3 × 5 = **15** arestas. Confira com Euler: 10 + 7 = 15 + 2.
5. Resposta: V = 10, F = 7 e A = 15.

## Tela 3: Exemplo resolvido

**Exemplo 2 — Contando elementos de uma pirâmide.** Quantos vértices, faces e arestas tem uma pirâmide de base quadrada (n = 4)?

1. Agora há uma base só. Se ela tem n lados, V = n + 1, F = n + 1 e A = 2n. Aqui, n = 4.
2. São 4 vértices na base e 1 no topo: V = 4 + 1 = **5** vértices.
3. São 4 triângulos e 1 base: F = 4 + 1 = **5** faces.
4. São 4 arestas na base e 4 que sobem até o topo: A = 2 × 4 = **8** arestas. Confira com Euler: 5 + 5 = 8 + 2.
5. Resposta: V = 5, F = 5 e A = 8.

## Tela 4: Atenção

- **Erro comum:** Esquecer o + 2 na Relação de Euler, ou contar só as faces laterais e esquecer as bases.
- **Jeito certo:** Use V + F = A + 2. E conte também as bases: o prisma tem duas (n + 2 faces), e a pirâmide tem uma (n + 1 faces).

## Tela 5: Agora é você

Um poliedro convexo possui 6 faces e 12 arestas. Quantos vértices ele tem?

- Resposta: B
- Dica: Pense comigo: na Relação de Euler, V + F = A + 2, que letras você já conhece? Quanto dá A + 2?

## Ficha-resumo (também é a última tela)

- Relação de Euler, para poliedros convexos: V + F = A + 2.
- Prisma com base de n lados: V = 2n, F = n + 2, A = 3n.
- Pirâmide com base de n lados: V = n + 1, F = n + 1, A = 2n.

**Exemplo:** Um prisma hexagonal (n = 6) tem quantas arestas? = A = 3 × 6 = 18 arestas (6 em cada base + 6 laterais).

**Cuidado com:** Cilindro, cone e esfera têm partes curvas. São corpos redondos, e não poliedros.
