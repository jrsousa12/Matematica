# Lição 9G2.1: Deslocamento em mapas e plantas

Arquivo: `conteudo-2027/licoes/9G2.1.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Para descrever trajetos em mapas, plantas e malhas quadriculadas, combinamos referências de direção (norte/sul/leste/oeste ou esquerda/direita/frente) com a escala do desenho.

## Tela 2: Exemplo resolvido

**Exemplo 1 — Trajeto com giros de 90°.** Partindo da origem (0, 0) voltado para o Leste (+x), um robô anda 4 casas, gira 90° à esquerda e anda 3 casas. Onde ele para?

1. Andando 4 casas para o Leste (+x), ele chega a (4, **0**).
2. Girar 90° à esquerda de quem olha para o Leste aponta para o Norte (**+y**).
3. Andando 3 casas para o Norte, soma 3 em y: (4, **3**).
4. Resposta: O robô para no ponto (4, 3).

## Tela 3: Exemplo resolvido

**Exemplo 2 — Deslocamento real pela escala.** Em uma planta na escala 1 : 500, um corredor mede 3 cm de comprimento. Quantos metros ele mede na realidade?

1. Na escala 1 : 500, cada 1 cm no desenho vale **500** cm na realidade.
2. Multiplicamos: 3 × 500 = **1 500** cm.
3. Convertendo para metros (dividindo por 100): 1 500 ÷ 100 = **15** m.
4. Resposta: O corredor mede 15 m na realidade.

## Tela 4: Atenção

- **Erro comum:** Confundir esquerda/direita do observador no mapa com a esquerda/direita da folha quando o personagem está virado para o Sul ou Oeste.
- **Jeito certo:** Sempre imagine o sentido em que a pessoa ou veículo está caminhando antes de decidir o que é virar à esquerda ou à direita.

## Tela 5: Agora é você

Uma pessoa caminha 6 quarteirões para o Leste e depois 8 quarteirões para o Norte. Se cada quarteirão mede 100 m, qual é a distância em linha reta do ponto inicial até o ponto final?

- Resposta: A
- Dica: Leste e Norte são perpendiculares (90°); use Pitágoras nos catetos 600 m e 800 m.

## Ficha-resumo (também é a última tela)

- Rosa dos ventos: Norte (cima, +y), Sul (baixo, −y), Leste (direita, +x), Oeste (esquerda, −x).
- Giro de 90° à esquerda no sentido anti-horário: Norte → Oeste → Sul → Leste → Norte.
- Escala 1 : E significa que 1 unidade no mapa equivale a E unidades reais.
- Deslocamentos perpendiculares têm distância direta dada por Pitágoras.

**Exemplo:** Quem olha para o Sul e vira 90° à direita passa a olhar para qual direção? = Para o Oeste (sentido horário a partir do Sul).

**Cuidado com:** Distância percorrida no trajeto (soma dos trechos) é diferente do deslocamento em linha reta.
