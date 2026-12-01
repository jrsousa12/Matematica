# HANDOFF — App de Matemática 9º Ano

Leia isto antes de mexer no código. A especificação completa (v3.0) está em `ESPECIFICACAO.md` e é a fonte de verdade;
aqui está só o que foi feito, as decisões tomadas e o que falta.

## Estado atual

| Parte | Situação |
| :--- | :--- |
| `app-matematica-9ano/` (PWA do aluno) | **Funciona.** `tests/e2e-aluno.mjs` (19 verificações) cobre cadastro, missão, retomada, lição, desafio, exportação, freeze/streak e avanço de bloco. |
| Conteúdo (`content_version` 1.2.1) | **Completo: 10 lições + 150 questões** em 3 lotes (blocos 1–3, 4–6, 7–10). Contas conferidas. Letras certas equilibradas (A 38, B 38, C 37, D 37). Frações em `<span class="frac">`. |
| `materiais/avaliacao-diagnostica.md` | Avaliação diagnóstica Pré (Versão A) e Pós (Versão B), 20 questões SAEB, com gabarito. Gabarito conferido e redistribuído (5 A, 5 B, 5 C e 5 D em cada versão; "Todos/Todas..." fica sempre em D). É material de papel, o app não usa. |
| Ícones PNG do PWA | Gerados a partir de `icons/icone.svg`. |
| `painel-professor-9ano/` | **Completo (partes 3.1 a 3.7) e testado:** validador, importação com desfazer, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações, aba Documentos e instalável. |
| Testes automatizados | E2E (Playwright): `tests/e2e-aluno.mjs`, `e2e-offline.mjs`, `e2e-painel.mjs`, `e2e-instalavel.mjs`. Unitários (`node --test`): 65 no app, 27 no painel, 11 em `ferramentas/`. |

## Motores (ferramentas/)

- `verificar.mjs`: regra dos 300 linhas, `ARQUIVOS` do `sw.js` e testes unitários. Exceções de tamanho ficam na constante `EXCECOES`.
- `gerar-snapshots.mjs` + `simulador.mjs`: alunos fictícios ("Aluno Teste NN", RA 900001 em diante) simulados com as regras reais do app; mesma semente, mesmos arquivos. Em `problemas/`: 9 arquivos com defeito (JSON quebrado, schema errado, turma diferente e 3 avisos leves).
- `buscar.mjs`: buscador de linhas para não ler arquivos grandes inteiros (padrão, intervalo, `--id` de questão/bloco, `--resumo`). Uso em "Comandos úteis" do `CLAUDE.md`.
- `conferir-calculo.mjs`, `conferir-teoria.mjs` e `conferir-diagnostica.mjs`: conferidores de conteúdo (gabarito, padrão da seção 2.2 e avaliação diagnóstica). O `verificar.mjs` roda os três.

## Regras obrigatórias (da especificação)

- Máximo de ~250–300 linhas por arquivo `.js`/`.css`, responsabilidade única.
- Zero regra de negócio em `js/ui/` (a UI só renderiza e chama funções de `js/motor/`).
- Dexie global (`vendor/dexie.min.js`), stores em português. Sem build, sem npm: ES modules puros.
- Datas sempre no fuso local do dispositivo (usar `js/util/datas.js`, nunca `toISOString()` para dia).
- Sem emojis na interface. Textos de UI em português com acentos.

## Mapa do PWA do aluno

```
js/app.js            boot: storage.persist, SW, seed, rotinaDiaria, router
js/router.js         rotas por hash: #/onboarding #/home #/trilha #/licao/:id #/pratica #/resultado #/perfil[/exportar]
js/util/datas.js     hoje(), somarDias, diferencaDias, semanaIso, isoLocal (com offset -03:00)
js/util/ids.js       novoId(), embaralhar()
js/db/schema.js      stores Dexie + progressoInicial() + CONFIG_PADRAO
js/db/seed.js        carrega js/data/*.json só quando content_version muda (não apaga progresso)
js/db/progress-repo.js  todo acesso ao banco (gravarResposta e gravarConclusao são transações)
js/motor/streak.js        freeze semanal e streak (funções puras)
js/motor/gamification.js  XP, moedas, níveis, 12 badges (puras)
js/motor/adaptive.js      domínio, fila de revisão, modo adaptativo, avanço de bloco (puras)
js/motor/session-builder.js  planejarSessao, nivelAlvo, escolherProxima, escolherDesafio (puras)
js/motor/session-runner.js   orquestra: iniciarMissao, responder, concluirSessao, rotinaDiaria (usa o repo)
js/motor/cadastro.js      validação de turma/nome/RA e criação do perfil
js/motor/resumos.js       view-models para home, trilha e perfil
js/export/snapshot.js     JSON schema 1.0, download, navigator.share, copiar
js/ui/*.js                telas (comum.js = esc, toast, modal)
sw.js                     cache offline; lista ARQUIVOS precisa conter todo arquivo novo
```

## Decisões tomadas (não estão explícitas na especificação)

- **Registros únicos** (`perfil`, `progresso`, `export_log`) usam `key: "aluno"`. `meta` e `config` usam `{ key, value }`.
- **Campos extras em `progresso`:** `bloco_atual`, `bloco_inicio`, `blocos_concluidos[]`, `dias_congelados[]`, `sequencia_acertos`. O snapshot exporta `bloco_atual`, `blocos_concluidos` e `ultima_missao_data` além do schema 1.0 (o validador do painel deve aceitar campos extras).
- **Sessão escolhe a próxima questão em tempo real** (não é pré-montada), porque a dificuldade depende do acerto anterior. `sessao_atual` guarda `fontes[]` (`atual`/`revisao`), `itens[]` respondidos e `corrente` (questão exibida). É salva a cada resposta.
- **Curva de dificuldade:** alvo `[1,2,3,2,1]`; se acertou, sobe no máximo +1; se errou, não sobe. Modo reforço (<50% nas últimas 10, mínimo 5 respostas) limita a "média" e prioriza erradas. Modo dominado (≥80%) usa 2 atuais + 3 revisões.
- **"1º dia de bloco"** = `bloco_inicio === hoje` ou nenhuma resposta do bloco antes de hoje → 5 questões do bloco atual. Sem bloco anterior disponível, também 5 do atual.
- **Avanço de bloco:** checado no boot e ao fim de cada sessão. Por tempo, o novo `bloco_inicio` = anterior + 7 dias (aluno ausente acompanha o ritmo da turma, pode avançar vários blocos). +100 XP/+50 moedas só se o aluno respondeu algo no bloco. Só avança se o próximo bloco tem questões.
- **Streak/freeze:** no boot, cada dia perdido até ontem consome o freeze da sua semana ISO; se não houver, `streak_atual = 0` e a próxima missão recomeça em 1. Bônus de streak só na 1ª missão do dia; +20 de missão em toda missão.
- **Desafio diário:** 1 por dia (`config.desafio_data`), questão difícil do bloco atual ou anteriores; +15 XP só se acertar. Não conta para streak.
- **Código da turma** vem de `blocos.json` (`turma.codigo`); o onboarding só aceita esse código.
- **Lembrete de exportação:** a partir de 7 dias desde a última exportação (ou desde o cadastro).

## Formato do conteúdo (o que `seed.js` espera)

`js/data/blocos.json`
```json
{
  "content_version": "1.0.0",
  "turma": { "codigo": "9A-2027", "nome": "9º Ano A" },
  "lotes": ["lote1"],
  "blocos": [
    { "id": 1, "ordem": 1, "titulo": "Adição e subtração com naturais", "camada": "1 — Fundamentos", "descricao": "..." }
  ]
}
```
Liste os 10 blocos (os sem questões aparecem como "Em breve"). Para publicar um lote novo: criar `licoes-loteN.json` e `questoes-loteN.json`, adicionar `"loteN"` em `lotes`, subir `content_version`, adicionar os arquivos em `sw.js` e mudar `VERSAO` lá.

`js/data/licoes-lote1.json` (array)
```json
[{
  "bloco_id": 1,
  "titulo": "Adição e subtração com naturais",
  "paragrafos": ["até 40 palavras cada, 3 a 4 parágrafos"],
  "exemplos": [
    { "titulo": "Exemplo 1 — ...", "enunciado": "...", "passos": ["Passo 1: ...", "Resposta: ..."] },
    { "titulo": "Exemplo 2 — ...", "enunciado": "...", "passos": ["..."] },
    { "titulo": "Exemplo 3 — ... (SAEB)", "enunciado": "...", "passos": ["..."] }
  ]
}]
```
Um passo que começa com "Resposta:" aparece em negrito. Também é aceito o formato antigo (`tipo` + campo `resposta`).

`js/data/questoes-lote1.json` (array, 15 por bloco: 5 `facil`, 6 `media`, 4 `dificil`)
```json
[{
  "id": "b01_q01", "bloco_id": 1, "tipo": "objetiva",
  "dificuldade": "facil", "contextualizada": false, "habilidade_saeb": "D19", "ativa": true,
  "enunciado": "Quanto é 2.345 + 1.432?",
  "alternativas": ["3.677", "3.777", "913", "3.787"],
  "correta": "B",
  "explicacao_acerto": "...", "explicacao_erro": "..."
}]
```
- `correta` é a **letra** (A–D); `alternativas` em ordem A–D, sem embaralhamento no app. Se o conteúdo vier com `correta` igual ao texto da alternativa, converta para a letra.
- **Varie a posição da correta** (≈ 4/4/4/3 por bloco). O Lote 1 veio com quase tudo em A e foi reembaralhado.
- `tipo` é ignorado pelo app (o Lote 1 usa `"multipla_escolha"`).
- HTML simples permitido: `<sup>`, `<sub>`, frações `<span class="frac"><span>3</span><span>4</span></span>`. Usar `−` (U+2212), `×`, `÷`.
- Distratores = erros reais do 9º ano. Variar a posição da correta.
- Proporção contextualizada: blocos 1–5 com 7–8 de 15; blocos 6–10 com 9 de 15.

## Próximos passos (só o que está aberto)

1. **Revisão pedagógica do conteúdo (professor):** ficha pronta em `materiais/revisao-conteudo.md` (gerada por `ferramentas/exportar-revisao.mjs`; não ler inteira, ver `CLAUDE.md`). Falta o professor revisar e passar as correções.
2. **Rituais e survey:** `materiais/rituais-semanais.md` é rascunho, aguarda revisão do professor.
3. **Conferir no `HANDOFF.md` e nos materiais o ano de 2027** (o código da turma já é `9A-2027`; o termo e as datas impressas devem bater).
4. Itens só quando o professor pedir (ver `CLAUDE.md` e "Ideias futuras"): modelos de documentos (ano que vem) e fluxo com outra IA.

## Histórico (já feito, para consulta)

- Testes do app do aluno (`tests/e2e-aluno.mjs`, inclui avanço por 20 questões e 80% e modos reforço/dominado) e testes unitários de `js/motor/` (`tests/motor-*.test.mjs`).
- Painel do professor, partes 3.1 a 3.7 (casca, validador, importação em lote, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações): todas feitas e testadas.
4. QA da seção 7.1 (modo avião, Android de entrada): roteiro pronto em `materiais/roteiro-qa.md`; **QA nos 2 aparelhos físicos concluído pelo professor (sem bugs críticos relatados).** Simulado também: `tests/e2e-offline.mjs` (modo avião, Android pequeno, CPU 4x mais lenta) passa.
   - Motor de cálculo pronto (`ferramentas/conferir-calculo.mjs`): gabarito das 150 conferido (47 automáticas, 97 por conta escrita, 6 por leitura). Achado b08_q11 corrigido (B = 1/30; `content_version` 1.1.2).
   - Motor de teoria pronto (`ferramentas/conferir-teoria.mjs`). Desvios corrigidos: parágrafos longos nos blocos 1 e 2 (1.1.3); faltavam questões contextualizadas nos blocos 4, 5, 7, 8 e 9 e o exemplo 3 do bloco 5 (aplicados de `materiais/propostas-contextualizadas.md`, aprovadas pelo professor, 1.2.0). Os 3 motores passam sem avisos.
- Revisão pedagógica: ver "Próximos passos".
5. Publicação: automática pelo GitHub Pages a partir da `main` (Source: Deploy from a branch), com página inicial, `/app-matematica-9ano/` e `/painel-professor-9ano/`. O workflow `.github/workflows/publicar.yml` foi removido por duplicar a publicação (disputavam o mesmo endereço). Conferido pelo professor; passo a passo em `materiais/publicacao.md`.
6. ~~Testes de `session-runner` e `resumos`~~ (feito: `tests/motor-runner.test.mjs`, banco falso em memória). Também prontos: coluna "Uso" na tabela do painel, `conferir-diagnostica.mjs` e `materiais/rituais-semanais.md` (rascunho).

## Decisões do painel

- Banco `painel_matematica_9ano`. Tabelas de dados do aluno usam chave composta com o RA (`[ra+id]`, `[ra+bloco_id]`), para não colidir entre alunos.
- Configuração padrão (`config`): turma `9A-2027`, meta 3 sessões/semana, meta de streak 3, risco com acerto < 50% e > 10 dias sem exportar.
- **Validador (4 níveis):** 1 JSON válido; 2 schema 1.0; 3 tipos e valores; 4 turma igual à configurada. Falhou um nível, os seguintes não rodam; campos extras são aceitos. Avisos leves (não bloqueiam): data futura (tolerância 24 h), XP acima do possível, domínio diferente das respostas.
- **Importação:** por RA vale a exportação mais recente, inclusive contra o banco (igual ou mais antiga é "ignorada", mas mostra os avisos). Desfazer vale só para o **último** lote; lote que não mudou nada não pode ser desfeito.
- **Cards da aba Painel (escolha minha, a especificação só diz "4 cards"):** alunos ativos (missão nos 7 dias até o fim do período), sessões por semana por aluno ativo (meta 3), acerto médio do período, alunos em risco. Só sessões `missao` contam como prática; o `desafio` não.
- **Risco:** streak < meta (3) OU acerto no período < 50% OU > 10 dias sem exportar. 0 motivos "Em dia" (verde), 1 "Atenção" (amarelo), 2 ou mais "Em risco" (vermelho); o card "em risco" conta Atenção + Em risco. Sem respostas no período não gera motivo de acerto. Mini-mapa: verde >= 80%, amarelo 60 a 79%, vermelho < 60%, cinza sem dados. Faixas de uso calculadas em `metrics.js` (coluna "Uso" na tabela).
- Atenção: o critério de streak sozinho marca muitos alunos (17 de 24 nos dados de teste). Se o professor achar alarmista, ajustar `meta_streak` em Configurações (parte 3.7) ou mudar a regra.
- **Detalhe do aluno (3.5):** abre ao clicar no nome (`<dialog>`; fecha com Esc, Fechar ou clique fora). Mostra situação, motivos, faixa de uso, XP, streak, bloco atual, acerto no período (segue o filtro), domínio dos 10 blocos, 10 últimas sessões e os 12 badges. Cálculo em `js/analytics/detalhe-aluno.js` (`tests/detalhe-aluno.test.mjs`).
- **Relatórios (3.6):** 13 colunas (código, nome, situação, motivos, faixa de uso, sessões por semana, streak, XP, nível, acerto, bloco atual, última exportação, dias sem exportar). Filtros: período e situação. CSV com BOM, separador `;` e proteção contra fórmula do Excel (`=`, `+`, `-`, `@` ganha apóstrofo). PDF A4 paisagem, jsPDF carregado só ao clicar. Arquivos `relatorio_{turma}_{AAAA-MM-DD}.csv|pdf`. Testes: `tests/relatorios.test.mjs` e e2e.
- **Configurações (3.7):** código/nome da turma e 4 números (meta de sessões e de streak, acerto mínimo, dias sem exportar), inteiros com faixa validada. Backup é um JSON com todas as tabelas (`backup_version` 1); restaurar substitui tudo, com confirmação. "Apagar dados dos alunos" mantém a configuração. Trocar o código da turma só vale para as próximas importações. Teste: `e2e-painel.mjs`.
- **Aba Documentos (5ª aba do painel, pedido do professor):** `js/ui/tab-documentos.js` lista o termo LGPD e a avaliação diagnóstica (A Pré, B Pós e gabarito), com "Abrir para imprimir" e "Baixar PDF". PDFs em `painel-professor-9ano/documentos/` (offline), gerados por `gerar-documentos.mjs`. Cabeçalho da prova sem RA (Escola, Nome, Turma e Data, 2027). Teste: `e2e-painel.mjs`.
- **Painel instalável (PWA):** `manifest.webmanifest`, ícones em `icons/` e `sw.js` (precache de tudo, inclusive jsPDF; bibliotecas e ícones cache primeiro, página e código rede primeiro com limite de 3 s). Dados dos alunos ficam no IndexedDB, fora do service worker. Escopo próprio, separado do app do aluno. Teste: `tests/e2e-instalavel.mjs`.

## Observações sobre o conteúdo

- Quando o conteúdo mudar: subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`.
- **Lições liberadas desde o início:** a trilha mostra o botão "Lição" em todos os blocos. A prática (missões) continua presa ao bloco da semana, que avança em 7 dias ou com 20 questões e 80% de acerto.
- Ao pedir conteúdo novo a outra IA, exigir que a resposta certa varie entre A, B, C e D (ela tende a colocar tudo em A).

## Ideias futuras

- **RA (Registro do Aluno):** desligado por decisão do professor. O app gera sozinho um código de 6 caracteres (ex.: `K7Q2M9`) em `perfil.ra`, que aparece como "Código" no painel; o schema 1.0 não mudou. Para religar: `EXIGIR_RA = true` em `js/motor/cadastro.js`, devolver o campo em `js/ui/onboarding.js`, voltar o texto "nome, RA e acertos" do aviso e a linha do perfil, e trocar "Código" por "RA" no painel. O termo LGPD (`materiais/termo-lgpd.md`) já está ajustado para o app sem RA.

- **Código da turma:** desligado por decisão do professor. O cadastro pede só nome e aceite; a turma vem do conteúdo (`meta.turma_codigo`, 9A-2027). Para religar: `EXIGIR_CODIGO_TURMA = true` em `js/motor/cadastro.js` e devolver o campo `codigo` em `js/ui/onboarding.js`. O validador do painel (nível 4) continua exigindo a turma igual à configurada.

- **Fluxo com outra IA (adiado por decisão do professor, para economizar plano):** o Claude escreve um pedido de código completo (o que fazer, arquivos, regras, exemplos, critério de pronto = `verificar.mjs` passando); outra IA escreve; o professor cola e volta ao Claude só para revisar. Plano: `materiais/modelo-pedido-codigo.md` e o primeiro pedido. Não iniciar sem o professor pedir.

## Git

Branch de trabalho: `ccr-ab0b94ca-7p89bs`. Não há servidor nem build; qualquer hospedagem estática (ex.: GitHub Pages) serve.
