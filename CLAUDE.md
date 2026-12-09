# CLAUDE.md — App de Matemática 9º Ano

Este arquivo é carregado automaticamente em toda sessão e contém **como trabalhar** neste repositório.
A **especificação completa v3.0** (fonte de verdade do projeto) está em `ESPECIFICACAO.md`: não é carregada sozinha; consultar só o trecho necessário com `node ferramentas/buscar.mjs ESPECIFICACAO.md "<assunto>" --contexto 3` (ou `--linhas A-B`).

O estado atual e os próximos passos estão em `HANDOFF.md`. **Planejamento 2027 validado** (ano letivo, matriz SAEB/BNCC) em `materiais/planejamento-2027.md`: prevalece sobre a v3.0 onde conflitar (leia antes de começar qualquer tarefa e atualize ao terminar).
Mapa do código, decisões já tomadas, formato do conteúdo e histórico estão em `REFERENCIA.md`: consultar só por trecho, com `ferramentas/buscar.mjs`.

## Como trabalhar

- **Uma parte por vez.** Faça só a tarefa pedida, mostre o resultado e pare. Não avance para a próxima parte sem o professor pedir.
- **Partes pequenas:** cada entrega deve caber em poucos arquivos e poder ser revisada rapidamente.
- **Antes de editar:** leia os arquivos envolvidos. Não reescreva arquivos que já funcionam sem necessidade.
- **Ao terminar uma parte:** atualize a tabela "Estado atual" e a lista "Próximos passos" do `HANDOFF.md`; registre qualquer decisão nova que não esteja na especificação em `REFERENCIA.md` (seção "Decisões").
- **Conteúdo pedagógico** (lições e questões) é do professor-autor: proponha, mas não publique conteúdo sem revisão.
- **Respostas em português.**

## Para o ano que vem (não fazer agora)

- **Enviar modelos de documentos.** Pedido do professor, só para o ano que vem. Não iniciar sem ele pedir. (Hoje a aba Documentos do painel tem apenas o termo LGPD e a avaliação diagnóstica.)

## Planejado, antes de a turma começar (fazer só com plano validado pelo professor)

- **Registrar a alternativa escolhida pelo aluno.** Hoje a exportação guarda só acerto ou erro. Gravar a letra escolhida em cada resposta mostra quais distratores atraem os alunos e quais nunca são escolhidos (base para trocar distratores com dados). Mexe em três partes: esquema da exportação (`schema_version`), app do aluno (guardar a letra na resposta) e painel (importar e mostrar). Passos: (1) plano curto validado com o professor, (2) esquema e importação com compatibilidade para exportações antigas, (3) app, (4) painel e `analisar-questoes.mjs` passando a mostrar o distrator mais escolhido, (5) testes e `verificar.mjs`. Precisa ser feito **antes** de a turma começar: depois, os dados antigos ficam sem a letra. Não iniciar sem o professor pedir; modelo recomendado: Opus. **Atualização 04/12/2026:** entra no schema 2.0 do planejamento 2027 (`materiais/planejamento-2027.md`, Fase 2).

## Protocolo de economia de tokens (protocolo-token)

Origem: `.claude/skills/protocolo-token/` (comando `/protocolo-token`). Resumo das regras que valem aqui:

- **Público:** o dono é professor e não programa; explicar em português simples.
- **Idioma:** sempre PT-BR, inclusive resumos, avisos e mensagens de commit.
- **Limite de arquivo:** nenhum arquivo de código acima de 300 linhas (ideal abaixo de 200). Ao ler um acima do limite, propor plano de modularização antes de editar. Nunca editar arquivo acima do limite sem perguntar.
- **Exceções toleradas:** nenhuma. `componentes.css` foi dividido (agora `componentes.css` 195 linhas + `telas.css` 110).
- **Edição e leitura:** editar só o trecho, sem reescrever o arquivo. Ler só o necessário, com `grep` e intervalos de linhas. Arquivos de dados (`js/data/*.json`) nunca inteiros: localizar com `grep` e ler o trecho. O mesmo vale para `materiais/revisao-conteudo.md` (1800+ linhas, gerado por `exportar-revisao.mjs`): nunca ler inteiro, usar `grep` e intervalos.
- **Plano antes do código** em tarefas complexas, validado com o dono.
- **Comandos silenciosos:** usar `-q` ou filtrar a saída (`| tail -2`, `| grep -E "(FAIL|PASS|Error)"`). Nunca despejar logs inteiros.
- **Motores:** tarefa repetida (converter, conferir, corrigir em lote) vira script pequeno; propor ao dono antes e registrar em "Comandos úteis". Testes criados viram arquivos permanentes; procurar um existente antes de criar outro.
- **Sessão:** mudou de assunto, lembrar o dono de usar `/clear`; conversa longa na mesma tarefa, sugerir `/compact` com direcionamento. Só o dono executa esses comandos.
- **Vigia:** avisar em uma frase (motivo + ação) quando um arquivo se aproximar de 300 linhas, houver releitura desnecessária ou a mesma tarefa for feita à mão pela 2ª vez.
- **Próximo modelo (sempre, ao finalizar cada tarefa):** a última frase da resposta diz qual modelo é o melhor para a próxima tarefa do `HANDOFF.md` e por quê, em uma linha (Haiku: ajustes e conferências simples; Sonnet: edição de código ou conteúdo comum; Opus: plano difícil, mudança de arquitetura ou revisão pedagógica delicada). O dono dá `/clear` ao fim de cada tarefa, então a indicação precisa estar completa nessa linha.
- **Dicas ao dono (quando couber):** uma tarefa por conversa; indicar o arquivo com `@nome`; pedidos diretos; Sonnet ou Haiku para tarefas simples e Opus para planos difíceis; `/compact` perto de 50% de contexto.

### Comandos úteis

Rodar sempre na raiz do repositório, salvo indicação. Cada motor explica o uso no cabeçalho do próprio arquivo.

- **Verificação rápida (rodar antes de cada commit):** `node ferramentas/verificar.mjs` (tamanho dos arquivos, `ARQUIVOS` dos `sw.js`, testes unitários, os 5 conferidores de conteúdo e o de figuras; imprime OK/AVISO/FALHA).
- **Buscador de linhas:** `node ferramentas/buscar.mjs <arquivo|dados> <padrão> [--contexto N] [--max N]`; também `--linhas A-B`, `--id b01_q01`, `--resumo`. `dados` = JSON de `app-matematica-9ano/js/data/`. Usar no lugar de ler arquivos grandes.
- **Servir o app do aluno:** `cd app-matematica-9ano && python3 -m http.server 8080`. **Painel:** `cd painel-professor-9ano && python3 -m http.server 8081`.
- **Testes unitários:** `cd app-matematica-9ano && node --test 2>&1 | grep -E "^# (pass|fail)"` (idem em `painel-professor-9ano` e `ferramentas`).
- **Testes ponta a ponta (Playwright):** app do aluno com servidor ativo: `cd app-matematica-9ano && node tests/e2e-aluno.mjs` e `node tests/e2e-offline.mjs` (modo avião). Painel (sobe o próprio servidor): `cd painel-professor-9ano && node tests/e2e-painel.mjs` e `node tests/e2e-instalavel.mjs`.
- **Conteúdo:** `app-matematica-9ano/js/data/` (`blocos.json`, `licoes-loteN.json`, `questoes-loteN.json`). Ao mudar, subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`. Ao criar ou mudar questão, adicionar a conta em `ferramentas/calculo/solucoes.mjs`.
- **Motores de conferência:** `conferir-calculo.mjs [--detalhe]` (gabarito das 150 questões), `conferir-teoria.mjs` (padrão da seção 2.2 da especificação), `conferir-diagnostica.mjs` (avaliação Pré e Pós), `conferir-versoes.mjs` (`content_version` = `VERSAO` do `sw.js` e ficha `revisao-conteudo.md` em dia; não altera nada) e `conferir-estrutura.mjs` (4 alternativas, motivo de cada errada, tags, 5/6/4 por bloco, letras equilibradas). Formato 2027 (`conteudo-2027/`): `conferir-estrutura-2027.mjs` (leitor único em `ferramentas/conteudo/`). Todos já rodam no `verificar.mjs`, junto com o `conferir-figuras.mjs`.
- **Motor de figuras:** `node ferramentas/figuras/figura.mjs listar|buscar <palavra>|ver <molde> [dados] [--animado]|folha|conteudo|catalogo` e conferidor `conferir-figuras.mjs` (já no `verificar.mjs`). Guia, ordem de decisão e como criar molde novo: `ferramentas/figuras/LEIA.md`. Mudou um molde: rodar `figura.mjs catalogo`.
- **Migração para o formato 2027:** `node ferramentas/migrar-2027.mjs [--teste]` copia as 150 questões e as 10 lições de `js/data/` para `conteudo-2027/` pelo encaixe aprovado. Rodar de novo se o conteúdo antigo mudar (não duplica, mantém as questões novas).
- **Acerto por questão:** `analisar-questoes.mjs [pasta] [--min N] [--todas]` (taxa de acerto real x dificuldade marcada, a partir das exportações dos alunos; sem argumento usa os alunos fictícios). Não roda no `verificar.mjs`: serve depois que a turma usar o app.
- **Geradores:** `exportar-revisao.mjs` (ficha `materiais/revisao-conteudo.md`), `gerar-documentos.mjs` (4 PDFs em `painel-professor-9ano/documentos/`), `gerar-snapshots.mjs [--hoje AAAA-MM-DD] [--semente N]` (alunos fictícios para o painel; saída em `ferramentas/saida/`, fora do git). Rodar de novo se o texto ou o conteúdo mudar.
- Todo arquivo novo do app ou do painel entra na lista `ARQUIVOS` do respectivo `sw.js` (o `verificar.mjs` confere).
- Lint e build: não há (arquivos estáticos). Próximas tarefas: ver `HANDOFF.md`.

## Revisão 7º ano (ramo `revisao-setimo-ano`)

App separado do projeto principal, feito em 09/12/2026 para uma revisão pontual do 7º ano. Temas: regra de três simples (direta e inversa), juros simples (sem compostos), espaço amostral e probabilidade. Visual "Aprendendo com a Clau".

- **Onde está:** pasta `revisao-setimo-ano/`. O ramo `revisao-setimo-ano` tem tudo. O `main` recebe **só a pasta** e o cartão da página inicial (`index.html` da raiz): nada do 2027 e nada do `HANDOFF.md`.
- **Endereço:** https://jrsousa12.github.io/Matematica/revisao-setimo-ano/ (GitHub Pages, publicado do `main`). O artefato do claude.ai foi apagado a pedido do professor, e o QR code foi removido do app.
- **Abas:** Início, Conteúdo (um texto por tema), Atividades e Jogos.
  - Atividades: tema e nível (1, 2, 3 ou Misturado), rodadas de 10 questões, recorde por nível. Rota `#atividades-<tema>-<nível>`.
  - Jogos: memória (pares) e relâmpago (60 s; o erro tira 3 s e mostra a explicação).
- **Código:** ES modules sem build.
  - `js/app.js`: rotas por `#aba-sub` e registro do service worker.
  - `js/ui/`: telas, `questao-tela.js` (4 formatos: multipla, vf, numero, associar).
  - `js/motor/`: `corrigir.js`, `gerador.js` (do relâmpago), `util.js`.
  - `js/dados/`: `conteudo.js`, `questoes.js` (AUTORAIS + GERADAS), `questoes-geradas.js` (não editar à mão), `pares-memoria.js`.
  - `css/`: `tokens.css`, `layout.css`, `componentes.css`, `jogos.css`.
- **Instalável e sem internet:**
  - `manifest.webmanifest` e `sw.js`: rede primeiro com `no-cache` e limite de 3 s, depois cache; ao ativar, recarrega as janelas abertas.
  - Mudou qualquer arquivo: subir `VERSAO` no `sw.js`. Arquivo novo entra em `ARQUIVOS`.
- **Banco de questões:** 55 por tema (15 múltipla, 20 V/F meio a meio, 15 numéricas, 5 associar), com nível 1, 2 ou 3 (15 ou mais de cada).
  - 33 escritas à mão (ids `r01`–`r11`, `j01`–`j11`, `p01`–`p11`).
  - 132 do motor gerador (`r12`–`r55` etc.).
  - A primeira alternativa é a certa (a tela embaralha). `motivos` explicam as erradas; `erros` são as respostas erradas previstas das numéricas; `conta` só existe nas geradas.
- **Motores** (rodar na raiz do repositório):
  - **Gerador:** `node revisao-setimo-ano/ferramentas/gerar-questoes.mjs`.
    - Modelos por tema e nível em `revisao-setimo-ano/ferramentas/gerador/` (`base.mjs`, `regra.mjs`, `juros.mjs`, `prob.mjs`), com semente fixa.
    - Para mudar uma questão gerada, mude o modelo e rode de novo.
  - **Revisão:** `node revisao-setimo-ano/ferramentas/conferir-revisao.mjs [--detalhe]`.
    - Refaz a conta de toda questão com frações exatas (`ferramentas/calculo/racional.mjs`) e aplica as regras 2027 (com versão local quando faltam no `main`).
    - Confere as cotas por formato e nível e o V/F meio a meio.
    - Gera a ficha do professor `revisao-setimo-ano/revisao-questoes.md`.
- **Testes** (dentro de `revisao-setimo-ano/`):
  - `node --test` (unitários, 8).
  - `node tests/e2e-instalavel.mjs` (instalável e offline, porta 8086).
  - `node tests/e2e-atualizacao.mjs` (versão antiga é trocada pela nova na 1ª abertura, porta 8099).
- **Levar ao `main`:**
  1. Criar a cópia de trabalho: `git worktree add -B main-revisao <pasta temporária> origin/main`.
  2. Nela, trocar a pasta: `git rm -rq revisao-setimo-ano && git checkout revisao-setimo-ano -- revisao-setimo-ano`.
  3. Rodar os testes e o motor de revisão, fazer o commit e `git push origin HEAD:main`.
  4. Remover a cópia de trabalho e o ramo `main-revisao`.
- **Pendente:** o professor revisar as 132 questões geradas na ficha.
- **Destino:** depois do uso, o professor decide se exclui o ramo ou se leva a revisão para o app principal.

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

