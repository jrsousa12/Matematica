# Plano detalhado dos motores da Fase 6: questões com imagem (18/12/2026)

**Situação: validado pelo professor em 18/12/2026 (respostas A a E na seção 4).** Feitos: 6.1a, 6.1b, 6.1f, 6.1b2, 6.1c, 6.1e, 6.1d e 6.1g (18/12/2026). Próximo: piloto 6.4 (9N1.7).
**Atualização 18/12/2026: imagens só em SVG** (o Gemini só entrega SVG). Onde este plano fala de WebP, redução pelo Chromium ou largura mínima de 300 px, vale o SVG: o `lerSvg` confere que é só desenho, sem redução e sem largura mínima (decisões B e E trocadas); 6.1a, 6.1b e 6.1f já estão em SVG, e 6.1c, 6.1e e 6.1d publicam, mostram e guardam `.svg`. A prancha de referência continua WebP (foto para anexar ao pedido).
Origem: `plano-fase6-banco.md` (8 decisões de 18/12/2026), seção 4, passos 6.1a a 6.1g.
Cada passo é uma entrega pequena, com os seus testes (regra dos 100%), e vai primeiro para o `teste`.

## 1. O caminho de uma imagem, do Gemini ao celular

```
Gemini → arquivo .zip (JSON + imagens)
  → receber-lote (6.1b): confere, mede o SVG, dá nome provisório (id do rascunho)
      conteudo-2027/rascunho/<lote>.json  +  conteudo-2027/rascunho/imagens/<lote>/<id>.svg
  → Claude abre cada imagem e anota a conferência (6.1f): conteudo-2027/rascunho/imagens/<lote>/conferencia.json
  → ficha do lote com as imagens (6.1f): materiais/lotes/<lote>.md
  → aprovar-lote: id definitivo, a imagem é renomeada e vai para conteudo-2027/imagens/<habilidade>/<id>.svg
  → publicar-conteudo (6.1c): copia para app-matematica-9ano/imagens/2027/<hab>/ e painel-professor-9ano/imagens/2027/<hab>/
  → celular (6.1d): baixa só as imagens dos bimestres liberados, guarda para o modo avião
  → telas (6.1e): questão, Anterior, caderno, simulado, folha impressa; no painel, aba Questões e prova impressa
```

**Código de cada questão do lote (decisão A):** o Gemini não sabe o número definitivo da questão (o `receber-lote` dá um
número no rascunho e o `aprovar-lote` dá o definitivo, conforme o banco). Por isso **o pedido já traz um código para cada
questão**, no formato `<habilidade>-L<lote>-<NN>` (ex.: `9N1.7-L1-07`), **e diz, por código, como ela deve ser**: tipo,
dificuldade, letra certa (na múltipla escolha) e se leva imagem. O Gemini devolve cada questão com o campo `"codigo"` e a
imagem com o nome do código (`9N1.7-L1-07.svg`). O motor liga imagem e questão pelo código, confere se a questão saiu
como o código pedia e renomeia a imagem sozinho. O código aparece na ficha ao lado do id, para o professor e o Gemini
falarem da mesma questão; não vai para o app.

## 2. Os passos

### 6.1a Formato e conferidor (Sonnet; 1 conversa) — FEITO em 18/12/2026

**Como ficou:** `ferramentas/conteudo/regras-imagem.mjs` (campo, `lerSvg`, arquivo, sobras, `chaveQuestao`), ligado ao `conferirQuestao` e ao `conferir-estrutura-2027`; `chaveQuestao` (texto + figura + descrição da imagem) substituiu a chave de enunciado repetido em 6 lugares; o Kahoot pula questão com imagem. SVG recusado pelo `lerSvg` = FALHA; acima de 80 KB = AVISO (decisão B); sem limite de peso para recusar. Testes: `conteudo/imagem.test.mjs`, `kahoot.test.mjs` e o caso em caixa de `comandos/erros.test.mjs`.

- **Arquivos:** `ferramentas/conteudo/regras-imagem.mjs` (novo, ~80 linhas) e uma linha em `regras-questao.mjs`
  (campo `imagem` aceito; hoje 81 linhas).
- **Campo:** `"imagem": {"arquivo": "9N1.7_q051.svg", "descricao": "...", "fonte": "gemini"}`. Não pode ter `figura`
  e `imagem` juntas.
- **Regras (FALHA):** `descricao` com pelo menos 15 letras; `fonte` = `gemini`; arquivo com o nome `<id>.svg`, existe em
  `conteudo-2027/imagens/<habilidade>/`, é SVG de verdade e só desenho (`lerSvg`, 18/12/2026: sem script, `<image>`, link externo etc.; decisão E trocada: sem largura mínima). **Questão que fala "na figura", "observe a figura", "figura abaixo", "gráfico
  abaixo" ou "imagem abaixo" sem `figura` nem `imagem` = FALHA.** (Conferido hoje: nenhuma das 1.285 questões cai
  nessa regra; as 3 que usam a palavra "imagem" falam de reflexão e projeção e não são pegas.)
- **AVISO (nunca FALHA, decisão B):** imagem na pasta sem questão que a use (sobra); SVG acima de 80 KB
  (a imagem entra assim mesmo; o aviso só mostra que ficou um pouco acima).
- **Também:** a chave de "enunciado repetido" passa a contar a `descricao` da imagem (duas questões com o mesmo texto e
  imagens diferentes não são repetidas); o Kahoot pula a questão com imagem, como já pula a com figura.
- **Testes:** `ferramentas/conteudo/imagem.test.mjs` (SVG bom, cada perigo do `lerSvg`, cortado, sem viewBox,
  pesado demais, sem descrição, "na figura" sem imagem, figura e imagem juntas). Imagens de teste criadas no próprio
  teste, sem arquivos guardados no repositório.

### 6.1b Receber imagens (Sonnet; 1 conversa) — FEITO em 18/12/2026

**Como ficou:** `ferramentas/imagens/` (`entrada.mjs` lê .json, .zip ou pasta; `receber-imagens.mjs` liga, mede e grava (sem `reduzir.mjs`, apagado em 18/12/2026); `aprovar-imagens.mjs` move na aprovação; `apoio-teste.mjs` só para os testes) e `ferramentas/ia/codigos.mjs` (tabela de códigos e conferência do que voltou). Mudanças em `receber.mjs` (o `codigo` sai da questão; `posAceitas`, `problemasPorPos`, `avisosPorPos`), `gravar.mjs`, `ficha.mjs` (mostra o código), `pedido.mjs` (seção de códigos e imagens), `gerar-pedido-ia.mjs` (`--numero`, `<hab>.codigos.json`), `receber-lote.mjs` e `aprovar-lote.mjs`. O Gemini manda `"imagem": {"descricao": "..."}` e o motor completa `arquivo` e `fonte`. Metade com imagem só nas habilidades de Geometria (G) e Grandezas e Medidas (M). Formato da conferência que o 6.1f vai gravar: `rascunho/imagens/<lote>/conferencia.json` = `{"<id do rascunho>": {"estado": "ok" | "problema", "motivo": "..."}}`; o resumo de tamanhos que a ficha vai usar está em `imagens.json` na mesma pasta.


- **Arquivos:** `ferramentas/imagens/receber-imagens.mjs` (novo: ligar imagem à questão, renomear, conferir) e
  `ferramentas/imagens/reduzir.mjs` (novo: reduz com o Chromium que os testes já usam; conferido hoje que ele lê e grava
  WebP sem instalar nada). O `receber-lote.mjs` passa a aceitar `.zip` (usa o nosso leitor de zip, que já recusa zip
  perigoso) ou uma pasta, além do `.json`.
- **Pedido com códigos (decisão A):** o `gerar-pedido-ia.mjs` passa a listar os códigos do lote numa tabela (código,
  tipo, dificuldade, letra certa, com ou sem imagem), já equilibrada: 8 fáceis, 4 médias e 3 difíceis a cada 15, letras variando, metade com
  imagem em geometria e medidas. Arquivo novo `ferramentas/ia/codigos.mjs` (monta a tabela; função pura).
- **O que faz:** acha o JSON e as imagens no zip; liga cada imagem à questão pelo `codigo`; confere se cada questão
  saiu como o seu código pedia (tipo, dificuldade, letra, imagem; diferença = AVISO na ficha); código repetido, que não
  estava no pedido ou que faltou = AVISO. Recusa a questão (com o motivo na ficha) quando a imagem pedida falta, está
  corrompida, não é SVG ou o `lerSvg` recusa; imagem no zip sem questão =
  AVISO. Se passar de 80 KB, **entra assim
  mesmo** com AVISO (decisão B; sem redução desde 18/12/2026), com o tamanho anotado na ficha. Grava em `conteudo-2027/rascunho/imagens/<lote>/<id do rascunho>.webp`.
- **O `aprovar-lote`** renomeia cada imagem para o id definitivo, move para `conteudo-2027/imagens/<habilidade>/`,
  apaga as imagens das questões que o professor tirou e **não aprova se faltar a conferência do Claude** (6.1f).
- **Testes:** `ferramentas/imagens/imagens.test.mjs` (unitário: ligar, renomear, recusar) e, em `ferramentas/comandos/`,
  o `receber-lote` com um zip de verdade (caminho normal e um defeito plantado: imagem corrompida).

### 6.1b2 Prancha de referência (Sonnet; meia conversa) — FEITO em 18/12/2026

**Como ficou:** `ferramentas/figuras/prancha.mjs` (2 colunas, 1000 px de largura, 8 famílias). Teste: `prancha.test.mjs` e `comandos/geradores.test.mjs`.

- **Arquivo:** `ferramentas/figuras/prancha.mjs` (novo) e o comando `figura.mjs prancha`.
- **O que faz:** desenha com o motor de figuras uma folha com um exemplo de cada família de molde (triângulo, ângulos,
  reta numérica, fração em pizza e em barra, gráfico de barras e de setores, sólido, plano cartesiano) e tira uma foto
  em WebP com o Chromium: `materiais/para-gemini/prancha-de-referencia.webp`, para anexar ao pedido do Gemini.
- **Testes:** a foto sai, é WebP, tem todas as famílias (conferido pelo texto da página antes da foto).

### 6.1c Publicar (Haiku ou Sonnet; meia conversa)

- **Arquivos:** `publicar-conteudo.mjs` (hoje 61 linhas) e `conferir-versoes.mjs` (74).
- **O que faz:** copia `conteudo-2027/imagens/` para `app-matematica-9ano/imagens/2027/` e
  `painel-professor-9ano/imagens/2027/` (apaga as que saíram). Grava no `indice.json` publicado a lista de imagens de
  cada bimestre (é o que o celular usa para saber o que baixar). O `conferir-versoes` acusa FALHA se uma imagem
  publicada estiver diferente da original ou faltando.
- **A pasta `imagens/` fica fora da lista `ARQUIVOS` do `sw.js`** (senão o celular baixaria todas as imagens na
  instalação, contra a decisão 2); o `verificar.mjs` já não olha essa pasta.
- **Testes:** ampliar `publicar-conteudo.test.mjs` e o teste do `conferir-versoes` (imagem velha plantada).

### 6.1e Telas (Sonnet; 1 conversa; antes do 6.1d, para o modo avião ter o que testar)

- **App:** em `js/ui/questao-ui.js` (134 linhas), a função `figura(q)` ganha o caso da imagem: moldura branca,
  `alt` com a descrição, carregamento sob demanda. **Essa função já serve a questão, o Anterior, o caderno de erros, o
  resultado do simulado, a nova tentativa e o exercício da lição: uma mudança cobre todas.** Toque para ampliar em
  `js/ui/imagem-ampliar.js` (novo: tela cheia, fechar com toque, Esc ou voltar). Sem a imagem (offline e bimestre
  ainda não baixado), aparece a frase da descrição numa caixa.
- **Voz:** o alto-falante lê "Imagem: <descrição>" antes do enunciado.
- **Folha impressa:** hoje pula questão com figura; **a questão com imagem passa a entrar** (decisão C; a imagem é
  legível em preto e branco, regra das instruções ao Gemini).
- **Cores:** moldura e fundo pelos tokens dos 3 visuais (claro e escuro), sem cor fixa.
- **Painel:** `tab-questoes.js` mostra a imagem pequena (hoje mostra só a descrição da figura); a prova impressa
  (`tab-simulados.js`) imprime a imagem.
- **Testes:** `tests/e2e-imagem.mjs` (novo): questão com imagem, ampliar e fechar, Anterior, caderno, resultado do
  simulado, voz falsa lendo a descrição, imagem que falha mostrando a descrição, fotos nos 3 visuais claro e escuro
  (`--fotos`). No painel, ampliar `e2e-painel.mjs`. Os testes montam um banco com 2 questões com imagem, sem depender do
  conteúdo real.

### 6.1d Modo avião (Opus; 1 conversa: mexe no service worker, o ponto mais delicado)

- **Arquivos:** `sw-imagens.js` (novo, carregado pelo `sw.js` com uma linha `importScripts`; o `sw.js` está com 275) e
  `js/util/imagens-offline.js` (novo, no app).
- **O que faz:** ao abrir o app com internet, o app vê os bimestres liberados (mesmo motor de liberação de hoje), pega no
  `indice.json` a lista de imagens deles e guarda as que faltam num cache próprio, `PREFIXO + 'mat9-imagens'`
  (nome com o prefixo do `ambiente.js`, para o tester não misturar com o app principal). **Esse cache não leva a
  versão no nome:** uma versão nova do app não apaga as imagens já baixadas; o app apaga só as que saíram do banco.
  Baixa poucas por vez, em silêncio, sem aviso ao aluno; se a internet cair no meio, continua na próxima abertura.
- **No service worker:** pedido de `imagens/` vai primeiro ao cache de imagens; não achou, busca na rede e guarda.
- **Painel:** sem mudança de regra (o painel já guarda o que abre).
- **Testes:** ampliar `e2e-offline.mjs`: bimestre 1 liberado, imagens dele baixadas, modo avião, a questão mostra a
  imagem; imagem do bimestre 2 (não liberado) não foi baixada; versão nova do app mantém as imagens; tester e principal
  com caches separados (`e2e-ambiente.mjs`). Unitário da escolha "o que baixar e o que apagar" (função pura).

### 6.1f Ficha do lote e conferência do Claude (Sonnet; 1 conversa) — FEITO em 18/12/2026

**Como ficou:** `ferramentas/imagens/conferencia.mjs` (comando) e `ficha-imagens.mjs` (textos e atualização da ficha pronta, sem refazê-la). A ficha mostra a imagem por link relativo. Testes em `imagens/imagens.test.mjs` e `comandos/imagens.test.mjs`.

- **Arquivos:** `ferramentas/ia/ficha.mjs` (37 linhas) e `ferramentas/imagens/conferencia.mjs` (novo).
- **Conferência:** depois do `receber-lote`, o Claude abre cada imagem e confere cada número e letra contra o enunciado e o
  gabarito, se a imagem entrega a resposta e se está fora de proporção sem o aviso "(figura sem escala)". Anota com
  `node ferramentas/imagens/conferencia.mjs <lote> <id> ok` ou `... <id> problema "o 8 da imagem devia ser 6"`, que grava
  o `conferencia.json` do lote. Questão com problema vai para a lista de problemas que o Claude devolve ao professor
  (decisão 6).
- **Ficha:** cada questão com imagem mostra a imagem (link relativo que abre no GitHub e no app do Claude), a
  descrição, o tamanho (SVG largura × altura do viewBox, KB) e a conferência ("rótulos conferidos" ou o problema). No topo:
  "imagens: 12 conferidas, 1 com problema, 2 sem conferência".
- **`conferir-lote`** mostra as que faltam conferir; **`aprovar-lote`** recusa o lote enquanto houver imagem sem
  conferência ou com problema.
- **Testes:** ampliar `ferramentas/lote/lote.test.mjs` e `ferramentas/ia/ia.test.mjs`; comando em `ferramentas/comandos/`.

### 6.1g Fechamento (Sonnet; meia conversa)

- O teste de cada passo já vem junto com ele; aqui é só a volta inteira com um **lote falso de ponta a ponta**
  (zip → receber → conferência → aprovar → publicar → app com a imagem, offline incluído), num teste novo em
  `ferramentas/comandos/fluxo-imagens.test.mjs`.
- `antes-do-main.mjs` dizendo PODE (100% de cobertura), atualizar `REFERENCIA.md` (formato do campo `imagem`, pastas e
  comandos), `CLAUDE.md` ("Comandos úteis") e transformar o rascunho da seção 5 de `plano-fase6-banco.md` em
  `materiais/para-gemini/FASE6-QUESTOES.md`, com a prancha anexa.

## 3. Ordem e tamanho

| Ordem | Passo | Modelo | Depende de |
| :-: | :--- | :--- | :--- |
| 1 | 6.1a formato e conferidor | Sonnet | nada |
| 2 | 6.1b receber imagens (e a parte do `aprovar-lote`) | Sonnet | 6.1a |
| 3 | 6.1f ficha e conferência | Sonnet | 6.1b |
| 4 | 6.1b2 prancha de referência | Sonnet | nada (pode ir antes, se o professor quiser já mostrar ao Gemini) |
| 5 | 6.1c publicar | Haiku/Sonnet | 6.1a |
| 6 | 6.1e telas do app e do painel | Sonnet | 6.1c |
| 7 | 6.1d modo avião | Opus | 6.1c e 6.1e |
| 8 | 6.1g fechamento e instruções ao Gemini | Sonnet | todos |

Cerca de 7 conversas. Ao fim de cada uma: `verificar.mjs` sem FALHA, testes da parte passando, envio ao `teste`,
`HANDOFF.md` atualizado. Depois do passo 8 vem o piloto (6.4, 9N1.7, 15 questões).

## 4. Decisões do professor (18/12/2026)

| Nº | Pergunta | Decisão |
| :-: | :--- | :--- |
| A | Como ligar a imagem à questão | **Código por questão** (`9N1.7-L1-07`), dado no pedido junto com o que cada questão deve ser (tipo, dificuldade, letra certa, imagem); o motor liga, confere e renomeia pelo código |
| B | Tamanho da imagem | **Sempre entra**, mesmo pesada: SVG acima de 80 KB só avisa; nunca recusa por tamanho (sem redução desde 18/12/2026) |
| C | Folha impressa com questão de imagem | **Entra** |
| D | Aprovar lote com imagem não conferida pelo Claude | **Não deixa** (o `aprovar-lote` recusa) |
| E | ~~Imagem com menos de 300 px de largura~~ | **Trocada em 18/12/2026:** só SVG, que escala sem perder nitidez; sem largura mínima. Recusa o SVG que não é só desenho |
