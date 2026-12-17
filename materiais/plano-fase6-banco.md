# Plano da Fase 6 do plano de revisão: aumentar o banco de questões, com o Gemini e com figuras (17/12/2026)

**Situação: rascunho para o professor decidir, um passo por vez.** Nada é programado nem pedido ao Gemini antes do "de acordo".
Papéis: **o Gemini cria as questões; o Claude Code mantém os motores, confere e encaixa; o professor aprova.**

## 1. Imagens das questões: estáticas ou SVG?

**Recomendação: SVG desenhado pelos nossos moldes a partir de dados.** O Gemini não desenha nada: ele escreve os
**dados** da figura (ex.: `{"molde": "pitagoras", "dados": {"a": 3, "b": 4}}`) e o app desenha na hora.

| | Imagem estática (PNG/JPG) | SVG escrito pelo Gemini | **SVG pelo molde, a partir de dados** |
| :--- | :--- | :--- | :--- |
| Quem desenha | alguém, fora do app | o Gemini, ponto a ponto | o nosso motor (`js/figuras/`, 25 moldes) |
| Tamanho | pesado (50 a 300 KB cada; 300 figuras = vários MB no celular) | leve | o menor: só os números |
| Tela de celular ampliada | fica borrada | nítida | nítida |
| Tema escuro e os 3 visuais | não muda de cor | só se o Gemini acertar as cores | muda sozinho (cores por variável) |
| Voz (alto-falante) | precisa descrever à mão | precisa descrever à mão | o molde escreve a descrição |
| Conferir a matemática | impossível (é só uma imagem) | muito difícil | **o conferidor confere os dados** (triângulo existe, ângulos somam 180°, medida em escala) |
| Erro comum | figura não bate com o texto | desenho torto, texto fora da figura | recusado antes de chegar ao professor |
| Mudar um número | refazer a imagem | refazer o desenho | trocar um número |

Imagem estática só faria sentido para **foto de objeto real** (ex.: uma caixa de leite para volume), e mesmo assim
pesa e não se confere. Fica fora por enquanto; se um dia for preciso, entra como caso à parte, com aprovação.

## 2. O que muda nos motores (antes de pedir ao Gemini)

| Passo | Motor | O que faz | Por quê |
| :-: | :--- | :--- | :--- |
| 6.1a | Pedido ao Gemini (`gerar-pedido-ia.mjs`) | Cada pedido traz os moldes daquela habilidade, com os campos e um exemplo de dados pronto para copiar, e quantas questões devem ter figura | Sem isso, o Gemini não sabe que pode pôr figura (no lote de 720, nenhuma tinha) |
| 6.1b | Conferência cruzada figura × gabarito | Quando o molde sabe calcular, o conferidor compara o valor da figura com a resposta certa. Hoje já calculam o plano cartesiano (distância, ponto médio), os sólidos (vértices, faces, arestas), a planificação e a balança; neste passo ganham o cálculo os moldes de Pitágoras, triângulo, paralelas e Tales | Pega a questão em que a figura mostra 3 e 4 mas o gabarito diz 6 |
| 6.1c | "Na figura" sem figura vira FALHA | Enunciado com "na figura", "observe o desenho", "no gráfico" e sem `figura` é recusado | Hoje é só orientação; vira regra do conferidor |
| 6.1d | Ficha visual do lote | Além da ficha em texto, uma página com cada questão **já desenhada** (claro e escuro), para o professor revisar no celular | O professor precisa ver a figura, não ler os números |
| 6.2 | Moldes novos para geometria | A conferir um por um: **vistas** de cubos empilhados (9G1.3), **triângulo retângulo com altura e projeções** (9G2.4, relações métricas), **quadriláteros com medidas** (trapézio, paralelogramo; 9G1.6, 9M2.2, 9M2.3), **figura composta** para área (9M2.3) | Os 25 moldes de hoje cobrem quase tudo, mas faltam esses padrões |

Cada passo tem teste (regra dos 100%) e vai primeiro para o `teste`.

## 3. Instruções ao Gemini (rascunho; vira `materiais/para-gemini/FASE6-QUESTOES.md` no passo 6.3)

> **Você é o autor das questões do app de Matemática do 9º ano.** O professor aprova; o Claude Code confere e encaixa.
>
> 1. **Uma habilidade por vez.** Leia só: o pedido `materiais/pedidos-gemini/<habilidade>.md`, a lista
>    `materiais/para-gemini/LEIA-AQUI-ANTES-DE-PRODUZIR-QUESTOES.md` e 3 questões parecidas em `conteudo-2027/questoes/`.
> 2. **Entregue só o JSON**, no formato do pedido, com o número de questões pedido (lote de 15 a 20).
> 3. **Figuras:** nunca desenhe, nunca escreva SVG, nunca use imagem. Escreva o campo `figura` com um **molde da lista do
>    pedido** e os dados dele: `"figura": {"molde": "...", "dados": {...}, "descricao": "..."}`. A `descricao` diz em uma
>    frase o que a figura mostra (é lida em voz alta). Se nenhum molde serve, **não invente**: escreva a questão sem figura
>    e anote no fim "molde que faltou: ...".
> 4. **A figura e o texto precisam bater:** todo número da figura que o aluno usa aparece igual na resposta e na explicação.
>    Não repita no enunciado o que a figura já mostra (o aluno precisa olhar a figura). Nunca escreva "na figura" sem `figura`.
> 5. **Geometria e medidas: pelo menos metade das questões com figura**; estatística com gráfico: o gráfico vem na
>    `figura`, não descrito no texto.
> 6. **Tipos de questão:** cerca de 70% múltipla escolha, numérica e V/F, e 30% dos tipos novos (análise do erro e cálculo
>    guiado primeiro), como o pedido indicar.
> 7. **Dificuldade:** 5 fáceis, 6 médias e 4 difíceis a cada 15. **Letra certa** variando entre A, B, C e D.
> 8. **Cada alternativa errada tem o seu motivo** (o erro que o aluno cometeu para chegar nela) e a questão tem `conta`
>    sempre que a resposta for um número.
> 9. **Português simples, para 14 anos, sem emojis**, situações do dia a dia brasileiro, nunca nomes de marcas.
> 10. **Antes de entregar, refaça cada conta** e confira a lista do LEIA-AQUI. Devolva o arquivo como `<habilidade>-lote-N.json`.

## 4. Produção, depois dos motores

| Passo | O que | Quem |
| :-: | :--- | :--- |
| 6.4 | **Piloto:** uma habilidade de geometria (sugestão: 9G2.4, Pitágoras), 15 questões, com a ficha visual | Gemini cria, Claude confere, professor aprova |
| 6.5 | Ajustar as instruções com o que o piloto mostrou | Claude + professor |
| 6.6 | Produção por bimestre, na ordem do calendário, um lote por habilidade | Gemini → Claude → professor |
| 6.7 | Figuras nas questões que já existem (prioridades da Fase 5: gráficos de 9E1.2, 9E2.1 e 9E2.2; Tales e semelhança; planificações) | Gemini escreve os dados, Claude confere |

## 5. Decisões do professor (uma por vez)

1. **Formato das imagens:** SVG pelo molde, a partir de dados (recomendado)?
2. **Meta de questões por habilidade:** hoje 48 habilidades têm 15. Sugestão: **30 por habilidade** (+15 em cada, cerca de
   720 questões para revisar ao longo do ano), e não 50 (cerca de 1.700 para revisar).
3. **Ordem dos passos:** primeiro os motores (6.1 e 6.2), depois o piloto (6.4)?
4. **Habilidade do piloto:** 9G2.4 (Pitágoras)?
5. **Tamanho do lote:** 15 questões por vez (mais fácil de revisar) ou 20?
