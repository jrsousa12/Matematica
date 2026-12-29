# Revisão dos textos: lição da 9G2.1 (antes e depois)

Só os textos mudam. Números destacados, contas, enunciados, respostas e figuras são os mesmos.

## 9G2.1_l01: Deslocamento em mapas e plantas

| Onde | Antes | Depois |
| :--- | :--- | :--- |
| Tela 1 texto | Para descrever trajetos em mapas, plantas e malhas quadriculadas, combinamos referências de direção (norte/sul/leste/oeste ou esquerda/direita/frente) com a escala do desenho. | Para explicar um caminho, diga a direção e quanto andar. A direção pode ser norte, sul, leste e oeste, ou direita e esquerda. A distância real você acha com a escala do mapa. |
| Tela 2 passo 1 | Andando 4 casas para o Leste (+x), ele chega a (4, 0). | O robô olha para o Leste, que é a direita do plano. Ao andar 4 casas, só o x aumenta: ele chega a (4, 0). |
| Tela 2 passo 2 | Girar 90° à esquerda de quem olha para o Leste aponta para o Norte (+y). | Imagine que você é o robô. Olhando para o Leste, a sua esquerda é o Norte, para cima: +y. |
| Tela 2 passo 3 | Andando 3 casas para o Norte, soma 3 em y: (4, 3). | Agora ele anda 3 casas para o Norte, e só o y aumenta: (4, 3). |
| Tela 2 passo 4 | Resposta: O robô para no ponto (4, 3). | Resposta: o robô para no ponto (4, 3). |
| Tela 3 passo 1 | Na escala 1 : 500, cada 1 cm no desenho vale 500 cm na realidade. | A escala 1 : 500 diz que cada 1 cm do desenho vale 500 cm na realidade. |
| Tela 3 passo 2 | Multiplicamos: 3 × 500 = 1 500 cm. | São 3 cm no desenho, então multiplique: 3 × 500 = 1 500 cm. |
| Tela 3 passo 3 | Convertendo para metros (dividindo por 100): 1 500 ÷ 100 = 15 m. | Cada metro tem 100 cm, então divida por 100: 1 500 ÷ 100 = 15 m. |
| Tela 3 passo 4 | Resposta: O corredor mede 15 m na realidade. | Resposta: o corredor mede 15 m na realidade. |
| Tela 4 erro comum | Confundir esquerda/direita do observador no mapa com a esquerda/direita da folha quando o personagem está virado para o Sul ou Oeste. | Usar a sua esquerda e a sua direita quando a pessoa do mapa está virada para outro lado. |
| Tela 4 jeito certo | Sempre imagine o sentido em que a pessoa ou veículo está caminhando antes de decidir o que é virar à esquerda ou à direita. | Imagine que você está no lugar da pessoa, olhando para onde ela olha. Quem anda para o Sul tem o Leste à esquerda e o Oeste à direita. |
| Tela 5 ao acertar | Correto! Os deslocamentos formam 90° (600 m e 800 m). Por Pitágoras: √(600² + 800²) = 1 000 m. | Isso mesmo! Os caminhos de 600 m e 800 m formam 90°: √(600² + 800²) = 1 000 m. |
| Tela 5 ao errar | A resposta certa é 1 000 m (triângulo 6-8-10 multiplicado por 100 m). | A pessoa andou 600 m para o Leste e 800 m para o Norte, formando 90°. Use o Teorema de Pitágoras: √(600² + 800²) = √1 000 000 = 1 000 m. |
| Tela 5 alternativa B | 1 400 m é a distância caminhada pelas ruas (600 + 800), não em linha reta. | O 1 400 é 600 + 800, a distância que a pessoa andou pelas ruas. Em linha reta, é menos. |
| Tela 5 alternativa C | 200 m é a diferença 800 − 600. | O 200 é 800 − 600. Os dois caminhos são catetos, então use o Teorema de Pitágoras. |
| Tela 5 alternativa D | 800 m é apenas o trecho para o Norte. | O 800 é só o caminho para o Norte. A pessoa também andou para o Leste. |
| Tela 5 dica | Leste e Norte são perpendiculares (90°); use Pitágoras nos catetos 600 m e 800 m. | Pense comigo: que ângulo formam o caminho para o Leste e o caminho para o Norte? Que teorema dá para usar nesse triângulo? |
| Ficha tópico 1 | Rosa dos ventos: Norte (cima, +y), Sul (baixo, −y), Leste (direita, +x), Oeste (esquerda, −x). | Norte: para cima (+y). Sul: para baixo (−y). Leste: para a direita (+x). Oeste: para a esquerda (−x). |
| Ficha tópico 2 | Giro de 90° à esquerda no sentido anti-horário: Norte → Oeste → Sul → Leste → Norte. | Virando sempre 90° à esquerda: Norte → Oeste → Sul → Leste → Norte. |
| Ficha tópico 3 | Escala 1 : E significa que 1 unidade no mapa equivale a E unidades reais. | Escala 1 : E: cada 1 unidade do mapa vale E unidades na realidade. |
| Ficha tópico 4 | Deslocamentos perpendiculares têm distância direta dada por Pitágoras. | Se os dois caminhos formam 90°, a distância em linha reta sai pelo Teorema de Pitágoras. |
| Ficha cuidado | Distância percorrida no trajeto (soma dos trechos) é diferente do deslocamento em linha reta. | A distância que a pessoa anda pelas ruas não é a mesma que a distância em linha reta. |
| Quero ler mais, parágrafo 1 | Em mapas rodoviários e plantas baixas, a legenda com escala numérica (1 : 10 000) ou escala gráfica garante que qualquer pessoa consiga estimar tempos de caminhada e dimensões reais. | Com a escala, você calcula uma distância antes de sair de casa. Em um mapa de 1 : 10 000, cada 1 cm vale 10 000 cm, ou 100 m. Um caminho de 5 cm no mapa tem 500 m. |
| Quero ler mais, parágrafo 2 | Na programação de robótica e jogos, comandos relativos ('avance 3, gire 90° à direita') precisam ser traduzidos para coordenadas absolutas (x, y) a cada movimento. | Ao programar um robô, você pode dizer “ande 3 e vire à direita”. Para saber onde ele está, o programa guarda o ponto (x, y) e o lado para onde ele olha, e atualiza os dois a cada ordem. |
