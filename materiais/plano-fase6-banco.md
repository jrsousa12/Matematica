# Plano da Fase 6 do plano de revisão: aumentar o banco de questões, com o Gemini e com imagens (17 e 18/12/2026)

**Situação: em planejamento, uma decisão por vez.** Nada é programado nem pedido ao Gemini antes do "de acordo".
Papéis: **o Gemini cria as questões e as imagens; o Claude Code mantém os motores, confere e encaixa; o professor aprova.**

## 1. Decisões tomadas

| Nº | Decisão | Data |
| :-: | :--- | :--- |
| 1 | **Imagens feitas pelo gerador de imagens do Gemini** (arquivos de imagem prontos). Os SVG desenhados pelos moldes a partir de dados ficam guardados como ideia futura (`REFERENCIA.md`, "Ideias futuras"); o motor de figuras continua servindo às 3 questões e às lições que já o usam. | 18/12/2026 |
| 2 | **O celular baixa só as imagens dos bimestres já liberados** (app leve; ao liberar um bimestre, as imagens dele descem na próxima vez com internet e passam a funcionar em modo avião; sem imagem, a questão mostra a frase descritiva). | 18/12/2026 |
| 3 | **O Gemini entrega as imagens já em WebP e no padrão visual dos moldes** do nosso motor de figuras (mesmas cores, traço e jeito de rotular), para as imagens novas parecerem da mesma família das figuras que o app já tem. | 18/12/2026 |
| 4 | **Meta de 50 questões por habilidade** (bastante variação). Hoje: 59 habilidades e 1.285 questões; faltam cerca de 1.800 questões novas, umas 120 lotes de 15. | 18/12/2026 |
| 5 | **Ordem: motores, piloto, produção pelo 1º bimestre.** No 1º bimestre, 9N1.5, 9N2.1 e 9N2.3 já passam de 50; faltam cerca de 197 questões em 8 habilidades (9N1.1: 28, 9N1.2: 30, 9N1.7: 27, 9N1.8: 20, 9N1.9: 27, 9N1.4: 26, 9N1.11: 9, 9N2.4: 30). | 18/12/2026 |
| 6 | **O professor traz as questões já revisadas** (produz e revisa com o Gemini). O Claude não pede nova revisão do conteúdo: roda os conferidores (gabarito pela `conta`, estrutura, letras, dificuldade, tipos), confere cada imagem contra o enunciado e devolve **só a lista de problemas** encontrados; sem problemas, aprova e publica no `teste`. A ficha do lote continua sendo gerada, para consulta. | 18/12/2026 |
| 7 | **Piloto na 9N1.7 (Frações e figuras):** quase toda questão pede imagem (pizza, barra, figura dividida); faltam 27 para chegar a 50. | 18/12/2026 |
| 8 | **Lotes (atualizado em 18/12/2026: o professor subiu o lote para 50 questões):** 15 questões no piloto (as outras 12 da 9N1.7 num segundo lote, já com as instruções ajustadas); na produção, um lote por habilidade com tudo o que falta para chegar a 50, até 30. | 18/12/2026 |

## 2. Como a imagem entra no app

- **Campo novo na questão:** `"imagem": {"arquivo": "9G2.4_q016.webp", "descricao": "Triângulo retângulo com catetos de 6 cm e 8 cm e a hipotenusa marcada com x.", "fonte": "gemini"}`.
  A `descricao` é obrigatória: é lida pelo alto-falante e aparece para quem não consegue ver a imagem.
- **Onde ficam:** originais em `conteudo-2027/imagens/<habilidade>/`; o `publicar-conteudo` copia para o app e o painel.
- **Formato:** WebP, até 800 px de largura e por volta de 50 KB cada. O Gemini já entrega em WebP; o nosso motor só confere e, se passar do tamanho, reduz.
- **Na tela:** a imagem fica sempre numa moldura branca (legível no tema escuro e nos 3 visuais), com toque para ampliar.
- **Também aparece em:** Anterior, caderno de erros, resultado do simulado, folha impressa e, no painel, aba Questões e prova impressa.
  O Kahoot pula a questão com imagem, como já faz com figura.

## 3. Cuidados com imagens de IA e como tratar

| Risco | Como tratar |
| :--- | :--- |
| **Número ou letra errado ou borrado** dentro da imagem (o defeito mais comum desses geradores) | Poucos rótulos e grandes; **o Claude abre cada imagem e confere** se cada número e letra batem com o enunciado e o gabarito; o professor aprova vendo a imagem na ficha |
| Desenho fora de proporção que engana (ex.: 30° desenhado como 80°) | Medidas proporcionais; se não der, o enunciado avisa "(figura sem escala)" |
| Peso no celular e modo avião | WebP leve; só baixam as imagens dos bimestres liberados (decisão 2) |
| Folha impressa em preto e branco | Imagem legível em tons de cinza (contorno escuro, sem informação só na cor) |
| Direitos e pessoas | Imagem gerada para o app, `fonte: "gemini"` registrada; sem marcas, logotipos nem rostos de pessoas reais |
| Estilo diferente a cada lote | Padrão dos moldes descrito nas instruções e uma **prancha de referência** com figuras do nosso motor (seção 5) |

## 4. O que muda nos motores (antes de pedir ao Gemini)

| Passo | Motor | O que faz |
| :-: | :--- | :--- |
| 6.1a | Formato e conferidor | Campo `imagem` aceito no formato 2027: o arquivo existe, é WebP, está no tamanho e tem `descricao`. "Na figura" sem imagem vira FALHA. |
| 6.1b | Receber imagens (novo) | Pega a pasta de imagens do Gemini, liga cada uma à sua questão pelo nome, confere que é WebP, reduz se passar do tamanho e recusa arquivo corrompido, pequeno demais ou sem questão. |
| 6.1b2 | Prancha de referência (novo) | Gera, com o motor de figuras, uma folha com exemplos de cada molde (triângulo, ângulos, reta numérica, gráficos, sólidos...) em imagem, para anexar ao pedido do Gemini como modelo de estilo. |
| 6.1c | Publicar | Copia as imagens para o app e o painel; o conferidor de versões acusa cópia velha. |
| 6.1d | Modo avião | Cache próprio das imagens, num arquivo separado (o `sw.js` está com 275 linhas): guarda as imagens de cada bimestre quando ele é liberado; sem aviso ao aluno, só baixa. |
| 6.1e | Telas | A questão mostra a imagem com toque para ampliar; as outras telas e o painel também (seção 2). |
| 6.1f | Ficha do lote | A ficha para o professor mostra cada imagem ao lado da questão, com a conferência do Claude anotada ("rótulos conferidos"). |
| 6.1g | Testes | Unitários do formato e do motor de imagens; ponta a ponta da questão com imagem, offline incluído. |

Cada passo tem teste (regra dos 100%) e vai primeiro para o `teste`.

## 5. Instruções ao Gemini (rascunho antigo, em WebP; **a versão valendo, em SVG, está em `materiais/para-gemini/LEIA.md` desde 18/12/2026**)

> **Você é o autor das questões e das imagens do app de Matemática do 9º ano.** O professor aprova; o Claude Code confere e encaixa.
>
> **Questões**
> 1. **Uma habilidade por vez.** Leia só: o pedido `materiais/pedidos-gemini/<habilidade>.md`, a lista
>    `materiais/para-gemini/LEIA.md` e 3 questões parecidas em `conteudo-2027/questoes/`.
> 2. **Entregue o JSON** no formato do pedido, com o número de questões pedido.
> 3. **Tipos:** cerca de 70% múltipla escolha, numérica e V/F, e 30% dos tipos novos (análise do erro e cálculo guiado primeiro).
> 4. **Dificuldade:** 8 fáceis, 4 médias e 3 difíceis a cada 15. **Letra certa** variando entre A, B, C e D.
> 5. **Cada alternativa errada tem o seu motivo** e a questão tem `conta` sempre que a resposta for um número.
> 6. **Português simples, para 14 anos, sem emojis**, situações do dia a dia brasileiro, sem marcas.
>
> **Imagens**
> 7. **Geometria e medidas: pelo menos metade das questões com imagem**; estatística com gráfico: o gráfico vem na imagem.
> 8. **Cada questão tem o código dado no pedido** (ex.: `9G2.4-L1-07`) e segue o que a tabela do pedido diz para
>    esse código (tipo, dificuldade, letra certa, com ou sem imagem). No JSON, o campo `"codigo"`; a imagem tem o nome
>    do código (`9G2.4-L1-07.webp`) e o campo `"imagem": {"arquivo": "9G2.4-L1-07.webp", "descricao": "uma frase que diz
>    o que a imagem mostra"}`. (Decisão A de `plano-fase6-motores.md`.)
> 9. **Siga o padrão dos moldes do app** (veja a prancha de referência anexa): fundo branco liso (#ffffff); traço
>    principal em tinta quase preta (#1a1f36), com 2 a 3 px, linhas retas e limpas, sem efeito de mão livre; destaque
>    em azul (#2a52be), preenchimento em azul claro (#9db4f0) ou bem claro (#e3e9fb), linha de grade em cinza azulado
>    (#c9d1e3) e alerta em laranja-escuro (#c2410c); em gráfico com várias séries, nesta ordem: #2a52be, #c2410c,
>    #1e7a46, #6b3fc4, #8a6a00, #0e7490. Rótulos em letra simples sem serifa, tamanho bem legível, na cor do traço;
>    ângulo reto com o quadradinho; pontos marcados com bolinha cheia. Sem sombra, sem 3D (exceto sólidos), sem textura,
>    sem marca d'água, sem texto além dos rótulos. Legível em preto e branco.
> 9b. **Arquivo:** WebP, de 300 a 800 px de largura, por volta de 80 KB, quadrado ou paisagem.
> 10. **Rótulos:** só os necessários (letras dos vértices, medidas, x), grandes e nítidos. **Confira cada número e letra
>     da imagem antes de entregar**: precisa ser igual ao enunciado. Medidas proporcionais ou o enunciado diz "(figura sem escala)".
> 11. A imagem **não entrega a resposta** (não escreva o valor de x nela) e o enunciado não repete o que a imagem já mostra.
>     Nunca escreva "na figura" sem imagem.
> 12. **Entrega:** um arquivo compactado com o JSON e a pasta de imagens, chamado `<habilidade>-lote-N.zip`.

## 6. Produção, depois dos motores

| Passo | O que | Quem |
| :-: | :--- | :--- |
| 6.4 | **Piloto:** uma habilidade do 1º bimestre que use imagem, um lote, com a ficha mostrando as imagens | Professor e Gemini criam e revisam, Claude confere e encaixa |
| 6.5 | Ajustar as instruções com o que o piloto mostrou | Claude + professor |
| 6.6 | Produção por bimestre, na ordem do calendário (1º bimestre primeiro), um lote por habilidade | Professor e Gemini → Claude confere → `teste` |
| 6.7 | Imagens nas questões que já existem (prioridades da Fase 5: gráficos de 9E1.2, 9E2.1 e 9E2.2; Tales e semelhança; planificações) | Gemini → Claude → professor |

## 7. Próximo passo

Planejamento concluído (8 decisões, 18/12/2026). **Plano detalhado dos motores escrito em `plano-fase6-motores.md`** (arquivos, testes e
ordem), validado pelo professor em 18/12/2026 (decisões A a E). Motores prontos (6.1a a 6.1g, 18/12/2026); o rascunho de instruções virou
`materiais/para-gemini/LEIA.md`, com a prancha de referência anexa. **Próximo: 6.4, piloto na 9N1.7.**
