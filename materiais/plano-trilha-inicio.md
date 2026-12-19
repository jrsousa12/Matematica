# Plano da Início em trilha com stories (pegada Duolingo)

Pedido do professor em 19/12/2026, depois de ver a Início da P3c (fileira de cartões): "Não gostei, vamos voltar a pegada mais Duolingo". Prancha aprovada: `materiais/pranchas-trilha/trilha.html` (abrir no navegador, as estrelas piscam) e `trilha.png`. Escolhas do professor: **trilha de habilidades na Início, céu mantido no resto do app** (o Mapa continua em constelação); **compacta, em S, com as estrelas do fundo brilhando**; **itens ao estilo story do Instagram**.

## O que a tela faz

De cima para baixo, no celular:
1. **Barra de cima (já existe):** título, nível e moedas.
2. **Fileira de stories** (novo): bolinhas redondas com anel, rolando para o lado. Cada uma é um assunto do dia.
3. **Faixa verde do bimestre** ("1º bimestre · Unidade 1"), como na prancha.
4. **Trilha em S:** uma bolinha por habilidade, com o nome ao lado. Estados: **feita** (amarela, visto; ouro quando a medalha é de ouro), **de agora** (verde, estrela, anel, balão "COMEÇAR" pulando e o tatu-bola ao lado), **aberta sem prática** (azul-clara, contorno), **fechada** (cinza, cadeado), **chefão** (vermelha, no fim do bimestre, só quando liberado).
5. **Estrelas do fundo** piscando (a mesma camada do céu que o app já tem; param no modo leve e em "reduzir movimento").

Saem da Início: a lousa roxa, a mini-constelação, o botão "Continuar" da lousa e a fileira "Para hoje" (P3b e P3c). O que eles faziam passa para a trilha (o balão da bolinha de agora faz o papel do "Continuar") e para os stories.

## Stories

**O que é:** a bolinha mostra um ícone e um rótulo curto embaixo. Tocar abre um visor em tela cheia, com barrinhas de progresso no topo (uma por slide), avanço sozinho a cada ~6 s, toque na direita avança, toque na esquerda volta, segurar pausa, deslizar para baixo ou "X" fecha, Esc e setas no computador. O anel é colorido enquanto não foi visto e cinza depois; **o que pede ação (exportar, tarefa do professor, chefão) tem o anel vermelho e vai primeiro**.

**Lista (cada um com 1 a 3 slides; só aparece quando faz sentido):**

| Story | Slides | Ação no fim |
| :--- | :--- | :--- |
| Desafio diário | a pergunta do dia e o prêmio (+15 XP) | "Aceitar desafio" |
| Chefão do bimestre | o que é, meta de 12 de 15, troféu | "Enfrentar chefão" |
| Diagnóstica | para que serve, 15 minutos | "Fazer a diagnóstica" |
| Tarefa do professor | título e recado | "Praticar <habilidade>" |
| Hora de exportar | há quantos dias, como entregar | "Exportar agora" |
| Prova chegando | contagem e plano da véspera (hoje `cardProva`) | abre o plano |
| Mini-simulado | 10 questões, +20 XP | "Fazer o mini-simulado" (só quando liberado) |
| Sua semana | dias de estudo, questões e % de acerto | nenhuma |
| Curiosidade do dia | o texto (hoje `cardCuriosidade`) e "Quero ler mais" | abre o texto |
| Instale o app | como instalar (a dispensa de 7 dias que já existe vale) | "Agora não" |
| Visual novo (só no teste) | aviso do Caderno e Arquipélago | "Conhecer" |

O story do **mascote** (frase do momento, dica) entra na P4, junto com a escolha do mascote. Hoje a saudação "Bom dia, Nome!" sai da tela; a frase vira o primeiro slide do story do mascote na P4 (até lá, só o tatu ao lado da bolinha de agora).

**Visto:** guardado por dia (volta tudo ao normal no dia seguinte), na preferência `stories_vistos` do aparelho, com a chave de `js/util/ambiente.js` (o tester não mistura com o principal). Entra no backup e na troca de celular como as outras preferências.

**Acessibilidade:** cada bolinha é botão com nome ("Desafio diário, não visto"); o visor é um diálogo com foco preso, volta o foco à bolinha ao fechar e não avança sozinho com "reduzir movimento" ou quando a voz está lendo (o aluno passa com o toque).

## Regras da trilha (motor puro, sem tela)

- **Qual bimestre aparece:** o do calendário de hoje, com a bolinha de agora no centro da tela ao abrir (rola sozinha). Bimestres anteriores ficam acima, recolhidos numa faixa "1º bimestre · 11 de 11 feitas" que abre ao tocar; os próximos ficam abaixo como uma faixa cinza com cadeado e a data de abertura (se houver `calendario.json`).
- **Posição em S:** deslocamento horizontal em seno, ciclo de 8 bolinhas, amplitude de 80 px no celular (menor em tela estreita), nome sempre do lado de dentro da curva (como na prancha). Função pura `deslocamento(i)`.
- **Bolinha de agora:** a habilidade de `resumoHome().habilidade` (a mesma regra do `planoContinuar`). O botão do balão é o do `planoContinuar` (COMEÇAR, CONTINUAR ou "Nova prática"). Sem habilidade aberta: nenhuma bolinha de agora e o balão vai para a primeira aberta.
- **Toque numa bolinha:** abre uma folha embaixo da tela com o nome, a situação (domínio, medalha, última prática), o botão "Praticar" (abre `#/habilidade/<código>`) e, se for a de agora, "COMEÇAR". Bolinha fechada: a folha diz quando abre. (Decisão 2.)
- **Chefão:** aparece no fim do bimestre; fechado até a regra de hoje liberar (`r.chefoes`).

## Passos (um por vez, cada um para o `teste`)

| Passo | O quê | Testes | Modelo |
| :--- | :--- | :--- | :--- |
| P3d ✅ 19/12/2026 (app 1.57.0) | **Motor da trilha** (`js/motor/trilha.js`): lista de nós com estado, posição em S, cabeçalhos e recolhimento de bimestres, bolinha de agora. Só regra, sem tela. | `motor-trilha.test.mjs` (estados, S, bimestre sem liberação, tudo dominado, fechados) | Sonnet |
| P3e ✅ 19/12/2026 (app 1.58.0) | **Trilha na tela** (`js/ui/trilha.js`, `css/trilha.css`): bolinhas, balão, tatu, folha de toque, rolagem até a de agora, estrelas do fundo; Início passa a ser barra + faixa + trilha (stories ainda não); a lousa, a mini-constelação e a fileira saem. Tablet e computador: trilha numa coluna central de até 520 px, com a folha ao lado em vez de embaixo. | `e2e-trilha.mjs` (estados, S medido pelas posições, toque, folha, fechada, rolagem, tablet), `e2e-inicio-velocidade.mjs` com 17 bolinhas, ajuste de `e2e-abas`, `e2e-telas`, `e2e-telas-grandes`, `e2e-simulado` | Sonnet |
| P3f ✅ 19/12/2026 (app 1.59.0; instalar sempre primeiro, demais em rodízio por dia, 10 s por slide, vermelho só marca, vistos só no aparelho e fora do backup) | **Stories, motor** (`js/motor/stories.js`): quais stories existem hoje, ordem (ação primeiro), slides, vistos do dia. | `motor-stories.test.mjs` (cada story com e sem dado, ordem, visto por dia, dia novo) | Sonnet |
| P3g ✅ 19/12/2026 (app 1.60.0; astronauta flutuando na trilha; visor `.sv`) | **Stories, tela** (`js/ui/stories.js`, `css/stories.css`): fileira e visor (barrinhas, avanço, toque, segurar, fechar, teclado, foco, movimento reduzido). | `e2e-stories.mjs` (abrir, avançar e voltar, tempo com relógio falso, pausa, fechar, visto e dia novo, anel vermelho, ação do fim leva certo, "reduzir movimento"), ajuste de `e2e-aparelho` e `e2e-visuais` (instalar e visual novo agora são stories) | Sonnet |
| P3h | **Limpeza e fechamento:** apagar `home-fileira.js`, `home-topo.js`, `home-continuar.js`, `motor/saudacao.js`, `motor/continuar.js` e o CSS da lousa que ficarem sem uso (regra dos 100%: nada de código morto); religar o que for preciso; fotos claro e escuro (celular e tablet); versões; HANDOFF e REFERENCIA. | todos os e2e do app, `verificar.mjs`; `antes-do-main` só antes de ir ao `main` | Sonnet |

Versões previstas: 1.57.0 (P3d, só motor, sem mudança visível), 1.58.0, 1.59.0, 1.60.0, 1.61.0. Cada passo sobe `content_version` e `VERSAO` e vai ao `teste` com a publicação disparada.

## Decidir (professor respondeu "tudo A" em 19/12/2026)

1. **Quantos bimestres aparecem:** A) só o atual aberto, os outros recolhidos em faixas. B) Todos empilhados (trilha de ~50 bolinhas, pesada).
2. **Toque na bolinha:** A) abre a folha com o resumo e o botão. B) Vai direto para a habilidade (a de agora inicia a missão).
3. **Stories:** A) avançam sozinhos a cada 6 s e param ao segurar. B) Só passam no toque.
4. **Avisos (exportar, instalar, visual novo, tarefa):** A) viram stories com anel vermelho, primeiro da fila. B) Continuam como faixa fixa acima da trilha.
5. **Mascote até a P4:** A) só o tatu ao lado da bolinha de agora, sem frase. B) Manter o balão "Bom dia, Nome!" acima da trilha.
6. **Caderno e Arquipélago** (só existem no app de teste): A) a trilha usa as cores deles pelos tokens, sem desenho próprio. B) Ficam sem trilha (Início antiga) até a P6.

## Riscos

- **Desempenho:** a trilha do bimestre tem até 17 bolinhas e a camada de estrelas anima; o teste de velocidade (processador 6x mais lento) fica como portão do P3e.
- **Muitos testes tocam a Início** (`e2e-aluno`, `e2e-telas`, `e2e-simulado`, `e2e-abas`...): o P3e e o P3g ajustam um por um e rodam todos antes de enviar.
- **Regra dos 100%:** os arquivos da P3a a P3c que saem precisam ser apagados junto com os testes que só eles usavam, senão a cobertura cai.
