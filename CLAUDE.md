# CLAUDE.md — App de Matemática 9º Ano

Este arquivo é carregado automaticamente em toda sessão e contém **como trabalhar** neste repositório.
A **especificação completa v3.0** (fonte de verdade do projeto) está em `ESPECIFICACAO.md`: não é carregada sozinha; consultar só o trecho necessário com `node ferramentas/buscar.mjs ESPECIFICACAO.md "<assunto>" --contexto 3` (ou `--linhas A-B`).

O estado atual, as decisões já tomadas e o formato dos arquivos de conteúdo estão em `HANDOFF.md`.
Leia-o antes de começar qualquer tarefa e atualize-o ao terminar.

## Como trabalhar

- **Uma parte por vez.** Faça só a tarefa pedida, mostre o resultado e pare. Não avance para a próxima parte sem o professor pedir.
- **Partes pequenas:** cada entrega deve caber em poucos arquivos e poder ser revisada rapidamente.
- **Antes de editar:** leia os arquivos envolvidos. Não reescreva arquivos que já funcionam sem necessidade.
- **Ao terminar uma parte:** atualize a tabela "Estado atual" e a lista "Próximos passos" do `HANDOFF.md`; registre lá qualquer decisão nova que não esteja na especificação.
- **Conteúdo pedagógico** (lições e questões) é do professor-autor: proponha, mas não publique conteúdo sem revisão.
- **Respostas em português.**

## Para o ano que vem (não fazer agora)

- **Enviar modelos de documentos.** Pedido do professor, só para o ano que vem. Não iniciar sem ele pedir. (Hoje a aba Documentos do painel tem apenas o termo LGPD e a avaliação diagnóstica.)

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
- **Dicas ao dono (quando couber):** uma tarefa por conversa; indicar o arquivo com `@nome`; pedidos diretos; Sonnet ou Haiku para tarefas simples e Opus para planos difíceis; `/compact` perto de 50% de contexto.

### Comandos úteis

- Servir o app do aluno: `cd app-matematica-9ano && python3 -m http.server 8080` (abrir `http://localhost:8080`).
- Conteúdo: `app-matematica-9ano/js/data/` (`blocos.json`, `licoes-loteN.json`, `questoes-loteN.json`). Ao mudar conteúdo, subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`.
- Teste de ponta a ponta do app do aluno: com o servidor ativo, `cd app-matematica-9ano && node tests/e2e-aluno.mjs` (Playwright; simula datas com `page.clock`; imprime OK/FALHA por verificação).
- Testes unitários do motor: `cd app-matematica-9ano && node --test 2>&1 | grep -E "^# (pass|fail)"` (não precisa de servidor).
- Painel do professor: servir com `cd painel-professor-9ano && python3 -m http.server 8081`; testes unitários com `cd painel-professor-9ano && node --test 2>&1 | grep -E "^# (pass|fail)"`; ponta a ponta com `node tests/e2e-painel.mjs` (sobe o próprio servidor e usa os snapshots de teste).
- Verificação rápida (motor): `node ferramentas/verificar.mjs` (na raiz). Confere a regra dos 300 linhas, a lista `ARQUIVOS` do `sw.js` e roda os testes unitários. Imprime só OK/AVISO/FALHA. Rodar antes de cada commit.
- Snapshots de teste para o painel (motor): `node ferramentas/gerar-snapshots.mjs [--hoje AAAA-MM-DD] [--semente N]`. Gera 24 alunos fictícios (faixas alta, média, baixa, risco de acerto e sem exportar), 1 exportação antiga repetida e 9 arquivos com defeito em `problemas/`. Usa as regras reais do motor do app. A saída vai para `ferramentas/saida/snapshots/` (fora do git).
- Teste de modo avião (Android pequeno, CPU lenta): com o servidor ativo, `cd app-matematica-9ano && node tests/e2e-offline.mjs`.
- Ficha de revisão do conteúdo (motor): `node ferramentas/exportar-revisao.mjs` gera `materiais/revisao-conteudo.md` (lições e questões legíveis, com caixas para o professor). Rodar de novo se o conteúdo mudar.
- Motor de cálculo (motor): `node ferramentas/conferir-calculo.mjs [--detalhe]` confere o gabarito das 150 questões com contas exatas (frações, decimais, %). Contas escritas à mão em `ferramentas/calculo/solucoes.mjs` (`SOLUCOES` e `LIDAS`); ao criar ou mudar questão, adicionar a conta. Testes: `node --test ferramentas/calculo/`. O `verificar.mjs` já roda tudo (divergência vira AVISO).
- Motor de teoria (motor): `node ferramentas/conferir-teoria.mjs` confere o padrão da seção 2.2 (3 a 4 parágrafos de até 40 palavras, 3 exemplos com passos e resposta, 15 questões por bloco, 5/6/4 por dificuldade, proporção de contextualizadas, SAEB, explicações, sem emoji nem imagem). O `verificar.mjs` roda (desvio vira AVISO).
- Avaliação diagnóstica (motor): `node ferramentas/conferir-diagnostica.mjs` confere o gabarito das versões A (Pré) e B (Pós) com contas exatas (contas em `ferramentas/calculo/solucoes-diagnostica.mjs`) e a distribuição das letras. O `verificar.mjs` roda.
- Testes do `session-runner` e `resumos`: `tests/motor-runner.test.mjs`, com banco falso em memória (`tests/auxiliar-banco-falso.mjs`); entram no `node --test` do app.
- Painel instalável (PWA): `cd painel-professor-9ano && node tests/e2e-instalavel.mjs` (sobe o próprio servidor; confere manifesto, ícones, erros de instalação do Chrome e abertura sem internet). Todo arquivo novo do painel entra na lista `ARQUIVOS` do `painel-professor-9ano/sw.js` (o `verificar.mjs` confere).
- Documentos do painel (motor): `node ferramentas/gerar-documentos.mjs` gera os 4 PDFs da aba Documentos em `painel-professor-9ano/documentos/` (termo LGPD, avaliação diagnóstica Versão A, Versão B e gabarito) a partir de `materiais/avaliacao-diagnostica.md` e `ferramentas/documentos/termo.html`. Rodar de novo se o texto mudar; os PDFs novos já estão na lista do `sw.js` do painel.
- Buscador de linhas (motor): `node ferramentas/buscar.mjs <arquivo|dados> <padrão> [--contexto N] [--max N]` mostra só as linhas que casam (padrão = regex, sem diferenciar maiúsculas; máx. 40 por padrão; linhas cortadas em 200 caracteres). Também: `--linhas A-B` (intervalo), `--id b01_q01` (item de conteúdo pelo `id` ou `bloco_id`) e `--resumo` (tamanho do arquivo). `dados` = todos os JSON de `app-matematica-9ano/js/data/`. Usar no lugar de ler arquivos grandes. Testes: `ferramentas/buscar.test.mjs`.
- Lint e build: não há (arquivos estáticos).
- Arquivos gerados automaticamente: `ferramentas/saida/` (snapshots de teste; não editar nem versionar).
- Próximas tarefas: ver `HANDOFF.md`.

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

