# CLAUDE.md — App de Matemática 9º Ano

Este arquivo é carregado automaticamente em toda sessão e contém **como trabalhar** neste repositório.
A **especificação completa v3.0** (fonte de verdade do projeto) está em `ESPECIFICACAO.md`: não é carregada sozinha; consultar só o trecho necessário com `node ferramentas/buscar.mjs ESPECIFICACAO.md "<assunto>" --contexto 3` (ou `--linhas A-B`).

O estado atual e os próximos passos estão em `HANDOFF.md`. **Planejamento 2027 validado** (ano letivo, matriz SAEB/BNCC) em `materiais/planejamento-2027.md`: prevalece sobre a v3.0 onde conflitar (leia antes de começar qualquer tarefa e atualize ao terminar).
Mapa do código, decisões e formato do conteúdo: `REFERENCIA.md`. Comandos: `materiais/comandos.md`. Histórico: `materiais/arquivo/` (`historico.md` e `handoff-ate-2027-01-01.md`). Consultar só por trecho, com `ferramentas/buscar.mjs`.

## Como trabalhar

- **Uma parte por vez.** Faça só a tarefa pedida, mostre o resultado e pare. Não avance para a próxima parte sem o professor pedir.
- **Partes pequenas:** cada entrega deve caber em poucos arquivos e poder ser revisada rapidamente.
- **Antes de editar:** leia os arquivos envolvidos. Não reescreva arquivos que já funcionam sem necessidade.
- **Ao finalizar qualquer etapa, atualizar sempre os três registros (regra permanente, pedido do professor em 24/12/2026):** sem esperar ele pedir, no mesmo envio da etapa e antes de dizer "concluído":
  1. **`HANDOFF.md`**: o Panorama do topo (linhas que mudaram e números medidos, nunca de memória), o que foi feito e a lista do professor. Tirar o que já não vale: o `HANDOFF.md` guarda só o presente e não passa de 100 linhas; o que terminou vai para o histórico.
  2. **Histórico**, em `materiais/arquivo/historico.md`: uma linha no topo, com a data, a versão e o que foi feito. Decisão nova vai em `REFERENCIA.md`, seção "Decisões".
  3. **Plano**: `materiais/planejamento-2027.md` (situação e ordem do que falta) e, se a etapa tiver plano próprio (`materiais/plano-*.md` ou a tabela de `materiais/funcionalidades/LEIA.md`), marcar nele também.
- **Conteúdo pedagógico** (lições e questões) é do professor-autor: proponha, mas não publique conteúdo sem revisão.
- **Revisão pedagógica é do professor com o Gemini (regra permanente, 27/12/2026):** o Claude não faz nem propõe revisão pedagógica; confere se o conteúdo segue as regras do projeto (conferidores, contas, formato, figuras) e corrige o que tiver passado. Vale para **toda revisão** (questões, lições, jogos, laboratórios e textos do app): o que precisar dela entra na fila de `materiais/planejamento-2027.md` ("Fila de revisão com o Gemini"). **Exceção (pedido do professor, 29/12/2026): os textos das lições** o Claude revisa aqui, no padrão das lições 9N1.1, 9N1.2 e 9N1.4, só o texto (números, contas, respostas e figuras não mudam), em lote pequeno e com o antes e depois em `materiais/lotes/revisao-licoes-<hab>.md`; só entra no app com o "aprovado" dele.
- **Respostas em português.**
- **Arquivo que já está salvo no projeto não se envia no chat (professor, 30/12/2026):** pedidos ao Gemini, planos e fichas: basta dizer o caminho e o ramo.
- **App principal e app tester (desde 17/12/2026, `materiais/app-tester.md`):** o ramo `main` é o app principal (alunos) e o ramo `teste` é o app tester (endereço `/teste/`, faixa vermelha, banco, preferências e caches próprios via `js/util/ambiente.js`). Toda tarefa vai **primeiro para o `teste`**, sempre e sem perguntar (acordo de 17/12/2026: não perguntar "teste ou main?"); só o que o professor aprovar passa para o `main`. Como o GitHub só publica pelo `main`, depois de enviar ao `teste` rodar a publicação (`gh api -X POST repos/jrsousa12/Matematica/actions/workflows/publicar.yml/dispatches -f ref=main`). O envio ao `teste` dispara sozinho uma publicação que o GitHub recusa e que pode cancelar a pedida: rodar o comando uns 30 s depois do envio e conferir a versão no ar. Nunca usar `localStorage`, banco ou cache com nome fixo: chaves com `chave()` de `js/util/ambiente.js` (do aparelho) ou `chaveDoAluno()` de `js/util/aluno-ativo.js` (de cada aluno), banco com `nomeDoBanco()`, caches com o `PREFIXO` do `sw.js`. Teste: `node tests/e2e-ambiente.mjs`.
- **O app de teste vem com tudo liberado (pedido do professor, 26/12/2026):** exercícios, cartas, selos, troféus, acessórios, loja e nível (`js/db/tudo-liberado.js`). Recompensa ou trava nova entra nele, subindo `VERSAO_LIBERACAO`. Em Configurações do tester há o **Modo de teste** (tudo liberado ou aluno começando, dados separados).

## Avisos que não se apagam (regra permanente, pedido do professor em 26/12/2026)

- Bloco marcado com **"ATENÇÃO: NÃO APAGAR ESTE AVISO"** nunca é removido, resumido nem levado para outro lugar ao atualizar, limpar ou encurtar um arquivo; só o professor manda tirar. Se o app mudar e o aviso ficar errado, avisar o professor e corrigir o texto, sem tirar o aviso.
- Hoje há um: os 3 limites de "apagar aluno" e "apagar a turma", no `HANDOFF.md` (Panorama) e no `firebase/LEIA.md`. Mudou um, mudar o outro igual. Lembrar o professor deles quando ele for apagar aluno ou turma e em janeiro de 2028.

## Prévias de tela (regra permanente, pedido do professor em 19/12/2026)

- **Toda mudança de tela ou de visual ganha uma prévia antes de o código ser escrito**: um **artefato** (Artifact do Claude, link enviado ao professor) que mostra **como ficará** (tela nova) ou **como já está** (tela existente), com o que o professor precisa julgar (estados, cores, toque quando der). Só depois da aprovação vai para o app. Imagem solta não basta; arquivos em `materiais/pranchas-*` guardam a versão aprovada.

## Testes automatizados (regra permanente, pedido do professor em 17/12/2026)

O app vai crescer e pode mudar de arquitetura: os testes são a rede de proteção para nada quebrar no caminho.
- **Toda funcionalidade ou etapa nova que os testes de hoje não cobrem ganha teste automatizado novo antes de ir para o `teste`.** Regra, cálculo e dados (`js/motor/`, `js/db/`, `js/export/`, `js/import/`, `js/analytics/`, ferramentas): teste unitário (`node --test`). Tela e fluxo do aluno ou do professor: teste de ponta a ponta (Playwright, `tests/e2e-*.mjs`). Procurar um teste existente para ampliar antes de criar outro.
- **Portão no `verificar.mjs` (etapa 1, 17/12/2026):** arquivo de código novo que nenhum teste executa = **FALHA**; pasta que perdeu mais de 3 pontos ou arquivo que perdeu todo o teste = AVISO; código mexido depois da última medição de ponta a ponta = AVISO. Tela nova só passa com a medição de ponta a ponta (`medir.mjs --e2e e2e-da-tela.mjs`).
- **Os testes avisam o que ficou de fora:** `node ferramentas/cobertura/medir.mjs` (unitários, segundos) ou `--e2e` (tudo, ~20 min, 3 testes de cada vez) mede a cobertura por pasta e lista os arquivos que nenhum teste executa (`ferramentas/saida/cobertura/relatorio.md`). Arquivo novo nessa lista, ou cobertura de uma pasta caindo, quer dizer: desenhar o teste que falta antes de publicar. Mapa, situação de hoje e ordem de trabalho: `materiais/testes/mapa-dos-testes.md`.
- **Regra dos 100% (pedido do professor em 17/12/2026):** toda linha de código do app, do painel e das ferramentas precisa ser executada por algum teste. O `antes-do-main.mjs` mede a cobertura junto com a suíte e só diz PODE com 100%; abaixo disso, grava `ferramentas/saida/cobertura/lacunas.md` com cada linha que falta (texto incluído) e o trabalho é criar o teste ou o motor de teste que as executa, conferindo o resultado (não basta rodar). Ver uma parte: `node ferramentas/cobertura/lacunas.mjs js/ui/perfil`. Comandos de terminal (`ferramentas/*.mjs`) são testados em `ferramentas/comandos/`, numa cópia do repositório (`caixa.mjs`): comando novo ganha teste lá, com o caminho normal e um defeito plantado. Etapas até os 100%: `materiais/testes/mapa-dos-testes.md`, seção 6.
- **Antes de enviar ao `teste`:** `verificar.mjs` sem FALHA e os testes da parte mexida passando. **Antes de passar ao `main`:** `node ferramentas/cobertura/antes-do-main.mjs` dizendo PODE (suíte inteira passando e 100% de cobertura).
- Teste que falha de vez em quando é defeito a corrigir (no app ou no teste), nunca a ignorar.

## Meta de questões (diretriz do professor, 19/12/2026)

- **Decisão de 01/01/2027: depois do 4º bimestre (14 pedidos já gerados), não se pedem mais questões comuns.** Questão nova só para o **treino da OLITEF e da OBMEP**, para os alunos mais interessados. Também não se criam novos tipos de prêmio. As regras abaixo valem para os pedidos que faltam.
- **50 questões por habilidade**, na proporção **50% fáceis, 30% médias e 20% difíceis** (25/15/10); `PROPORCAO` em `ferramentas/conteudo/regras-conjunto.mjs` vale para o pedido e para o conferidor.
- **Pelo menos metade com apoio visual** (figura de molde, imagem, tabela, mapa, gráfico), mais nas difíceis e médias; nas fáceis só quando a questão depende do visual. O pedido marca as linhas "com imagem" (`cotaImagem` em `ferramentas/ia/codigos.mjs`). Reaproveitar os moldes; criar molde novo quando nenhum servir.
- **Variar os contextos**, com atenção a mapas, rotas, pontos de referência e coordenadas. Texto completo: `materiais/diretriz-50-questoes.md`.

## Para o ano que vem (não fazer agora)

- **Enviar modelos de documentos.** Pedido do professor, só para o ano que vem. Não iniciar sem ele pedir. (Hoje a aba Documentos do painel tem apenas o termo LGPD e a avaliação diagnóstica.)

## Funcionalidades dos outros projetos

Regras e situação das 13 etapas em `materiais/funcionalidades/LEIA.md`. Item marcado ❌ não se propõe de novo; as etapas 12 (restante) e 13 só com ordem do professor.

## Protocolo de economia de tokens (protocolo-token)

Origem: `.claude/skills/protocolo-token/` (comando `/protocolo-token`). Resumo das regras que valem aqui:

- **Público:** o dono é professor e não programa; explicar em português simples.
- **Idioma:** sempre PT-BR, inclusive resumos, avisos e mensagens de commit.
- **Limite de arquivo:** nenhum arquivo de código acima de 300 linhas (ideal abaixo de 200). Ao ler um acima do limite, propor plano de modularização antes de editar. Nunca editar arquivo acima do limite sem perguntar.
- **Exceções toleradas:** nenhuma. `componentes.css` foi dividido (agora `componentes.css` 195 linhas + `telas.css` 110).
- **Edição e leitura:** editar só o trecho, sem reescrever o arquivo. Ler só o necessário, com `grep` e intervalos de linhas. Arquivos de dados (`js/data/*.json`) nunca inteiros: localizar com `grep` e ler o trecho. O mesmo vale para `materiais/revisao-conteudo.md` (1800+ linhas, gerado por `exportar-revisao.mjs`): nunca ler inteiro, usar `grep` e intervalos.
- **Plano antes do código** em tarefas complexas, validado com o dono.
- **Comandos silenciosos:** usar `-q` ou filtrar a saída (`| tail -2`, `| grep -E "(FAIL|PASS|Error)"`). Nunca despejar logs inteiros.
- **Motores:** tarefa repetida (converter, conferir, corrigir em lote) vira script pequeno; propor ao dono antes e registrar em `materiais/comandos.md`. Testes criados viram arquivos permanentes; procurar um existente antes de criar outro.
- **Sessão:** mudou de assunto, lembrar o dono de usar `/clear`; conversa longa na mesma tarefa, sugerir `/compact` com direcionamento. Só o dono executa esses comandos.
- **Vigia:** avisar em uma frase (motivo + ação) quando um arquivo se aproximar de 300 linhas, houver releitura desnecessária ou a mesma tarefa for feita à mão pela 2ª vez.
- **Próximo modelo (sempre, ao finalizar cada tarefa):** a última frase da resposta diz qual modelo é o melhor para a próxima tarefa do `HANDOFF.md` e por quê, em uma linha (Haiku: ajustes e conferências simples; Sonnet: edição de código ou conteúdo comum; Opus: plano difícil, mudança de arquitetura ou revisão pedagógica delicada). O dono dá `/clear` ao fim de cada tarefa, então a indicação precisa estar completa nessa linha.
- **Dicas ao dono (quando couber):** uma tarefa por conversa; indicar o arquivo com `@nome`; pedidos diretos; Sonnet ou Haiku para tarefas simples e Opus para planos difíceis; `/compact` perto de 50% de contexto.

### Anti-retrabalho e skills ligadas ao projeto (pedido do professor, 21/12/2026)

- **Regra:** o que o `HANDOFF.md` ("Panorama") marca como feito não se refaz, não se relê e não se recontar à mão. Antes de gerar pedido ou conferir quantidade, rodar `node ferramentas/contar-questoes.mjs [--faltam]` (quantitativo por habilidade, falta para 50, F/M/D e apoio visual; testado em `ferramentas/comandos/contagem.test.mjs`). Começar toda sessão lendo só o Panorama (primeiras ~40 linhas do HANDOFF) e o trecho que a tarefa pede.
- **Skills: olhar e usar sempre que for preciso (regra permanente, pedido do professor em 30/12/2026).** No começo de cada tarefa, olhar a lista de skills disponíveis e carregar a que ajudar, sem pedir licença. As duas listas abaixo orientam a escolha e não são um limite: skill fora delas também pode ser usada quando a tarefa pedir.
- **Skills que mais servem aqui:** `protocolo-token` (esta seção); `headroom:peek` e `headroom:headroom` para arquivo grande sem um `buscar.mjs` que sirva (`materiais/revisao-conteudo*.md`, `js/data/*.json`, zips); `superpowers:verification-before-completion` antes de dizer "concluído" ou fazer commit; `superpowers:systematic-debugging` quando teste ou conferidor falhar; `task-observer:learn` para gravar nova preferência do professor aqui; `ui-design-review:review` e `ui-design-review:polish` em mudança de tela (depois da prévia aprovada); `security-review` e `code-review` uma vez antes da passagem ao `main`; `fewer-permission-prompts` para reduzir pedidos de permissão; `caveman:caveman` só se o professor pedir respostas curtíssimas.
- **Skills que quase nunca servem aqui (gastam token à toa; só se a tarefa pedir mesmo):** `cartographer:*` (auditoria do repositório inteiro; o `verificar.mjs` e o `antes-do-main` já cumprem esse papel), `superpowers:brainstorming` e `superpowers:writing-plans` em tarefa rotineira (o plano curto do protocolo basta; só para decisão grande, como a Etapa 13), `claude-for-manufacturing:*`, `human-resources:*`, `omniout:*`, `claude-security:*` (pesadas) e os conectores de Canva, Gamma, Supabase, Netlify e afins.

### Comandos do dia a dia

Rodar na raiz. **A lista completa (cada teste de tela, motor, gerador e ficha) está em `materiais/comandos.md`**: consultar só o trecho, com o buscador. Comando novo entra lá.

- **Antes de cada commit:** `node ferramentas/verificar.mjs`. **Antes do `main`:** `node ferramentas/cobertura/antes-do-main.mjs` (precisa dizer PODE).
- **Buscador:** `node ferramentas/buscar.mjs <arquivo|dados> <padrão> [--contexto N] [--linhas A-B] [--id b01_q01]`, no lugar de ler arquivo grande.
- **Unitários:** `node --test 2>&1 | grep -E "^# (pass|fail)"` dentro de `app-matematica-9ano`, `painel-professor-9ano` e `ferramentas`.
- **Testes de tela:** `node tests/e2e-<tela>.mjs`, na pasta do app (alguns pedem `python3 -m http.server 8080` ligado) ou do painel.
- **Questões:** `gerar-pedido-ia.mjs` → `receber-lote.mjs` → `conferir-lote.mjs` → aprovação do professor → `aprovar-lote.mjs`. Olimpíadas: `receber-olimpiada.mjs` e `olimpiadas.mjs`. Contagem: `contar-questoes.mjs`.
- **Conteúdo mudou:** `publicar-conteudo.mjs` e `exportar-revisao-2027.mjs`; subir `content_version` (`blocos.json`) e `VERSAO` (os dois `sw.js`). Nunca editar à mão `js/data/2027/`, `painel-professor-9ano/js/compartilhado/` nem `js/ui/medalhas/`.
- Arquivo novo do app ou do painel entra em `ARQUIVOS` do respectivo `sw.js`.

## Identidade visual do app do aluno (V6, a partir de 11/12/2026)

- **Caderno de campo EXCLUÍDO (25/12/2026, app 2.31.0), por ordem do professor: não trazer de volta nem propor.** O "caderno de erros" (`#/caderno`) é outra coisa e continua.
- **Desde a repaginação P1e (19/12/2026), Arquipélago só no app de teste (confirmado em 01/01/2027: o professor vai desenvolvê-lo depois de fechar as pendências do app; não tirar nem mexer até lá)**; no principal, só a Constelação (`visuaisLiberados()` em `js/db/preferencias.js`).
- **Dois visuais:** **Constelação** (`ceu`, "o céu é a jornada, a folha é o estudo") e **Arquipélago** (`ilhas`, só no teste). Planos antigos: `materiais/plano-visual-v6*.md`.
- **Decisões do professor:** som ligado por padrão (simulado em silêncio, sem moedas e sem dica); Loja pelo Perfil e pelas moedas do topo; Configurações pela engrenagem do Perfil; mascotes: astronauta e tatu-bola.
- **Como funciona:** marca `<html data-visual="ceu">`; cores de cada visual em `css/tokens-<visual>.css` (mesmos nomes de token); regras em `css/visual-<visual>.css`, todas presas à marca e só com `var()`; ícones coloridos em `js/ui/icones-<visual>.js` (cores `--ic-*`); nomes, palavras e níveis em `js/ui/visual.js` (`palavra`, `nomeDoNivel`: 10 níveis em 5 nomes); escolha guardada em `mat9_visual` (`js/db/preferencias.js`). Valores da Constelação: `materiais/guia-visual-constelacao.md`. Detalhes: `REFERENCIA.md`, "Visual V6.2".
- **Céu e folha:** telas com a barra de baixo ficam no céu (texto claro); telas de estudo e todo cartão ficam na folha (tinta escura). Tudo o que se toca tem contorno fino e "degrau" baixo (1,5 px e sombra sólida de 3 px, `css/linhas.css`, 28/12/2026; 4 px no alto contraste), um botão amarelo por tela, certo em verde e errado em coral, sempre com ícone.
- **Letras dentro do app:** Lexend (texto) e Baloo 2 peso 800 (títulos, botões e números de prêmio da Constelação); o Arquipélago usa Lilita One (só peso 400, com `--peso-titulo`). Em `fontes/`, com a licença OFL; nunca carregar letra da internet.
- Cores e medidas só em `css/tokens.css` e nos `css/tokens-<visual>.css` (claro e escuro); não espalhar cor fixa nas telas. Conferir contraste mínimo de 4,5 no texto.
- **Sem emojis**: ícones desenhados em SVG.
- Mudou o visual: subir `content_version` e `VERSAO` do `sw.js`, rodar todos os e2e e mostrar fotos (claro e escuro) ao professor.

## Regras de código (resumo da seção 5)

- Máximo de ~250–300 linhas por arquivo `.js` ou `.css`, responsabilidade única.
- Separação estrita: UI em `js/ui/`; regras em `js/motor/`, `js/import/`, `js/analytics/`; persistência em `js/db/`.
- Dexie local (`vendor/dexie.min.js`), stores em português. Sem build e sem npm: ES modules puros e arquivos estáticos.
- Datas sempre no fuso local do dispositivo (`js/util/datas.js`).
- Interface em pt-BR, com acentos, sem emojis.
- Todo arquivo novo do PWA do aluno precisa entrar na lista `ARQUIVOS` de `sw.js`.

## Como testar

- Servir localmente: `cd app-matematica-9ano && python3 -m http.server 8080` e abrir `http://localhost:8080`.
- Módulos puros de `js/motor/` podem ser testados com `node --test` (não importam Dexie).

