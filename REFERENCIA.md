# REFERÊNCIA — App de Matemática 9º Ano

Consulta sob demanda (não ler inteiro): `node ferramentas/buscar.mjs REFERENCIA.md "<assunto>" --contexto 3`.
O estado atual e os próximos passos ficam em `HANDOFF.md`.

## Mapa do PWA do aluno

```
js/app.js            boot: storage.persist, SW, seed, seed-2027 (conteúdo, calendário, migração), rotinaDiaria, router
js/router.js         rotas por hash: #/onboarding #/home #/mapa #/habilidade/:cod #/licao/:id #/ficha/:cod #/pratica #/resultado #/perfil[/exportar]
js/util/datas.js     hoje(), somarDias, diferencaDias, semanaIso, isoLocal (com offset -03:00)
js/util/ids.js       novoId(), embaralhar()
js/db/schema.js      stores Dexie (versão 3: revisao_hab) + progressoInicial() + CONFIG_PADRAO
js/db/seed.js        conteúdo de 2026 (blocos) e meta da turma; só para a migração e o código da turma
js/db/seed-2027.js   carrega js/data/2027/ e js/data/calendario.json; marca habilidade nas respostas antigas; migra domínio e fila de 2026 (uma vez)
js/db/progress-repo.js  perfil, progresso, config, sessão atual, respostas, sessões, badges, eventos, export_log
js/db/hab-repo.js       conteúdo 2027, domínio, revisão, liberação (calendário e códigos), carregarEstado, gravações em transação, restaurar
js/motor/dominio.js       domínio por habilidade e medalhas (puras, parte 3b)
js/motor/revisao.js       revisão espaçada 1-3-7-21 (puras, parte 3c)
js/motor/liberacao.js     calendário, código curto L-XXXX, habilidade atual (puras, parte 3d)
js/motor/missao.js        missão de 8, treino, desafio, diagnóstica (puras, parte 3d/3h)
js/motor/avaliar.js       correção nos 3 formatos (pura, parte 3e)
js/motor/sessao.js        iniciarMissao/Treino/Desafio/Diagnostica, responder (usa os repos)
js/motor/sessao-fim.js    concluirSessao, rotinaDiaria, ultimoResultado
js/motor/streak.js        freeze semanal e streak (funções puras)
js/motor/gamification.js  XP, moedas, níveis, 12 badges (puras)
js/motor/migracao-2027.js mapa questão/bloco -> habilidade (puras)
js/motor/cadastro.js      validação de nome e criação do perfil
js/motor/resumos.js       view-models para início, mapa, habilidade e perfil
js/export/snapshot.js     exportação 2.0 (montador-2.js), download, navigator.share, copiar
js/export/restaurar-2.js  lê o arquivo 2.0 e devolve os registros (troca de celular)
js/ui/*.js                telas (comum.js = esc, toast, modal, medalha; questao-ui.js = os 3 formatos e o teclado)
js/figuras/*.js           motor de figuras e explicações (25 moldes; entrada: figuras.js; guia: ferramentas/figuras/LEIA.md)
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
- **Motivo por alternativa errada** (pedido do professor, 01/12/2026): campo opcional `explicacao_alternativas` na questão, `{ "A": "...", ... }` só com as 3 letras erradas. Na prática, quem erra vê "Por que a X está errada" e depois a `explicacao_erro`. Desde a versão 1.3.0 as 150 questões têm o campo, e o `conferir-teoria.mjs` o exige (questão nova sem ele dá FALHA). Alternativas erradas devem representar um erro real de aluno.
- **Dificuldade revisada** (01/12/2026, `content_version` 1.3.1): trocas de rótulo entre pares do mesmo bloco, mantendo 5/6/4: b03_q12↔q10, b04_q14↔q10, b06_q14↔q06. Julgamento só pelo enunciado, sem dados de alunos; conferir depois com a taxa de acerto por questão.
- **Ajustes de enunciado e alternativas** (01/12/2026, `content_version` 1.3.2): `b09_q06` reescrita (duas etapas, não repetia a `b09_q05`); `b07_q02` trocou a alternativa com denominador 0 por 3/9 (não simplificada); `b08_q15` motivo da alternativa B corrigido; `b05_q13` com o mesmo formato monetário. Tamanho das alternativas conferido: variação mínima. Resolvido em 1.3.3: um distrator trocado em 26 questões (`materiais/proposta-distratores.md`) deixou a posição numérica da correta equilibrada (33/33/33/32); o `conferir-estrutura.mjs` avisa se desequilibrar de novo.

- **Planejamento 2027** (03 e 04/12/2026): o professor refez o planejamento do piloto de 10 semanas para o ano letivo inteiro, pela matriz do SAEB/BNCC. Todas as decisões estão em `materiais/planejamento-2027.md`; até a especificação v4.0 ser escrita, esse arquivo prevalece sobre a v3.0 no que conflitar.
- **Motor de figuras e explicações** (04/12/2026, pedido do professor, inspirado no motor do projeto de Física): a questão guarda só `{ molde, dados }` e o app desenha em SVG; padrão novo vira molde e entra no acervo. Fica em `app-matematica-9ano/js/figuras/` (um código só para o celular e as ferramentas), já na lista `ARQUIVOS` do `sw.js` mas **ainda não usado pelo app** (o campo `figura` entra no formato novo, Fase 1); por isso o `VERSAO` não subiu. Cores pelas variáveis `--fig-*` do `tokens.css`. Conferidor `conferir-figuras.mjs` no `verificar.mjs`; catálogo gerado `ferramentas/figuras/FIGURAS.md`. O teste com listas em PDF/Docs ficou para o futuro (decisão do professor).
- **Matriz oficial do 9º ano** (04/12/2026, Fase 0, parte 1): fonte é a "Matriz de Referência de Matemática – BNCC" do Inep (2022, Quadro 3, enviada pelo professor como a matriz do Saeb para 2027). Transcrita em `materiais/habilidades.json`: 59 habilidades (Números 15, Álgebra 13, Geometria 18, Grandezas e Medidas 4, Probabilidade e Estatística 9), código oficial (ex.: `9N2.3`) como ID. O arquivo fica em `materiais/` até a Fase 1 definir o formato do app; os espaços colados do PDF foram corrigidos, sem mudar palavras.
- **Fase 0 validada** (09/12/2026): encaixe das 150 questões como proposto; bimestres com 11, 17, 17 e 14 habilidades (gráficos 9E1.2 e 9E2.1 passaram para o 2º, antes de médias); SAEB 2027 pela saída A (4º bimestre liberado nas primeiras 4 semanas); a escola não segue livro didático. Plano da Fase 1 em `materiais/plano-fase1.md`, validado no mesmo dia: pasta separada `conteudo-2027/` (um arquivo por habilidade, app sem mudança até a Fase 3); 3 tipos (múltipla escolha, numérica, verdadeiro ou falso) e figura opcional em qualquer um; numérica aceita formas equivalentes salvo quando a questão pede uma forma; V/F com uma afirmação; 10 lições atuais viram provisórias do 1º bimestre; dificuldade por proporção por habilidade (~1/3, 2/5, 1/4).
- **Parte 1b da Fase 1** (09/12/2026): `forma` da numérica só tem `fracao_irredutivel` e `decimal`; um separador sozinho é decimal; o módulo `resposta-numerica.js` fica no app (lista `ARQUIVOS`, sem subir `VERSAO`, como as figuras) para o app e os conferidores usarem o mesmo código; `conferir-figuras` também olha `conteudo-2027/`.
- **Parte 1c da Fase 1** (09/12/2026): as 4 questões de exemplo e a regra "1.250 = 1,25" foram aprovadas. As 150 questões migradas mantêm o ID e o texto; ganham `fonte: autoral` com a referência "app 2026, bloco N (descritor antigo DNN)". **Várias lições por habilidade:** `licoes/<habilidade>.json` vira lista; cada lição tem `id`; só as provisórias podem ser várias (uma definitiva por habilidade). Sem cópias: lições dos blocos 1–5 e 7–9 em 9N1.5, bloco 6 em 9N1.8, bloco 10 em 9N2.3; as outras habilidades (ex.: 9N2.1) ficam sem lição até a Fase 7. O equilíbrio de letras, que era por bloco, passou a ser por habilidade e dá AVISO em 9N1.5 e 9N2.1 (decisão do professor).
- **Parte 1d da Fase 1** (09/12/2026): `conferir-calculo.mjs --2027` confere `conteudo-2027/` pela mesma regra (`calculo/conferir-questao.mjs`); na numérica, a conta tem de dar a `resposta`; V/F não tem conta (só é contado). Contas das questões novas também em `calculo/solucoes.mjs`. `conferir-teoria-2027.mjs`: regras de texto (emoji, tags, links; módulo comum `conteudo/regras-texto.mjs`), exemplo de lição com 2 passos e resposta, e AVISO para habilidade sem questão difícil (desafio diário). **A proporção de contextualizadas não vale por habilidade:** na matriz, N1 é cálculo (9N1.5 tem 0 de 58) e N2 é problema (9N2.1 tem 63 de 63). Ficha por habilidade: `materiais/revisao-conteudo-2027.md` (`exportar-revisao-2027.mjs`), conferida em dia pelo `conferir-versoes.mjs`. As fichas e conferidores antigos continuam enquanto o app antigo existir.
- **Parte 1e da Fase 1** (09/12/2026, proposta para o professor revisar): `b06_q01` e `b06_q05` ganham figura `fracao_barra` (8 partes, 3 pintadas; 7 partes, 2 pintadas) e o enunciado passa a citar "pintados na figura". Ajustes só do formato 2027 ficam em `AJUSTES` de `conteudo/migracao.mjs`, reaplicados a cada migração (editar `conteudo-2027/` à mão nas questões `bNN_qNN` seria apagado na próxima migração). `content_version` 2027 foi para 2027.0.3.
- **Parte 2d da Fase 2** (10/12/2026): montador do 2.0 em `app-matematica-9ano/js/export/montador-2.js` (funções puras `montarSnapshot2` e `resumirRespostas`; o app ainda exporta no 1.0 até a Fase 3). Alunos fictícios no 2.0: `gerar-snapshots.mjs --schema 2.0` (saída `ferramentas/saida/snapshots-2.0`; o 1.0 segue igual, os testes do painel dependem dele), `simulador-2027.mjs` (uma habilidade nova por semana, na ordem dos blocos antigos; 3 questões da atual e 2 de revisão; domínio pela mesma função do conversor do painel; fila de revisão = erros ainda não corrigidos; bimestre de 70 dias até o calendário 2027) e `distratores.mjs` (cada questão tem pesos fixos para os 3 distratores, iguais para todos os alunos, às vezes com um que nunca sai; na numérica, erros previstos e 20% de chute).
- **Plano da Fase 3 validado** (10/12/2026, `materiais/plano-fase3.md`, as 6 recomendações aceitas). **Parte 3a:** o conteúdo 2027 entra no app em `js/data/2027/` (dentro de `js/data/` para o service worker tratar como conteúdo, rede primeiro), gerado por `ferramentas/publicar-conteudo.mjs` (um arquivo por bimestre, um item por linha); `conteudo-2027/` segue como única fonte e o `conferir-versoes.mjs` acusa cópia velha. O banco do celular ganha a versão 2 **somando** tabelas (`habilidades`, `questoes_hab`, `licoes_hab`, `dominio_habilidade`, `revisao`; índice `habilidade` em `respostas`) sem tirar as dos blocos, para as telas de hoje seguirem funcionando até a parte 3g. A cada abertura, respostas e sessões sem habilidade ganham a habilidade pelo encaixe (mesma regra do conversor do painel); `bloco_id` não é apagado. Falha na carga do 2027 não trava o app.

- **Fase 3 concluída** (11/12/2026, partes 3b a 3i; versão 1.4.0). Decisões de implementação:
  - **Situação** só muda depois de 5 respostas na habilidade (antes vale a diagnóstica, ou prática). **Bronze** exige as 10 últimas respondidas com 60%; **prata** = dominada (80% nas últimas 10 e 20 respondidas, ponderadas); **ouro** = acerto na revisão de 21 dias de uma habilidade dominada com 80% mantido. Medalha nunca se perde; a situação pode voltar de "dominada" para prática.
  - **V/F vale 0,5** no total e no acerto; cada item de `ultimas` guarda também `peso` (0,5 ou 1).
  - **Revisão espaçada** (`revisao_hab`, chave `item`): erro em qualquer sessão (menos a diagnóstica) cria item de questão na etapa 1 (amanhã); só a resposta **dada na revisão** avança 1 → 3 → 7 → 21 e encerra; erro na revisão volta para a etapa 1. Habilidade dominada entra como item de habilidade na etapa 1. Questão com erro pendente não volta como prática comum.
  - **Missão pré-montada** (diferente de 2026): as 8 questões são escolhidas ao começar e guardadas em `sessao_atual.plano`; revisões nas posições 2, 5 e 7 (as mais atrasadas primeiro); o resto da habilidade atual na curva fácil-média-média-difícil-média-difícil-média-fácil (reforço: só fácil e média; diagnóstica 2 de 2: um nível acima até 5 respostas). Preferência: até 1 nível do alvo, depois nunca vista, depois errada, depois a mais antiga. Habilidade com poucas questões é completada pela seguinte; dominadas só entram se todas estiverem dominadas.
  - **Habilidade atual** = a primeira aberta, com questões, ainda não dominada (ordem do ano). **Treino livre** (8 da habilidade escolhida) e **desafio** valem XP, não valem streak. Mini-simulado fica na Fase 4.
  - **Liberação:** `js/data/calendario.json` (`{ versao, habilidades: [{ codigo, desde }] }`, rede primeiro como o conteúdo; exemplo escrito à mão com o 1º bimestre aberto desde 01/12/2026, até a Fase 5). **Código curto** `L-` + 4 símbolos do alfabeto sem 0, 1, I e O: os 2 primeiros guardam quantas habilidades, na ordem do ano, estão abertas (0 a 1023); os 2 últimos conferem a digitação. O painel (Fase 5) deve usar `codigoLiberacao()` de `js/motor/liberacao.js`.
  - **Diagnóstica:** só com questões `uso: "diagnostica"` (ainda não existem no conteúdo; o cartão só aparece quando houver); 2 por habilidade aberta do bimestre; sem correção na hora; sem XP nas respostas, +30 XP e +15 moedas ao concluir; não entra no domínio nem na revisão; uma por bimestre (`config.diagnostica_feita`).
  - **Lição em telas:** exemplos mostram os passos um a um; o **exercício guiado** é uma questão fácil (múltipla escolha ou V/F) da habilidade, inserida depois do primeiro exemplo, sem gravar resposta. **Ficha-resumo** (`#/ficha/:cod`) junta os textos e as respostas dos exemplos de todas as lições da habilidade.
  - **XP novos:** dominar habilidade +100 XP e +50 moedas. Badges de blocos trocados por medalha de bronze, prata e ouro e por 3 e 5 habilidades dominadas (continuam 12).
  - **Troca de celular:** a tela de cadastro tem "Restaurar meu progresso" (arquivo ou texto colado); só aceita 2.0; apaga o progresso do aparelho e grava o do arquivo (a sessão em andamento não vai no arquivo).
  - **Celular com dados de 2026:** no boot, uma única vez, o domínio por habilidade é refeito com as respostas antigas e a fila antiga vira itens de revisão.
  - **Saíram do app** `adaptive.js`, `session-builder.js`, `session-runner.js` e a tela da trilha; `ferramentas/simulador.mjs` (alunos fictícios 1.0) guardou uma cópia local das regras de bloco que usava.
- **Fase 4, parte 4a** (11/12/2026, versão 1.4.1): mini-simulado em `js/motor/simulado.js`, reaproveitando `indice`, `melhor` e `nivelDe` (agora exportados de `missao.js`). Cotas: partes iguais entre as habilidades liberadas com questão, a sobra para as não dominadas (na ordem do ano); com mais de 10 habilidades entram as 10 primeiras dessa ordem; habilidade com poucas questões passa a vaga adiante. Dificuldade-alvo espalhada de fácil a difícil dentro de cada habilidade; escolha em rodadas (mistura as habilidades) e ordem final por dificuldade. Não usa a fila de revisão. "Uma vez por semana" = semana ISO (segunda a domingo) guardada numa lista `semanasFeitas` (onde guardar: parte 4c).
- **Fase 4, parte 4b** (11/12/2026, versão 1.4.2): código do simulado em `js/motor/codigo-simulado.js`. 40 bits: bimestre (2), habilidades do bimestre por posição na ordem do ano (17 bits; o maior bimestre tem 17), quantidade (3 bits: 5 a 40) e semente (10 bits), mais 8 bits de conferência; os 32 primeiros são misturados pela conferência para os códigos não começarem iguais. A prova reaproveita `montarMiniSimulado` com sorteio repetível (mulberry32 pela semente), questões ordenadas pelo id e sem domínio nem respostas, então sai igual em todo celular com o mesmo conteúdo. Aviso "atualize o app" só quando o código tem habilidade que o celular nem conhece; habilidade conhecida e ainda sem questão só fica fora da prova (o script avisa o professor). Mudar a ordem das habilidades de um bimestre muda o significado dos códigos já dados.
- **Fase 4, partes 4c e 4d** (11/12/2026, versão 1.5.0): sessões `mini_simulado` e `simulado_codigo` criadas por `js/motor/sessao-simulado.js` (reaproveita `criarSessao`, agora exportado de `sessao.js`). Sem correção na hora pelo mesmo caminho da diagnóstica (`semCorrecao` em `sessao.js`). As respostas valem XP, domínio e revisão (origem `simulado`); ao concluir +20 XP e +10 moedas (`XP.simulado`, `MOEDAS.simulado`), sem streak. "Já feito" sai das sessões concluídas (mini: semana ISO da data; código: campo `codigo` na sessão), então vale também depois de restaurar em outro celular; nada novo em `config`. O mini só aparece com botão depois da missão do dia. O cartão "Simulado com código" fica na tela inicial (some com sessão aberta); código já feito reabre o resultado (refeito das respostas gravadas, sem XP). Aviso "atualize o app" num toast antes de começar. O resultado do simulado mostra acertos por habilidade e cada errada com enunciado, resposta do aluno, certa, motivo da alternativa e explicação.
- **Visual em tablet e computador, parte V5a** (11/12/2026, versão 1.5.5; plano `materiais/plano-visual-telas-grandes.md`): três tamanhos (celular até 699 px, tablet 700 a 1099, computador 1100 ou mais), com medidas em `tokens.css` e regras em `css/telas-grandes.css`; no celular nada muda. Barra de navegação embaixo em todos os tamanhos (no tablet e no computador, botões agrupados no centro com ícone e nome lado a lado). Alternativas uma embaixo da outra em todos os tamanhos. Letra base 16 px no celular, 17 no tablet e 18 no computador (`--escala-tela`), multiplicada pelo ajuste "Tamanho da letra" do Perfil (Normal 1, Grande 1,125, Muito grande 1,25; `--escala-letra` pelo atributo `data-letra` em `<html>`). O ajuste é do aparelho, não do aluno: fica no `localStorage` (`js/db/preferencias.js`), não entra na exportação nem no backup. Janelas centralizadas a partir do tablet. Conquistas do Perfil em colunas automáticas (passam para 2 com letra grande). Sem contorno de foco no `#conteudo` (o foco vai para ele a cada tela só por causa do leitor de tela).
- **Visual V5b a V5d** (11/12/2026, versão 1.5.6): ganchos de grade nas telas: `grade-home` (Início, já existia), `grade-2` e `grade-2__inteiro` (Habilidade e Perfil; `grid-auto-flow: dense` sobe o cartão da letra para o lado das estatísticas). Telas sem a barra de baixo (questão, lição, ficha, resultado, cadastro) usam `--largura-leitura` (o título da barra de cima acompanha). Figuras continuam com o tamanho máximo do próprio molde (`max-width` no SVG de `pecas.js`), sem ampliar. Teclado do computador em `js/ui/teclado-fisico.js`: um ouvinte no documento por questão, que se desliga sozinho quando a questão sai da tela; ignora teclas com Ctrl/Alt/Cmd, com janela aberta e quando o foco está em outro campo de texto; o ponto vira vírgula; responder pela tecla é igual a clicar (não há passo de confirmar). Dica "No computador, você também pode apertar..." só com `(hover: hover) and (pointer: fine)`. O verdadeiro ou falso continua com os dois botões lado a lado (já era assim no celular).
- **Visual V6.0, pranchas** (11/12/2026): página de design com 13 telas, cada uma nas 3 direções (https://claude.ai/artifact/Et4JzcjCzr2EVAAEMYu6xp; fonte fora do git, na pasta temporária da sessão). Decisões do professor: referência Brawl Store (Supercell) para a Loja; mascote depois; som ligado por padrão (o simulado fica sem som de acerto, sem moedas e sem dica); moedas com 3 usos numa Loja, 4º botão da barra (dica extra ~30, que não vale no simulado; proteção da sequência ~50; temas ~120 a 150, alguns presos a nível); moeda só se ganha estudando; essencial (V6.0 a V6.5) antes da turma, Loja na V6.7. Nomes de nível propostos: Faísca, Cometa, Estrela, Constelação, Galáxia (aprovação na V6.1).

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
  "explicacao_acerto": "...", "explicacao_erro": "...",
  "explicacao_alternativas": { "A": "...", "C": "...", "D": "..." }
}]
```
- `correta` é a **letra** (A–D); `alternativas` em ordem A–D, sem embaralhamento no app. Se o conteúdo vier com `correta` igual ao texto da alternativa, converta para a letra.
- **Varie a posição da correta** (≈ 4/4/4/3 por bloco). O Lote 1 veio com quase tudo em A e foi reembaralhado.
- `tipo` é ignorado pelo app (o Lote 1 usa `"multipla_escolha"`).
- HTML simples permitido: `<sup>`, `<sub>`, frações `<span class="frac"><span>3</span><span>4</span></span>`. Usar `−` (U+2212), `×`, `÷`.
- Distratores = erros reais do 9º ano. Variar a posição da correta.
- Proporção contextualizada: blocos 1–5 com 7–8 de 15; blocos 6–10 com 9 de 15.

## Formato do conteúdo 2027 (`conteudo-2027/`, Fase 1)

O app ainda não lê esta pasta (passa a ler na Fase 3). Leitor único: `ferramentas/conteudo/leitor.mjs`; regras em
`ferramentas/conteudo/regras-questao.mjs`, `regras-conjunto.mjs` e `regras-texto.mjs`; conferidores `conferir-estrutura-2027.mjs`, `conferir-calculo.mjs --2027` e `conferir-teoria-2027.mjs` (todos no `verificar.mjs`); ficha `materiais/revisao-conteudo-2027.md`.

- `indice.json`: `content_version` e `habilidades: [{ codigo, titulo, bimestre, ordem }]` (as 59 da matriz, gerado de `materiais/distribuicao-bimestres.md`).
- `questoes/<habilidade>.json`: lista de questões da habilidade (ex.: `questoes/9N1.5.json`). `licoes/<habilidade>.json`: lista de lições (várias provisórias, no máximo uma definitiva).
- Migração do conteúdo antigo: `node ferramentas/migrar-2027.mjs [--teste]` (encaixe lido de `materiais/encaixe-questoes.md`; pode rodar de novo, não duplica e mantém as questões novas).

Campos de toda questão: `id` (antigas mantêm `b06_q01`; novas `9N1.5_q001`), `habilidade` (igual ao nome do arquivo),
`tipo`, `dificuldade` (`facil`/`media`/`dificil`), `contextualizada`, `uso` (`pratica`/`diagnostica`), `ativa` (nunca apagar, só `false`),
`fonte: { tipo, referencia }` (`autoral`, `variacao` e `publica` exigem `referencia`; `ia` leva só `{ tipo: "ia" }`, sem autoria: decisão do professor, 11/12/2026), `enunciado`, `explicacao_acerto`, `explicacao_erro`
e, opcional em qualquer tipo, `figura: { molde, dados, descricao? }` do motor de figuras. Campo fora da lista dá FALHA (pega erro de digitação).

| Tipo | Campos próprios |
| :--- | :--- |
| `multipla_escolha` | `alternativas` (4), `correta` (letra A–D), `explicacao_alternativas` (motivo das 3 erradas) |
| `numerica` | `resposta` (texto, ex.: `"-1/4"`), `forma` opcional (`fracao_irredutivel` ou `decimal`), `erros_previstos: [{ resposta, motivo }]` opcional |
| `verdadeiro_falso` | `correta` (`true`/`false`); uma afirmação só, no `enunciado` |

- **Resposta numérica** (`app-matematica-9ano/js/motor/resposta-numerica.js`, o mesmo código no app e no conferidor): aceita inteiro,
  vírgula ou ponto, fração `a/b`, `-` ou `−`. Um único `.` ou `,` é decimal (`1.250` = 1,25); com os dois (`1.250,5`), o ponto separa milhar.
  Sem `forma`, vale qualquer escrita equivalente (0,5 = 1/2 = 2/4). Texto que não é número não conta como erro: o app pede de novo.
  Valor certo na forma errada mostra "o valor está certo, mas a questão pede...". Erro previsto casa por valor.
- **Lição:** `{ id, habilidade, titulo, provisoria?, telas, ficha }` (`id`: `b01`...`b10` nas antigas). Telas: `{ tipo: "texto", texto (até 40 palavras), figura? }`,
  `{ tipo: "exemplo", titulo, enunciado, passos }`, `{ tipo: "guiado", questao (sem id, regras do tipo), dica }`. `ficha`: 3 a 6 itens.
  Lição `provisoria: true` (as 10 atuais convertidas) pode ficar sem guiado e sem ficha até a Fase 7.
- **Equilíbrio (AVISO), por habilidade, só questões de prática ativas:** dificuldade ~1/3, 2/5, 1/4 com folga de 12 pontos (a partir de 12 questões);
  letra certa (a partir de 8 de múltipla escolha); verdadeiras entre 30% e 70% (a partir de 6 V/F).

## Histórico (já feito, para consulta)

- Testes do app do aluno (`tests/e2e-aluno.mjs`, inclui avanço por 20 questões e 80% e modos reforço/dominado) e testes unitários de `js/motor/` (`tests/motor-*.test.mjs`).
- Painel do professor, partes 3.1 a 3.7 (casca, validador, importação em lote, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações): todas feitas e testadas.
4. QA da seção 7.1 (modo avião, Android de entrada): roteiro pronto em `materiais/roteiro-qa.md`; **QA nos 2 aparelhos físicos concluído pelo professor (sem bugs críticos relatados).** Simulado também: `tests/e2e-offline.mjs` (modo avião, Android pequeno, CPU 4x mais lenta) passa.
   - Motor de cálculo pronto (`ferramentas/conferir-calculo.mjs`): gabarito das 150 conferido (47 automáticas, 97 por conta escrita, 6 por leitura). Achado b08_q11 corrigido (B = 1/30; `content_version` 1.1.2).
   - Motor de teoria pronto (`ferramentas/conferir-teoria.mjs`). Desvios corrigidos: parágrafos longos nos blocos 1 e 2 (1.1.3); faltavam questões contextualizadas nos blocos 4, 5, 7, 8 e 9 e o exemplo 3 do bloco 5 (aplicados de `materiais/propostas-contextualizadas.md`, aprovadas pelo professor, 1.2.0). Os 3 motores passam sem avisos.
- Revisão pedagógica: ver "Próximos passos".
- **04/12/2026 (uma conversa):** Fase 0 partes 2 e 3 propostas (`encaixe-questoes.md`, `distribuicao-bimestres.md`); análise do motor do projeto de Física (`jrsousa12/Projeto-Plataforma-de-Fisica`, `build/novas.py`: moldes, peças, catálogo `CENAS.md`, ordem de decisão, fichas por área) e proposta `materiais/plano-motor-figuras.md`; motor de figuras e explicações feito (25 moldes, `ferramentas/figuras/`, `conferir-figuras.mjs`, 14 testes). Tudo enviado ao `main` a pedido do professor. Do motor de Física ainda não copiado (é da Fase 6, depende do formato novo): esqueleto de questões (`modelo`), distratores automáticos a partir de erros típicos, fichas de erros por área, `aplicar` que grava no banco e conversor de PDF/Docs.
5. Publicação: automática pelo GitHub Pages a partir da `main` (Source: Deploy from a branch), com página inicial, `/app-matematica-9ano/` e `/painel-professor-9ano/`. O workflow `.github/workflows/publicar.yml` foi removido por duplicar a publicação (disputavam o mesmo endereço). Conferido pelo professor; passo a passo em `materiais/publicacao.md`.
6. ~~Testes de `session-runner` e `resumos`~~ (feito: `tests/motor-runner.test.mjs`, banco falso em memória). Também prontos: coluna "Uso" na tabela do painel, `conferir-diagnostica.mjs` e `materiais/rituais-semanais.md` (rascunho).

## Decisões do painel

- Banco `painel_matematica_9ano`. Tabelas de dados do aluno usam chave composta com o RA (`[ra+id]`, `[ra+bloco_id]`), para não colidir entre alunos.
- Configuração padrão (`config`): turma `9A-2027`, meta 3 sessões/semana, meta de streak 3, risco com acerto < 50% e > 10 dias sem exportar.
- **Validador (4 níveis):** 1 JSON válido; 2 schema 1.0; 3 tipos e valores; 4 turma igual à configurada. Falhou um nível, os seguintes não rodam; campos extras são aceitos. Avisos leves (não bloqueiam): data futura (tolerância 24 h), XP acima do possível, domínio diferente das respostas.
- **Importação:** por RA vale a exportação mais recente, inclusive contra o banco (igual ou mais antiga é "ignorada", mas mostra os avisos). Desfazer vale só para o **último** lote; lote que não mudou nada não pode ser desfeito.
- **Cards da aba Painel (escolha minha, a especificação só diz "4 cards"):** alunos ativos (missão nos 7 dias até o fim do período), sessões por semana por aluno ativo (meta 3), acerto médio do período, alunos em risco. Só sessões `missao` contam como prática; o `desafio` não.
- **5º card "Exportação da semana" (pedido do professor, para o marco da Semana 5):** % de alunos com última exportação nos últimos 7 dias contando hoje (não segue o filtro de período, porque mede a rotina de sexta). Verde com 90% ou mais (meta fixa da especificação, `META_EXPORTACAO` em `metrics.js`), amarelo abaixo. Grade passou a 5 colunas; em 2 colunas o 5º card ocupa a linha inteira.
- **Risco:** streak < meta (3) OU acerto no período < 50% OU > 10 dias sem exportar. 0 motivos "Em dia" (verde), 1 "Atenção" (amarelo), 2 ou mais "Em risco" (vermelho); o card "em risco" conta Atenção + Em risco. Sem respostas no período não gera motivo de acerto. Mini-mapa: verde >= 80%, amarelo 60 a 79%, vermelho < 60%, cinza sem dados. Faixas de uso calculadas em `metrics.js` (coluna "Uso" na tabela).
- Atenção: o critério de streak sozinho marca muitos alunos (17 de 24 nos dados de teste). Se o professor achar alarmista, ajustar `meta_streak` em Configurações (parte 3.7) ou mudar a regra.
- **Detalhe do aluno (3.5):** abre ao clicar no nome (`<dialog>`; fecha com Esc, Fechar ou clique fora). Mostra situação, motivos, faixa de uso, XP, streak, bloco atual, acerto no período (segue o filtro), domínio dos 10 blocos, 10 últimas sessões e os 12 badges. Cálculo em `js/analytics/detalhe-aluno.js` (`tests/detalhe-aluno.test.mjs`).
- **Relatórios (3.6):** 13 colunas (código, nome, situação, motivos, faixa de uso, sessões por semana, streak, XP, nível, acerto, bloco atual, última exportação, dias sem exportar). Filtros: período e situação. CSV com BOM, separador `;` e proteção contra fórmula do Excel (`=`, `+`, `-`, `@` ganha apóstrofo). PDF A4 paisagem, jsPDF carregado só ao clicar. Arquivos `relatorio_{turma}_{AAAA-MM-DD}.csv|pdf`. Testes: `tests/relatorios.test.mjs` e e2e.
- **Configurações (3.7):** código/nome da turma e 4 números (meta de sessões e de streak, acerto mínimo, dias sem exportar), inteiros com faixa validada. Backup é um JSON com todas as tabelas (`backup_version` 1); restaurar substitui tudo, com confirmação. "Apagar dados dos alunos" mantém a configuração. Trocar o código da turma só vale para as próximas importações. Teste: `e2e-painel.mjs`.
- **Aba Documentos (5ª aba do painel, pedido do professor):** `js/ui/tab-documentos.js` lista o termo LGPD e a avaliação diagnóstica (A Pré, B Pós e gabarito), com "Abrir para imprimir" e "Baixar PDF". PDFs em `painel-professor-9ano/documentos/` (offline), gerados por `gerar-documentos.mjs`. Cabeçalho da prova sem RA (Escola, Nome, Turma e Data, 2027). Teste: `e2e-painel.mjs`.
- **Painel instalável (PWA):** `manifest.webmanifest`, ícones em `icons/` e `sw.js` (precache de tudo, inclusive jsPDF; bibliotecas e ícones cache primeiro, página e código rede primeiro com limite de 3 s). Dados dos alunos ficam no IndexedDB, fora do service worker. Escopo próprio, separado do app do aluno. Teste: `tests/e2e-instalavel.mjs`.
- **Schema 2.0 (09/12/2026, `materiais/schema-2.0.md`):** `content_version` vai em cada sessão (garante o significado das letras gravadas se o conteúdo mudar); resumo de bimestre encerrado é por questão, com `escolhas` (na numérica, as 5 respostas mais frequentes e o resto em `"outras"`); arquivo 1.0 é convertido ao entrar, com `resposta: null`. Validador dividido em `regras-comuns.js`, `regras-1.js` e `regras-2.js`; ele conhece 1.0 e 2.0, mas a importação usa `VERSOES_IMPORTAVEIS = ['1.0']` até o painel guardar habilidades (Fase 5), para um arquivo 2.0 não quebrar o banco. O arquivo de teste `schema-desconhecido.json` passou a usar a versão `9.9`.
- **Parte 2e (10/12/2026):** um arquivo 2.0 na importação recebe a mensagem "formato novo (2.0, app de 2027), que o painel ainda não importa" (E2E confere que o banco não muda). O aviso de domínio no 2.0 compara `dominio_habilidade` (`total`, `acertos_total`) com respostas + `resumo_respostas` da habilidade. `analisar-questoes.mjs` lê as questões de `conteudo-2027/` (mesmos IDs das antigas), agrupa as inversões por habilidade e soma os resumos na taxa (não no tempo). Distratores (`analise-distratores.mjs`): "nunca escolhida" só na múltipla escolha e com `--min` respostas com letra; "distrator forte" = errada mais escolhida tantas vezes quanto a certa ou mais (AVISO). Por padrão lista só as questões com distrator forte ou alternativa que nunca sai; `--todas` lista todas. Painel `painel-v1.2.2`.
- **Visual 2026-12 (pedido do professor):** identidade do app Conta Comigo (`jrsousa12/projeto-sophie`, `app-conta-comigo/css/tema.css`) trazida em azul: `--cor-primaria` #2552e0, botão com degradê (`--botao-fundo`) e sombra de "degrau" (`--botao-sombra`), fundo quadriculado (`--cor-grade`), `--raio` 20 px, títulos em `--fonte-titulo` (arredondada), letra base 1,125 rem. Sem emojis (regra do app): ícones desenhados; mascote desenhado em SVG (parte V4).

- **Fase 5 concluída (11/12/2026, `painel-v1.3.0`, plano `materiais/plano-fase5.md`, feita de 5a a 5f de uma vez a pedido do professor):**
  - **Cópia do app no painel:** `publicar-conteudo.mjs` grava o conteúdo também em `painel-professor-9ano/js/data/2027/` e copia, idênticos, `liberacao.js`, `codigo-simulado.js`, `simulado.js`, `missao.js`, `revisao.js`, `util/datas.js` (do app) e `analise-distratores.mjs` (de `ferramentas/`) para `js/compartilhado/` (lista em `ferramentas/conteudo/copia-painel.mjs`); `conferir-versoes.mjs` confere as duas cópias. Assim o código e a prova saem iguais no painel e no celular (o E2E `e2e-planejar.mjs` confere contra o motor do app).
  - **Banco versão 2:** o painel guarda tudo no formato 2.0 (`dominio_habilidade`, `resumo_respostas` por `[ra+questao_id]`, somando se vier repetido, `liberacao_aluno` com as preferências, sessões com `tipo` e `codigo`, tabela `simulados`). Arquivo 1.0 é convertido ao entrar (`converter1para2` com o mapa das questões 2027; o modal avisa "convertido" e ele não entra nos distratores). Na troca da versão 1 para a 2 os dados dos alunos e o histórico de lotes são apagados (a configuração fica): basta importar de novo. Backup versão 2; o de versão 1 é recusado com aviso. "Apagar dados dos alunos" não apaga os simulados gerados.
  - **Liberação:** estado na configuração (chave `liberacao`: `{ ate, datas }`), salvo a cada mudança. Sempre as N primeiras na ordem do ano; data padrão de cada uma = hoje. Aviso leve quando uma habilidade abre antes da anterior. "Liberação atrasada" compara o último arquivo de cada aluno com o que o calendário abre até hoje (arquivos 1.0 convertidos ficam fora).
  - **Simulados:** semente sorteada pelo painel; o registro guarda nome, data, bimestre, habilidades, quantidade, semente e `content_version`. Habilidade sem questões fica desmarcada e travada. Resultados juntam as sessões `simulado_codigo` pelo código normalizado (vale a mais recente de cada aluno); código que o painel não gerou aparece como "Simulado sem nome". A prova mostra o gabarito e imprime sem o menu (`css/planejar.css`).
  - **Habilidades e distratores:** domínio da turma pelas últimas 10 de cada aluno (mesmas faixas do app); acerto da habilidade soma respostas e resumos. Entra toda habilidade aberta pelo professor ou com dado. Distratores com no mínimo 10 respostas com letra; a tela mostra primeiro só as que confundem (errada tanto quanto a certa), com opção "todas com aviso".
  - **Aba Painel e relatórios:** mini-mapa = um quadrado por habilidade praticada (cor pela situação), com a habilidade atual e quantas dominadas; CSV/PDF dos alunos trocam "Bloco atual" por "Habilidade atual" e "Habilidades dominadas"; novo relatório por habilidade (CSV/PDF) na aba Exportar. Badges do detalhe são os 12 do app 2027.
- **Fase 6 concluída (11/12/2026, plano `materiais/plano-fase6.md`, aprovado pelo professor; feita de 6a a 6e de uma vez a pedido dele):**
  - **Um caminho só:** gerador, Gemini e professor entregam uma lista crua; `lote/gravar.mjs` (`registrarLote`) confere com as mesmas regras do banco (`conferirQuestao`, enunciado repetido, conta, letras), grava o rascunho e a ficha e nunca mexe em `conteudo-2027/questoes/`. IDs do rascunho começam em `_q051` e são **renumerados** no `aprovar-lote` (próximo número livre), por isso a ficha fala dos IDs provisórios e o aprovar mostra o mapa de→para.
  - **Campo `conta`:** guardado na questão (o `conferir-calculo` lê antes do resolvedor automático e do `solucoes.mjs`); o `publicar-conteudo` retira (o app e o painel nunca o veem); `conferirQuestao` aceita. No recebimento da IA, a `conta` precisa dar a resposta marcada (se não, a questão é recusada); sem conta ou resposta não numérica vira AVISO só para fonte IA.
  - **Gerador por variação (`ferramentas/geradores/`):** modelo = sorteio com semente (mulberry32) + regra + erros típicos, cada um com o motivo que o aluno vê; o motor evita enunciado repetido, equilibra a letra certa (blocos de 4 embaralhados) e alterna verdadeiras e falsas. 18 modelos do 1º bimestre (9N1.5, 9N1.8, 9N1.9, 9N2.3, 9N1.11, 9N2.4, 9N1.2, 9N1.4) em `modelos/<habilidade>.mjs`, fichas em `materiais/modelos-variacao/` (regra 2 do plano: o professor aprova o modelo). Limites: no máximo 12 questões por modelo (conta o que já está no banco e nos rascunhos; vira FALHA) e aviso na ficha quando mais da metade da habilidade vier de variação (regra 3). Modelo com enunciado fixo não serve: a validação exige enunciado único por questão.
  - **Pedido para o Gemini:** `gerar-pedido-ia.mjs` monta o texto (habilidade, distribuição de tipos, dificuldades, letras e V/F, regras, 2 exemplos aprovados e os enunciados existentes); `receber-lote.mjs` aceita conversa em volta do JSON, cerca de código, vírgula sobrando e aspas curvas. Pedidos prontos do 1º bimestre em `materiais/pedidos-gemini/` (versionados, para o professor abrir pelo GitHub).
  - **Modelo do professor:** texto simples com rótulos (`Tipo:`, `Enunciado:`, `A) ... *`, `Erro A:`, `Resposta:`, `Gabarito:`, `Acertou:`, `Errou:`); `3/4` vira fração, `x^2` vira potência; rótulo desconhecido e linha errada dão mensagem com o número da linha; "Correto!" é acrescentado se faltar. Fonte diferente de `autoral` vira `publica` com referência.
  - **Aprovar:** `aprovar-lote.mjs` revalida tudo antes de gravar, aceita `--menos 9N1.11_q055,q060` (ID completo ou só `q055`), roda `publicar-conteudo` e `exportar-revisao-2027` (para o `verificar.mjs` seguir verde) e deixa para o dono subir `content_version`/`VERSAO`.

## Ideias futuras

- **RA (Registro do Aluno):** desligado por decisão do professor. O app gera sozinho um código de 6 caracteres (ex.: `K7Q2M9`) em `perfil.ra`, que aparece como "Código" no painel; o schema 1.0 não mudou. Para religar: `EXIGIR_RA = true` em `js/motor/cadastro.js`, devolver o campo em `js/ui/onboarding.js`, voltar o texto "nome, RA e acertos" do aviso e a linha do perfil, e trocar "Código" por "RA" no painel. O termo LGPD (`materiais/termo-lgpd.md`) já está ajustado para o app sem RA.

- **Código da turma:** desligado por decisão do professor. O cadastro pede só nome e aceite; a turma vem do conteúdo (`meta.turma_codigo`, 9A-2027). Para religar: `EXIGIR_CODIGO_TURMA = true` em `js/motor/cadastro.js` e devolver o campo `codigo` em `js/ui/onboarding.js`. O validador do painel (nível 4) continua exigindo a turma igual à configurada.

- **Fluxo com outra IA (adiado por decisão do professor, para economizar plano):** o Claude escreve um pedido de código completo (o que fazer, arquivos, regras, exemplos, critério de pronto = `verificar.mjs` passando); outra IA escreve; o professor cola e volta ao Claude só para revisar. Plano: `materiais/modelo-pedido-codigo.md` e o primeiro pedido. Não iniciar sem o professor pedir.
