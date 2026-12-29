# Lição 9G2.1: Deslocamento em mapas e plantas

Arquivo: `conteudo-2027/rascunho/licao-9G2.1.json`. Números entre ** ** aparecem destacados na cor do bimestre.

## Tela 1: Ideia

Para explicar um caminho, diga a direção e quanto andar. A direção pode ser norte, sul, leste e oeste, ou direita e esquerda. A distância real você acha com a escala do mapa.

## Tela 2: Exemplo resolvido

**Exemplo 1 — Trajeto com giros de 90°.** Partindo da origem (0, 0) voltado para o Leste (+x), um robô anda 4 casas, gira 90° à esquerda e anda 3 casas. Onde ele para?

1. O robô olha para o Leste, que é a direita do plano. Ao andar 4 casas, só o x aumenta: ele chega a (4, **0**).
2. Imagine que você é o robô. Olhando para o Leste, a sua esquerda é o Norte, para cima: **+y**.
3. Agora ele anda 3 casas para o Norte, e só o y aumenta: (4, **3**).
4. Resposta: o robô para no ponto (4, 3).

## Tela 3: Exemplo resolvido

**Exemplo 2 — Deslocamento real pela escala.** Em uma planta na escala 1 : 500, um corredor mede 3 cm de comprimento. Quantos metros ele mede na realidade?

1. A escala 1 : 500 diz que cada 1 cm do desenho vale **500** cm na realidade.
2. São 3 cm no desenho, então multiplique: 3 × 500 = **1 500** cm.
3. Cada metro tem 100 cm, então divida por 100: 1 500 ÷ 100 = **15** m.
4. Resposta: o corredor mede 15 m na realidade.

## Tela 4: Atenção

- **Erro comum:** Usar a sua esquerda e a sua direita quando a pessoa do mapa está virada para outro lado.
- **Jeito certo:** Imagine que você está no lugar da pessoa, olhando para onde ela olha. Quem anda para o Sul tem o Leste à esquerda e o Oeste à direita.

## Tela 5: Agora é você

Uma pessoa caminha 6 quarteirões para o Leste e depois 8 quarteirões para o Norte. Se cada quarteirão mede 100 m, qual é a distância em linha reta do ponto inicial até o ponto final?

- Resposta: A
- Dica: Pense comigo: que ângulo formam o caminho para o Leste e o caminho para o Norte? Que teorema dá para usar nesse triângulo?

## Ficha-resumo (também é a última tela)

- Norte: para cima (+y). Sul: para baixo (−y). Leste: para a direita (+x). Oeste: para a esquerda (−x).
- Virando sempre 90° à esquerda: Norte → Oeste → Sul → Leste → Norte.
- Escala 1 : E: cada 1 unidade do mapa vale E unidades na realidade.
- Se os dois caminhos formam 90°, a distância em linha reta sai pelo Teorema de Pitágoras.

**Exemplo:** Quem olha para o Sul e vira 90° à direita passa a olhar para qual direção? = Para o Oeste (sentido horário a partir do Sul).

**Cuidado com:** A distância que a pessoa anda pelas ruas não é a mesma que a distância em linha reta.
