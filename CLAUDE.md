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
- **App principal e app tester (desde 17/12/2026, `materiais/app-tester.md`):** o ramo `main` é o app principal (alunos) e o ramo `teste` é o app tester (endereço `/teste/`, faixa vermelha, banco, preferências e caches próprios via `js/util/ambiente.js`). Toda tarefa vai **primeiro para o `teste`**; só depois do "aprovado" do professor passa para o `main`. Nunca usar `localStorage`, banco ou cache com nome fixo: chaves com `chave()` de `js/util/ambiente.js`, caches com o `PREFIXO` do `sw.js`. Teste: `node tests/e2e-ambiente.mjs`.

## Para o ano que vem (não fazer agora)

- **Enviar modelos de documentos.** Pedido do professor, só para o ano que vem. Não iniciar sem ele pedir. (Hoje a aba Documentos do painel tem apenas o termo LGPD e a avaliação diagnóstica.)

## Planejado, antes de a turma começar (fazer só com plano validado pelo professor)

- **Registrar a alternativa escolhida pelo aluno.** Hoje a exportação guarda só acerto ou erro. Gravar a letra escolhida em cada resposta mostra quais distratores atraem os alunos e quais nunca são escolhidos (base para trocar distratores com dados). Mexe em três partes: esquema da exportação (`schema_version`), app do aluno (guardar a letra na resposta) e painel (importar e mostrar). Passos: (1) plano curto validado com o professor, (2) esquema e importação com compatibilidade para exportações antigas, (3) app, (4) painel e `analisar-questoes.mjs` passando a mostrar o distrator mais escolhido, (5) testes e `verificar.mjs`. Precisa ser feito **antes** de a turma começar: depois, os dados antigos ficam sem a letra. Não iniciar sem o professor pedir; modelo recomendado: Opus. **Atualização 04/12/2026:** entra no schema 2.0 do planejamento 2027 (`materiais/planejamento-2027.md`, Fase 2). **Atualização 09/12/2026:** plano validado (`materiais/plano-fase2.md`); feitos o formato (`materiais/schema-2.0.md`), o validador e o conversor do painel e a gravação da letra no app (versão 1.3.4). **10/12/2026:** partes 2d e 2e feitas (montador do 2.0, alunos fictícios no 2.0, distratores no `analisar-questoes.mjs`). Fase 2 concluída; a tela do painel com distratores fica na Fase 5.

## Funcionalidades dos outros projetos, em etapas (na fila de próximas tarefas desde 12/12/2026)

- **Onde:** `materiais/funcionalidades/` (levantamento de 11/12/2026 nos 7 outros repositórios do professor). `LEIA.md` tem as regras, a tabela de situação das 13 etapas e o que já temos; cada etapa é um arquivo (`etapa-01-aplicativo.md` a `etapa-13-outros.md`), com itens F1.1, F1.2…: o que é, onde ver no outro projeto, como fica no 9º ano, o que mexe, o que decidir, tamanho e modelo.
- **Fila:** a pedido do professor (12/12/2026), as etapas são as próximas tarefas, na ordem da fila do `HANDOFF.md` ("Fila de próximas tarefas"). A Etapa 2 do visual (16/12/2026) passa à frente nesse dia.
- **Ordem sugerida:** 1 aplicativo essencial · 2 acessibilidade e perfis · 3 prática (caderno de erros, Anterior) · 4 apoio à lição (Reveja, glossário, flashcards) · 5 prova e tempo · 6 tipos de questão novos · 7 motivação · 8 jogos rápidos · 9 jogos e laboratórios · 10 estudo extra · 11 painel e tarefas por link · 12 ferramentas do professor · 13 decisões maiores. O professor pode mudar a ordem.
- **Como fazer:** uma etapa por conversa, um item por vez; plano curto validado antes do código (sempre nos itens "Decidir"); prioridade para a Etapa 2 do visual (16/12/2026) e para o que estiver aberto no `HANDOFF.md`. Ao terminar um item: marcar na tabela do `LEIA.md` (✅ e data), atualizar `HANDOFF.md` e registrar decisões em `REFERENCIA.md`. Item recusado: ❌ com o motivo, e não propor de novo.
- **Código dos outros projetos:** repositórios públicos; baixar só para ler na pasta temporária da sessão (`git clone -q --depth 1 https://github.com/jrsousa12/<repositório>.git`), ler só o arquivo indicado e adaptar às regras daqui (Dexie, módulos, tokens, SVG sem emojis, até 300 linhas).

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
- **Testes ponta a ponta (Playwright):** app do aluno com servidor ativo: `cd app-matematica-9ano && node tests/e2e-aluno.mjs`, `node tests/e2e-telas.mjs` (formatos, lição, mapa, diagnóstica, restaurar) e `node tests/e2e-offline.mjs` (modo avião), `node tests/e2e-simulado.mjs` (mini-simulado e simulado com código) e `node tests/e2e-configuracoes.mjs` (tela Configurações), `node tests/e2e-caderno.mjs` (caderno de erros e treino dos erros), `node tests/e2e-anterior.mjs` (botão Anterior, só leitura), `node tests/e2e-refazer.mjs` (refazer só os erros, sem XP), `node tests/e2e-tentativa.mjs` (nova tentativa depois do erro), `node tests/e2e-aparelho.mjs [--fotos]` (instalar o app, tema claro/escuro/automático e tela cheia; fotos em `ferramentas/saida/fotos-aparelho/`), `node tests/e2e-licao.mjs [--fotos]` (lição no formato V6.5; fotos em `ferramentas/saida/fotos-licao/`), `node tests/e2e-ceu.mjs [--fotos]` (abertura, cadastro em 2 passos e tour, mapa do céu, habilidade, Loja, dica e Perfil; fotos em `ferramentas/saida/fotos-ceu/`), `node tests/e2e-telas-grandes.mjs [--fotos]` (celular, tablet e computador, 2 colunas, coluna de leitura, ajuste da letra e teclado do computador; com `--fotos`, fotos claro/escuro em `ferramentas/saida/fotos-telas-grandes/`). `node tests/e2e-estudo.mjs` (Reveja, glossário e termos na lição, colinhas, curiosidade do dia e "Quero ler mais"). `node tests/e2e-prova.mjs` (contagem para a prova, plano da véspera, meta de treino e treino relâmpago com pausa e recorde). `node tests/e2e-motivacao.mjs` (acertos seguidos, confete e compartilhar o resultado). `node tests/e2e-cartas.mjs` (cartas colecionáveis e aviso "Carta nova!"). `node tests/e2e-extras.mjs` (fonte da questão, ficha para imprimir e tabelas). `node tests/e2e-tipos.mjs` (tipos novos de questão da Etapa 6, montados sem banco). `node tests/e2e-visuais.mjs [--fotos]` (troca entre Constelação, Caderno e Arquipélago; fotos em `ferramentas/saida/fotos-visuais/`). `node tests/e2e-jogos.mjs` (tela "Jogos e laboratórios" e moldura dos jogos rápidos: placar, correção, recorde, 5 moedas até 3 partidas por dia). `node tests/e2e-voz.mjs` (alto-falante na questão, na lição e no simulado, "ler sozinho" e escolha da voz, com voz falsa). Aviso de versão nova no app e no painel e notificação do app (sobe os próprios servidores com cópia das pastas; usa o Chromium completo): `cd app-matematica-9ano && node tests/e2e-versao.mjs`. Painel (sobe o próprio servidor): `cd painel-professor-9ano && node tests/e2e-painel.mjs`, `node tests/e2e-planejar.mjs` (Liberação, Simulados, Habilidades e relatório por habilidade) e `node tests/e2e-instalavel.mjs`.
- **Conteúdo:** o app usa `app-matematica-9ano/js/data/2027/` (gerado de `conteudo-2027/`) e `js/data/calendario.json` (liberação); `blocos.json` e os lotes antigos ficam só para a migração. Ao mudar, subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`. Ao criar ou mudar questão, adicionar a conta em `ferramentas/calculo/solucoes.mjs`.
- **Motores de conferência:** `conferir-calculo.mjs [--detalhe]` (gabarito das 150 questões), `conferir-teoria.mjs` (padrão da seção 2.2 da especificação), `conferir-diagnostica.mjs` (avaliação Pré e Pós), `conferir-versoes.mjs` (`content_version` = `VERSAO` do `sw.js` e ficha `revisao-conteudo.md` em dia; não altera nada) e `conferir-estrutura.mjs` (4 alternativas, motivo de cada errada, tags, 5/6/4 por bloco, letras equilibradas). Formato 2027 (`conteudo-2027/`, leitor único em `ferramentas/conteudo/`): `conferir-estrutura-2027.mjs`, `conferir-calculo.mjs --2027` e `conferir-teoria-2027.mjs`. Todos já rodam no `verificar.mjs`, junto com o `conferir-figuras.mjs`.
- **Motor de figuras:** `node ferramentas/figuras/figura.mjs listar|buscar <palavra>|ver <molde> [dados] [--animado]|folha|conteudo|catalogo` e conferidor `conferir-figuras.mjs` (já no `verificar.mjs`). Guia, ordem de decisão e como criar molde novo: `ferramentas/figuras/LEIA.md`. Mudou um molde: rodar `figura.mjs catalogo`.
- **Migração para o formato 2027:** `node ferramentas/migrar-2027.mjs [--teste]` copia as 150 questões e as 10 lições de `js/data/` para `conteudo-2027/` pelo encaixe aprovado. Rodar de novo se o conteúdo antigo mudar (não duplica, mantém as questões novas). Mudança só no formato 2027 de uma questão antiga (ex.: figura) vai em `AJUSTES` de `ferramentas/conteudo/migracao.mjs`, nunca à mão no `conteudo-2027/`.
- **Publicar o conteúdo 2027 no app:** `node ferramentas/publicar-conteudo.mjs` copia `conteudo-2027/` para `app-matematica-9ano/js/data/2027/` (um arquivo por bimestre) e para `painel-professor-9ano/js/data/2027/`, e copia os motores de código do app (liberação, simulado, distratores) para `painel-professor-9ano/js/compartilhado/`. Rodar também quando mudar um desses motores no app; nunca editar `js/compartilhado/` à mão. Rodar sempre que `conteudo-2027/` mudar e subir `content_version`/`VERSAO`; o `conferir-versoes.mjs` acusa cópia velha. Nunca editar `js/data/2027/` à mão.
- **Exportar para o Kahoot:** `node ferramentas/exportar-kahoot.mjs --habilidade 9N1.5 [--quantidade 20] [--tempo 30]` gera `ferramentas/saida/kahoot-<hab>.xlsx` (escolha e V/F; pula numérica, figura e texto longo).
- **Ler e extrair .zip:** `node ferramentas/extrair-zip.mjs arquivo.zip --listar` ou `--para pasta-nova [--so .json]` (motor próprio em `ferramentas/zip/leitor-zip.mjs`, sem biblioteca; lê sem compressão e deflate; recusa caminho que foge da pasta, zip com senha, zip64, zip bomba e arquivo corrompido). Extrair sempre para pasta nova e vazia.
- **Código de simulado:** `node ferramentas/gerar-codigo-simulado.mjs --bimestre N [--habilidades 9N1.5,9N2.1] [--quantidade 20] [--semente N]` gera o código `S-XXXX-XXXX` e lista a prova; `--ler S-XXXX-XXXX` mostra o que um código guarda. Usa o conteúdo publicado em `js/data/2027/`.
- **Acerto por questão:** `analisar-questoes.mjs [pasta] [--min N] [--todas]` (taxa de acerto real x dificuldade marcada e distratores: errada mais escolhida e alternativa que nunca sai; lê 1.0 e 2.0; sem argumento usa os alunos fictícios de `snapshots-2.0`). Não roda no `verificar.mjs`: serve depois que a turma usar o app.
- **Produção de questões (Fase 6, concluída):** três fontes, um só caminho: `rascunho` → ficha do lote para o professor → `aprovar-lote` → banco.
  - **Gemini:** `node ferramentas/gerar-pedido-ia.mjs --bimestre 1 [--quantidade 20] [--tipos-novos]` (ou `--habilidade 9N1.11`; `--tipos-novos` pede ~30% de lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado) cria os pedidos em `materiais/pedidos-gemini/`; a resposta do Gemini salva em arquivo vai para `node ferramentas/receber-lote.mjs resposta.json --habilidade 9N1.11 [--lote nome]`.
  - **Gerador por variação:** `node ferramentas/gerar-variacoes.mjs --listar | --modelo <nome> --quantidade 8 [--semente 7] | --modelo <nome> --amostra | --amostra-todos` (modelos em `ferramentas/geradores/modelos/`, um arquivo por habilidade; máximo 12 por modelo; fichas dos modelos em `materiais/modelos-variacao/`, o professor aprova o modelo).
  - **Professor:** escreve no formato de `materiais/modelo-questao-professor.md` (tipos novos: `modelo-questao-professor-tipos-novos.md`) e roda `node ferramentas/converter-professor.mjs arquivo.md [--lote nome]`.
  - **Rascunho e ficha:** os três gravam em `conteudo-2027/rascunho/<lote>.json` (o app, o painel e o `publicar-conteudo` não leem) e `materiais/lotes/<lote>.md` (ficha para o professor revisar, com avisos). `node ferramentas/conferir-lote.mjs <lote>` reconfere depois de mexer à mão.
  - **Aprovar:** só depois do "aprovado" do professor: `node ferramentas/aprovar-lote.mjs <lote> [--menos 9N1.11_q055,q060]` dá IDs definitivos, grava em `conteudo-2027/questoes/`, roda `publicar-conteudo` e `exportar-revisao-2027`. Falta à mão subir `content_version` (blocos.json) e `VERSAO` (sw.js do app).
  - A questão guarda a `conta` (campo só do conferidor: o `conferir-calculo` lê; o `publicar-conteudo` retira). Testes: `ferramentas/ia/`, `ferramentas/geradores/`, `ferramentas/lote/`, `ferramentas/professor/`.
- **Lição nova (formato V6.5):** escrever em `conteudo-2027/rascunho/licao-<hab>.json` e rodar `node ferramentas/conferir-licao.mjs <arquivo>` (confere e grava uma ficha por lição, `materiais/lotes/licao-<id>.md`, para o professor; ID das lições novas `<hab>_l01`, `<hab>_l02`..., várias por habilidade). Aprovada, mover para `conteudo-2027/licoes/<hab>.json` e rodar `publicar-conteudo`.
- **Trabalho para o Gemini:** `materiais/para-gemini/LEIA.md` lista o que vale produzir fora (questões, glossário, curiosidades, lições, lógica de jogos) e como devolver.
- **Geradores:** `exportar-revisao.mjs` (ficha `materiais/revisao-conteudo.md`), `exportar-revisao-2027.mjs` (ficha por habilidade `materiais/revisao-conteudo-2027.md`; mesma regra: nunca ler inteira), `gerar-documentos.mjs` (4 PDFs em `painel-professor-9ano/documentos/`), `gerar-snapshots.mjs [--hoje AAAA-MM-DD] [--semente N] [--schema 2.0]` (alunos fictícios para o painel; saída em `ferramentas/saida/`, fora do git; no 2.0 vão para `snapshots-2.0/`, com a letra escolhida e distratores realistas). Rodar de novo se o texto ou o conteúdo mudar.
- Todo arquivo novo do app ou do painel entra na lista `ARQUIVOS` do respectivo `sw.js` (o `verificar.mjs` confere).
- Lint e build: não há (arquivos estáticos). Próximas tarefas: ver `HANDOFF.md`.

## Identidade visual do app do aluno (V6, a partir de 11/12/2026)

- **Três visuais, o aluno escolhe** (plano `materiais/plano-visual-v6-escolha.md`; plano geral `materiais/plano-visual-v6.md`): **Constelação** (`ceu`, "o céu é a jornada, a folha é o estudo"), **Caderno de campo** (`caderno`) e **Arquipélago** (`ilhas`). Pranchas das 13 telas nas 3 direções e o guia: https://claude.ai/artifact/Et4JzcjCzr2EVAAEMYu6xp.
- **Ordem combinada:** Etapa 1 só a Constelação (V6.1 guia aprovado, V6.2 fundação feita, depois V6.2b Configurações e V6.3 a V6.5); **Etapa 2 na quarta-feira 16/12/2026, depois das 19h** (quando os limites do professor renovam; lembrete agendado às 19h15): Caderno, tela "Escolha o seu visual" com prévia de 4 telas, Arquipélago. Antes da Etapa 2, só a Constelação.
- **Decisões do professor:** referência Brawl Store (Supercell) para a Loja; mascote depois; som ligado por padrão (simulado em silêncio, sem moedas e sem dica); moedas com 3 usos numa Loja, 4º botão da barra; Configurações pela engrenagem do Perfil; essencial antes da turma.
- **Como funciona:** marca `<html data-visual="ceu">`; cores de cada visual em `css/tokens-<visual>.css` (mesmos nomes de token); regras em `css/visual-<visual>.css`, todas presas à marca e só com `var()`; ícones coloridos em `js/ui/icones-<visual>.js` (cores `--ic-*`); nomes, palavras e níveis em `js/ui/visual.js` (`palavra`, `nomeDoNivel`: 10 níveis em 5 nomes); escolha guardada em `mat9_visual` (`js/db/preferencias.js`). Valores da Constelação: `materiais/guia-visual-constelacao.md`. Detalhes: `REFERENCIA.md`, "Visual V6.2".
- **Céu e folha:** telas com a barra de baixo ficam no céu (texto claro); telas de estudo e todo cartão ficam na folha (tinta escura). Peças com "degrau" (contorno 3 px, sombra sólida 5 px), um botão amarelo por tela, certo em verde e errado em coral, sempre com ícone.
- **Letras dentro do app:** Lexend (texto) e Lilita One (títulos e botões; só peso 400, usar `--peso-titulo`), em `fontes/` com a licença OFL; nunca carregar letra da internet.
- Cores e medidas só em `css/tokens.css` e nos `css/tokens-<visual>.css` (claro e escuro); não espalhar cor fixa nas telas. Conferir contraste mínimo de 4,5 no texto.
- **Sem emojis**: ícones desenhados em SVG. Mascote adiado pelo professor.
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

