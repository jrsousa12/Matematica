# Lição 9G1.2: Vértices, faces e arestas de prismas e pirâmides

Arquivo: `conteudo-2027/licoes/9G1.2.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Em poliedros convexos vale a Relação de Euler: V + F = A + 2 (vértices, faces, arestas). Prismas têm duas bases paralelas e faces laterais retangulares; pirâmides têm uma base e faces laterais triangulares.

## Tela 2: Exemplo resolvido

**Exemplo 1 — Contando elementos de um prisma.** Quantos vértices (V), faces (F) e arestas (A) tem um prisma de base pentagonal (n = 5)?

1. No prisma de base de n lados: V = 2n, F = n + 2 e A = 3n.
2. Para n = 5: V = 2 × 5 = **10** vértices.
3. F = 5 + 2 = **7** faces (2 pentágonos + 5 retângulos).
4. A = 3 × 5 = **15** arestas. Conferindo Euler: 10 + 7 = 15 + 2 (17 = 17).
5. Resposta: V = 10, F = 7 e A = 15.

## Tela 3: Exemplo resolvido

**Exemplo 2 — Contando elementos de uma pirâmide.** Quantos vértices, faces e arestas tem uma pirâmide de base quadrada (n = 4)?

1. Na pirâmide de base de n lados: V = n + 1, F = n + 1 e A = 2n.
2. Para n = 4: V = 4 + 1 = **5** vértices (4 na base + 1 ápice).
3. F = 4 + 1 = **5** faces (1 base + 4 triângulos laterais).
4. A = 2 × 4 = **8** arestas. Conferindo Euler: 5 + 5 = 8 + 2 (10 = 10).
5. Resposta: V = 5, F = 5 e A = 8.

## Tela 4: Atenção

- **Erro comum:** Esquecer o '+ 2' na Relação de Euler ou confundir o número de lados da base com o total de faces.
- **Jeito certo:** Sempre some + 2 às arestas (V + F = A + 2) e lembre que o prisma tem 2 bases (n + 2 faces) e a pirâmide tem 1 base (n + 1 faces).

## Tela 5: Agora é você

Um poliedro convexo possui 6 faces e 12 arestas. Quantos vértices ele tem?

- Resposta: B
- Dica: Use V + F = A + 2 substituindo F = 6 e A = 12.

## Ficha-resumo (também é a última tela)

- Relação de Euler (poliedros convexos): V + F = A + 2.
- Prisma com base de n lados: V = 2n, F = n + 2, A = 3n.
- Pirâmide com base de n lados: V = n + 1, F = n + 1, A = 2n.

**Exemplo:** Um prisma hexagonal (n = 6) tem quantas arestas? = A = 3 × 6 = 18 arestas (6 em cada base + 6 laterais).

**Cuidado com:** Cilindro, cone e esfera são corpos redondos (não são poliedros), portanto não têm apenas faces planas.
