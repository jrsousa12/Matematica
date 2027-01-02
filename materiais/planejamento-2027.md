# Planejamento 2027: app do ano letivo inteiro, organizado pelo SAEB

Rascunho para o professor validar. Nada aqui foi implementado. Depois de aprovado, vira a especificação v4.0
(substitui a v3.0 em `ESPECIFICACAO.md`) e as fases entram no `HANDOFF.md`.

## 1. O que muda (decisões do professor, 03/12/2026)

| Tema | Hoje (v3.0) | Novo (2027) |
| :--- | :--- | :--- |
| Organização | 10 blocos de aritmética (recomposição) | Habilidades da **matriz do SAEB 9º ano alinhada à BNCC** (cada habilidade = um "bloco") |
| Duração | Piloto de 10 semanas | **Ano letivo inteiro** (fevereiro a dezembro, 4 bimestres) |
| Ritmo | 1 bloco por semana, para todos | **Misto:** o professor libera as habilidades; dentro do liberado, quem domina avança e quem tem lacuna reforça |
| Questões | 15 por bloco, 150 no total | **50 ou mais por habilidade** (banco de mais de mil) |
| Formatos | Só múltipla escolha | Múltipla escolha + **resposta numérica digitada** + **verdadeiro ou falso** + **questões com figura** |
| Lições | 1 tela curta por bloco | **Várias telas curtas**, exemplo resolvido, **exercício guiado no meio**, **figuras SVG**, **ficha-resumo** que o aluno reabre |
| Revisão | Fila de revisão por bloco | **Revisão espaçada:** erros e habilidades antigas voltam após 1, 3, 7 e 21 dias |
| Simulados | Não há | **Mini-simulado semanal**, **bimestral**, **SAEB completo** e **montado pelo professor no painel** |
| Diagnóstica | Só papel (Pré e Pós) | **Papel** (pesquisa Pré e Pós) **e no app** (1º acesso, orienta o reforço) |
| Motivação | XP, nível, streak, freeze | Mantém e soma **medalhas por habilidade**, **mapa do ano** e **desafios OBMEP** opcionais |
| Dados | Exportação JSON, schema 1.0 | **Continua JSON, sem servidor** (25/12/2026: o professor decidiu usar o Firebase; muda quando o plano for validado); schema 2.0 grava também **a letra escolhida** (item que já estava planejado) |
| Conteúdo atual | 10 lições e 150 questões | **Reaproveitado:** cada questão é encaixada na habilidade que cobre |

## 2. Como cada decisão funciona sem servidor

- **Liberação pelo professor (decidido: pelos dois caminhos):** o painel gera um arquivo `calendario.json` (quais habilidades estão abertas e desde quando),
  publicado junto com o app no GitHub Pages. O celular baixa sozinho quando tiver internet, como já acontece com o conteúdo.
  Alternativa sem internet: o painel mostra um código curto (ex.: `L-4K7P`) que o aluno digita.
- **Simulado montado no painel:** o painel transforma a escolha (habilidades, quantidade, semente) num código curto.
  O aluno digita o código e o app monta a mesma prova para todos, sem servidor. O resultado sai na exportação.
- **Avanço misto (aprovado):** domínio por habilidade = acerto nas últimas 10 questões dela.
  Abaixo de 50%: reforço (questões mais fáceis e lição sugerida). De 50% a 79%: prática normal. 80% ou mais com 20 questões:
  habilidade "dominada", medalha, e ela passa a aparecer só na revisão espaçada.
- **Medalhas:** bronze (60%), prata (80%), ouro (80% mantido após revisão de 21 dias). Aprovado.

### Missão diária (aprovado em 04/12/2026)

- **8 questões, cerca de 10 minutos.** Concluir a missão é o que vale o dia do streak (freeze semanal continua igual).
- **Divisão:** até **3 de revisão espaçada** (as que venceram hoje: erros e habilidades antigas, nos intervalos de 1, 3, 7 e 21 dias);
  o resto vem da habilidade liberada em que o aluno está (reforço, se o domínio estiver abaixo de 50%). Sem revisão vencida,
  as 8 são de prática. Revisão que não coube fica para o dia seguinte, sempre a mais atrasada primeiro.
- **Retomada:** continua salvando a cada resposta, como hoje.
- **Depois da missão (opcional, vale XP e não vale streak):**
  - **Desafio OBMEP do dia:** 1 questão difícil, no lugar do desafio diário atual.
  - **Treino livre:** o aluno escolhe uma habilidade liberada e pratica quanto quiser.
  - **Mini-simulado da semana:** 10 questões misturando o que já foi liberado; uma vez por semana.
  - **Lições e fichas-resumo:** reler tudo o que já foi liberado.

### Diagnóstica no app (aprovado em 04/12/2026)

- **Uma por bimestre**, aberta quando o professor libera o bimestre: **2 questões por habilidade daquele bimestre** (cerca de 15 minutos).
- **Uso:** com 0 de 2, a habilidade começa em reforço (lição sugerida e questões mais fáceis); com 2 de 2, começa com domínio
  adiantado; com 1 de 2, prática normal. Não conta XP de acerto, só o bônus de concluir, para o aluno não "chutar rápido".
- **Questões próprias da diagnóstica:** ficam fora da missão e do treino (não podem já ter sido vistas).
- **No painel:** resultado por habilidade e por aluno, para o professor planejar a aula do bimestre.
- A diagnóstica de **papel** (Pré e Pós) continua separada, para a pesquisa.

## 3. Produção do banco de questões

Meta: 50 ou mais por habilidade. Quatro fontes, todas passando pelos mesmos conferidores antes de entrar no app:

1. **Questões por variação (gerador):** um modelo com números sorteados (ex.: "Calcule x% de N") vira dezenas de questões
   com gabarito e distratores calculados por código. O professor revisa **o modelo**, não cada variação.
   Serve bem para números, álgebra e porcentagem; pouco para geometria e leitura de gráficos.
2. **Itens públicos adaptados:** itens liberados do SAEB/Inep, OBMEP e avaliações estaduais, com a fonte em cada questão.
   Conferir os termos de uso de cada fonte antes (a OBMEP, em especial).
3. **Lotes gerados com Gemini ou DeepSeek:** um "pacote de pedido" pronto (modelo do JSON, regras, exemplos, exigência de
   variar a letra certa). A resposta passa por `conferir-estrutura`, `conferir-calculo` e revisão do professor.
4. **Questões escritas pelo professor:** um modelo simples (Markdown ou planilha) que um script converte para JSON.

Regra de publicação mantida: **nenhuma questão entra sem revisão do professor.** Para não travar, a revisão é por lote e a
ficha `revisao-conteudo.md` passa a ser gerada por habilidade.

## 4. Fases até fevereiro (cerca de 10 semanas) e depois

Prioridade decidida: **estrutura nova + conteúdo do 1º bimestre prontos no primeiro dia**; o resto entra em lotes durante o ano
(o app se atualiza sozinho).

| Fase | O que entrega | Quem valida | Modelo sugerido |
| :--- | :--- | :--- | :--- |
| 0. Mapa do ano | Matriz oficial transcrita (`habilidades.json`), distribuição das habilidades pelos 4 bimestres, encaixe das 150 questões atuais | Professor | Opus |
| 1. Formato do conteúdo | Esquema novo (habilidade, 4 tipos de questão, figura SVG, lição em telas, fonte), migração das 150, conferidores adaptados | Professor + `verificar.mjs` | Opus (plano), Sonnet (código) |
| 2. Exportação 2.0 | Schema 2.0 com letra escolhida, tipo de questão e simulados; painel importa 1.0 e 2.0 | Testes | Opus |
| 3. App do aluno | Avanço misto, revisão espaçada, novos formatos, lições em telas, mapa do ano, medalhas, diagnóstica no app | Testes + celular | Sonnet, em partes pequenas |
| 4. Simulados | Mini semanal, bimestral e por código (SAEB completo fica para o futuro) | Testes | Sonnet |
| 5. Painel | Liberação (calendário/código), montar simulado, relatórios por habilidade e distrator mais escolhido | Testes | Sonnet |
| 6. Ferramentas de produção | Geradores por variação, pacote de pedido para Gemini/DeepSeek, conversor do modelo do professor | Professor | Sonnet |
| 7. Conteúdo do 1º bimestre | Lições e 50+ questões por habilidade do bimestre | **Professor (revisão)** | Opus para revisão pedagógica |
| 8. QA pré-turma | Roteiro da seção 7.1 refeito, 2 celulares, modo avião | Professor | Haiku |
| Durante o ano | Lote de cada bimestre pronto até 3 semanas antes de o bimestre começar | Professor | Sonnet/Opus |

Fase 0 (04/12/2026): matriz em `habilidades.json`; encaixe (`encaixe-questoes.md`) e distribuição por bimestre
(`distribuicao-bimestres.md`) **validados em 09/12/2026**: encaixe como proposto; bimestres com 11, 17, 17 e 14 habilidades
(gráficos 9E1.2 e 9E2.1 no 2º); SAEB pela saída A (4º bimestre liberado nas primeiras 4 semanas); sem livro didático a seguir.

Fase 1 (09/12/2026, plano em `plano-fase1.md`): **feita.** Pasta `conteudo-2027/` com 154 questões (150 migradas e 4 de exemplo)
e 10 lições provisórias; conferidores de estrutura, cálculo e teoria e ficha por habilidade no formato novo; `verificar.mjs` verde.
A parte 1e (figura em `b06_q01` e `b06_q05`) aguarda a revisão do professor. **Fase 2 feita (10/12/2026)** (plano `plano-fase2.md`): schema 2.0 com a letra escolhida, validador e conversor no painel, app gravando a letra, montador do 2.0 e distratores no `analisar-questoes.mjs`. Importar o 2.0 no painel de verdade fica na Fase 5.
**Fase 5 feita (11/12/2026)** (plano `plano-fase5.md`): painel por habilidades, importação do 2.0, abas Habilidades, Liberação e Simulados, distratores e relatório por habilidade.

**Fase 6 feita (11/12/2026)** (plano `plano-fase6.md`): pedido e recebimento de lotes do Gemini, gerador por variação (18 modelos do 1º bimestre), conversor do modelo do professor, rascunho com ficha de revisão e `aprovar-lote`.

**Registro (11/12/2026):** antes da Fase 7, o app será alimentado com as questões e os textos da primeira avaliação, fornecidos pelo professor (ver `HANDOFF.md`).

As fases 3, 4 e 5 só começam depois de 0, 1 e 2 aprovadas: elas definem o formato de que todo o resto depende.

## 5. Riscos

- **Tamanho:** é praticamente um app novo em cerca de 10 semanas. O simulado SAEB completo já saiu do prazo (organização futura);
  se apertar, o próximo corte sugerido é deixar os desafios OBMEP para o 2º bimestre (o mini-simulado e a liberação são indispensáveis desde o início).
- **Revisão do professor:** 50 questões por habilidade é muito texto para revisar. Os geradores por variação e a revisão por lote
  são o que torna isso viável.
- **Dados antigos:** o schema 2.0 precisa ler as exportações 1.0, mesmo que não haja turma usando o 1.0.
- **Pesquisa:** com ano inteiro e ritmo misto, as métricas do piloto (seção 1.2) precisam ser redefinidas (ex.: Pré em fevereiro,
  Pós em novembro, faixas de uso por bimestre).
- **Termo LGPD:** dados continuam no celular e no JSON; o termo só muda no texto do período (ano inteiro em vez de 10 semanas).

## 6. Pontos fechados e abertos

Fechados em 04/12/2026: liberação pelos dois caminhos; regras de domínio e medalhas; missão diária e diagnóstica no app (seção 2).

Organização futura (fora do prazo de fevereiro): **simulado SAEB completo** (tempo e número de questões; a prova real tem
2 blocos de 13 itens de Matemática por aluno).

Ainda aberto: **calendário escolar 2027** (início e fim de cada bimestre), que o professor vai informar. Sem ele, a Fase 0 usa
4 bimestres de cerca de 10 semanas como provisório.

## 7. Pontas soltas fechadas antes da Fase 0 (04/12/2026)

Decididas pelo professor:

- **Troca ou perda de celular:** o aluno abre o último JSON exportado no celular novo e o app volta de onde parou (sem servidor).
- **Turmas:** uma turma em 2027, mas os formatos (exportação, painel, liberação, simulados) já guardam o código da turma,
  para abrir várias depois sem refazer nada.
- **Pesquisa:** diagnóstica de papel Pré em fevereiro e Pós em novembro, cruzada com as faixas de uso; as 3 perguntas do
  piloto continuam, medidas por bimestre. A seção 1.2 da especificação será reescrita na v4.0.
- **Revisão do conteúdo:** ficha no computador, um arquivo por lote, organizado por habilidade (como a `revisao-conteudo.md`);
  o professor anota os IDs a mudar.

Técnicas (resolvidas na Fase 1, com recomendação para o professor aprovar):

- **IDs fixos:** questão nunca é apagada, só desativada (`ativa: false`); o ID não muda quando o texto muda.
- **Resposta digitada:** aceitar vírgula ou ponto, fração e negativo; gravar o valor digitado quando errado.
- **Verdadeiro ou falso:** peso menor no cálculo de domínio (o chute acerta metade das vezes).
- **Questões por variação:** análise de acerto pelo modelo, não por variação.
- **Tamanho:** conteúdo baixado por bimestre; na exportação, respostas antigas resumidas por habilidade.

## 8. Uso em sala ao longo do ano (04/12/2026)

- **Nota de participação:** o uso vale um pouco de nota, por missões feitas no bimestre (não por acerto). O painel calcula
  e mostra no relatório. Efeito na pesquisa: a pergunta 1 ("hábito sem obrigação externa") passa a medir hábito com um
  incentivo pequeno; registrar isso no relatório.
- **Férias, recessos e feriados:** marcados no calendário publicado pelo painel. Nesses períodos o streak congela (não gasta
  freeze) e aparece uma **missão de férias opcional** com XP extra.
- **Acesso:** a turma, em geral, tem celular e internet, mas o app prepara três saídas para quem não tiver:
  **celular compartilhado** (mais de um aluno no mesmo aparelho, escolhe quem vai estudar ao abrir), **atualização no Wi-Fi da
  escola** (o painel avisa quem está com conteúdo antigo) e **material impresso** equivalente à missão.
- **Acessibilidade e inclusão:** letra maior e alto contraste nas configurações do aluno; **leitura em voz alta** do enunciado
  com a voz do próprio celular; **trilha adaptada** para alunos com plano individual (marcados no painel: questões mais fáceis e
  missão menor).

## Situação em 21/12/2026 (conferida; não refazer)

Fases **0 a 6 feitas**. **Fase 8 (QA pré-turma)** feita pelo professor em 21/12/2026 (2 celulares, modo avião). **Fase 7 (conteúdo do 1º bimestre)**: o banco está com **3.150 questões em 59 habilidades**, 56 com 50 ou mais e 3 abaixo (faltam 5, só no 2º bimestre; o 1º bimestre está fechado, com 50 ou mais em todas as habilidades); 1.609 dessas entraram no `teste` do pacote de 20/12 **sem a revisão das fichas**, e o professor ainda precisa revisá-las. Os avisos de questão difícil faltando em 9N1.1, 9N1.7 e 9N1.9 já foram resolvidos (as três têm questões difíceis: 10, 10 e 8). Falta o material da primeira avaliação, o calendário escolar 2027 e a passagem ao `main`. Números sempre por `node ferramentas/contar-questoes.mjs`.

## Revisão de 23/12/2026 (medida no repositório; a ordem é proposta, aguarda validação do professor)

Prevalece sobre a "Situação em 21/12/2026". Banco: **3.218 questões, 59 habilidades, todas com 50 ou mais**, 49% com apoio visual.

**Lacunas que o panorama não mostrava:**

| Lacuna | Medida |
| :--- | :--- |
| Lições do 1º bimestre | **8 das 11 habilidades sem nenhuma lição:** 9N1.1, 9N1.2, 9N1.4, 9N1.7, 9N1.9, 9N1.11, 9N2.1 e 9N2.4. A 9N1.8 só tem lição provisória. As 48 habilidades dos outros bimestres têm lição. |
| Contas não conferidas por programa | **2.268 questões** (218 no 1º bimestre) sem `conta` nem solução escrita: o `conferir-calculo --2027 --detalhe` lista os IDs. O V/F (426) também se confere só pela explicação. |
| Diagnóstica no app | Motor pronto, **0 questões** com `uso: "diagnostica"`. Para o 1º bimestre: 22 (2 por habilidade). |
| Promessas da seção 8 sem código | Férias, recessos e feriados (a sequência não congela), missão de férias, celular compartilhado, trilha adaptada (só o campo na exportação), nota de participação no painel. |

**Ordem proposta até a turma começar:**

1. Conferir as 218 contas do 1º bimestre (Claude), antes de o professor revisar as fichas.
2. Escrever as lições das 8 habilidades, em lotes de 2 ou 3 (Claude propõe, professor aprova).
3. Revisão das fichas do 1º bimestre (professor), já com as contas conferidas.
4. 22 questões da diagnóstica do app (podem aproveitar o material da primeira avaliação).
5. Calendário 2027 (datas do professor), com férias e feriados congelando a sequência.
6. `antes-do-main` e passagem ao `main`, com uma ou duas semanas de folga antes da aula.

Depois do início: contas e fichas dos bimestres 2 a 4, cada um até 3 semanas antes de começar; nota de participação antes do fim do 1º bimestre.
Decidir com o professor: celular compartilhado e trilha adaptada (só se houver aluno que precise); preços da Loja.

### Atualização de 23/12/2026 (app 2.17.0, no `teste`)

- **Contas do 1º bimestre: conferidas (item 1 da ordem proposta, feito).** 227 questões (as 218 do 1º bimestre e as do pedido L5) resolvidas sem ver o gabarito, 0 divergências; registradas em `ferramentas/calculo/solucoes-2027.mjs`. Restam **2.041 sem conferência por programa**, todas dos bimestres 2 a 4 (conferir cada bimestre até 3 semanas antes).
- **Pedido combinado L5 (68 questões):** já estava no banco, em 16 habilidades (aprovado em 21/12); o zip reenviado foi conferido e é igual ao banco.
- **Seção 8, sequência em férias e feriados: regra pronta no app** (`calendario.json`, campo `pausas: [{ "de", "ate", "nome" }]`). **Falta** a tela do painel que grava as pausas; até lá, um calendário gerado pelo painel sai sem elas.
- **Seção 8, aguardando o professor:** prévia do cadastro de pausas, da missão de férias e da nota de participação (https://claude.ai/artifact/NuY3kwnjSovPP9W1x7NGRm). Celular compartilhado e trilha adaptada continuam sem código e dependem de saber se há aluno que precise.

### Atualização de 23/12/2026 (app 2.18.0, painel 1.16.0, no `teste`)

Prévia aprovada pelo professor ("tudo A"). **Seção 8 feita:** férias, recessos e feriados (cadastro na aba Liberação, sequência parada, cartão na Início), **missão de férias** (8 questões já vistas, XP em dobro, uma por dia, não vale a sequência) e **nota de participação** (aba Painel: período, meta de missões e valor; conta só missão feita). Fim de semana segue como antes. **Continuam sem código:** celular compartilhado e trilha adaptada.
- **Contas dos bimestres 2 a 4: conferidas (23/12/2026).** 2.035 questões resolvidas sem ver o gabarito (`ferramentas/calculo/respostas/`), nenhum gabarito errado. Redação de 4 questões corrigida e `9N1.3_q057` retirada, com aprovação.
- **Trilha adaptada: feita (23/12/2026, app 2.19.0, painel 1.17.0).** Celular compartilhado: prévia e plano aprovados, partes C1 (app 2.20.0), C2 (telas, app 2.21.0) e C3 (senha esquecida e sair do celular, app 2.22.0 e painel 1.18.0) feitas no `teste`; plano em `materiais/plano-celular-compartilhado.md`.

### Atualização de 24/12/2026

- **Diagnóstica no app (item 4 da ordem proposta): adiada para fevereiro de 2027**, por decisão do professor. Não propor antes.
- **Calendário 2027 (item 5): também adiado para fevereiro de 2027**, por decisão do professor.

## Fila de revisão com o Gemini (desde 27/12/2026)

**Decisão do professor (27/12/2026): todas as revisões são feitas por ele com o Gemini.** O que precisar de revisão entra nesta tabela; revisado, o professor avisa, o Claude aplica as mudanças e marca aqui. As mensagens prontas estão em `materiais/para-gemini/LEIA.md`, seção 11. **Modelo para aplicar as correções: Sonnet** (edição simples).

**Piloto do passo a passo no `main` desde 29/12 (app 3.2.0).** Falta, quando o professor pedir: preparar o pedido para o Gemini escrever os passos das outras questões.

| O que revisar | Onde está | Prazo | Situação |
| :--- | :--- | :--- | :---: |
| Textos das telas da Revisão com código (app e painel), app 3.14.0 | `app-matematica-9ano/js/ui/praticar-revisao.js`, `painel-professor-9ano/js/ui/tab-revisao.js` | já no `main` desde 01/01/2027 | pendente |
| Jogos do 1º bimestre (J1): Decida rápido, Classifique e Qual é? em 8 habilidades | `materiais/lotes/jogos-1bim.md` | já no `main` desde 28/12 | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Jogos do 2º bimestre (J4): Decida rápido, Classifique e Qual é? em 13 habilidades | `materiais/lotes/jogos-2bim.md` | já no `main` desde 28/12 | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Jogos do 3º bimestre (J5): Decida rápido, Classifique e Qual é? em 13 habilidades | `materiais/lotes/jogos-3bim.md` | já no `main` desde 28/12 | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Jogos do 4º bimestre (J6): Decida rápido, Classifique e Qual é? em 13 habilidades (a ficha traz também os de 9A1.8) | `materiais/lotes/jogos-4bim.md` | já no `main` desde 28/12 | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Textos e desafios dos 12 laboratórios (L1 a L6) | `materiais/lotes/textos-laboratorios.md` | já no `main` desde 28/12 | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Resolução passo a passo (F10.2): piloto de 10 questões da 9N1.5 e da 9A1.1 | `materiais/lotes/passos-piloto.md` | antes de publicar no app de teste | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Atividades abertas (F10.4): 8 do 1º bimestre, com a resposta esperada | `materiais/lotes/abertas-piloto.md` | antes de publicar no app de teste | ✅ revisada em 28/12, no `main` desde 29/12 (3.2.0) |
| Textos das "Contas do dia" (A2): explicações e nomes dos erros, 53 contas de exemplo | `materiais/lotes/textos-contas.md` | antes de as telas (A3, prontas no `teste`) irem para o `main` | ✅ revisada e aplicada em 30/12 (app 3.8.1, painel 1.24.3, `teste`) |
| Nomes dos erros das "Contas do dia" no painel (A4), 59 nomes | `materiais/lotes/nomes-erros-painel.md` | antes de o painel 1.23.0 ir para o `main` | ✅ revisada e aplicada em 30/12 (app 3.8.1, painel 1.24.3, `teste`) |
| 21 questões no estilo das olimpíadas para o banco comum (lote `estilo-olimpiadas-1`) | `materiais/lotes/estilo-olimpiadas-1.md` | no `teste` desde 30/12 (app 3.7.1); antes do `main` | ✅ revisada e aplicada em 30/12 (app 3.8.0, `teste`) |
| 40 questões da OBMEP (B3) | `materiais/lotes/olimpiada-obmep.md` | antes de o app 3.7.0 ir para o `main` | ✅ revisada em 30/12, sem correções |
| 40 questões da OLITEF (C1) | `materiais/lotes/olimpiada-olitef.md` | antes de o app 3.7.0 ir para o `main` | ✅ revisada e aplicada em 30/12 (2 textos, app 3.8.0, `teste`) |
| 20 questões extras das olimpíadas, enviadas pelo professor (`obmep_q41` a `q50`, `olitef_q41` a `q50`) | as mesmas duas fichas, marcadas "só treino" | sem prazo | ✅ no `main` desde 31/12, por ordem do professor |
| OLITEF, lote 1 de 5 (orçamento): 50 questões (`olitef_q51` a `q100`) | `materiais/lotes/olitef-lote-1.md` | no `main` desde 31/12; antes de a turma começar | a revisar |
| OLITEF, lotes 3 a 5: 150 questões (`olitef_q151` a `q300`), no app de teste | `materiais/lotes/olitef-lote-3.md` a `-5.md` | no `main` desde 31/12; antes de a turma começar | a revisar |
| OLITEF, lote 2 de 5 (consumo): 50 questões (`olitef_q101` a `q150`) | `materiais/lotes/olitef-lote-2.md` | no `main` desde 31/12; antes de a turma começar | a revisar |
| Tipos novos do 1º bimestre: 550 questões, 11 fichas | `materiais/lotes/<habilidade>-L6.md` | antes de a turma começar | ✅ revisadas e aplicadas em 31/12 (app 3.13.1, `teste`) |
| Questões extras do 3º e do 4º bimestre: 136, em 19 fichas | `materiais/lotes/<habilidade>-L4b.md` | até 3 semanas antes de cada bimestre | ✅ revisadas em 31/12, sem correções |
| Fichas do pacote de 20/12 do 2º bimestre (15 habilidades) | `materiais/lotes/revisao-2bim-pacote-2026-12-20.md` | até 3 semanas antes do bimestre | ✅ revisada e aplicada em 29/12 (app 3.3.1, `teste`) |
| Fichas do pacote de 20/12 do 3º bimestre (17 habilidades) | `materiais/lotes/revisao-3bim-pacote-2026-12-20.md` | até 3 semanas antes do bimestre | ✅ revisada e aplicada em 29/12 (app 3.3.2, `teste`) |
| Fichas do pacote de 20/12 do 4º bimestre (14 habilidades) | `materiais/lotes/revisao-4bim-pacote-2026-12-20.md` | até 3 semanas antes do bimestre | ✅ revisada e aplicada em 29/12 (textos e 77 figuras, app 3.3.4, `teste`) |
| Textos das lições: 9N1.1 e 9N1.2 (as outras, só se o professor quiser) | `materiais/lotes/licao-9N1.1_l01.md` e `licao-9N1.2_l01.md` | sem prazo | ✅ revisadas e aplicadas em 29/12 (app 3.3.5, `teste`) |
| Textos das lições da 9N1.4 (revisados pelo Claude, a pedido do professor) | `materiais/lotes/revisao-licoes-9N1.4.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.6, `teste`) |
| Textos das lições 9N1.5_l01 e 9N1.7_l01 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N1.5.md` e `revisao-licoes-9N1.7.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.7, `teste`) |
| Textos das lições b06 (9N1.8) e 9N1.9_l01 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N1.8.md` e `revisao-licoes-9N1.9.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.8, `teste`) |
| Textos das 4 lições da 9N1.11 e da 9N2.1 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N1.11.md` e `revisao-licoes-9N2.1.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.9, `teste`) |
| Textos das 4 lições da 9N2.3 e da 9N2.4 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N2.3.md` e `revisao-licoes-9N2.4.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.10, `teste`) |
| Textos das lições antigas b01 a b04 da 9N1.5 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N1.5-antigas-1.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.11, `teste`) |
| Textos das lições antigas b05, b07, b08 e b09 da 9N1.5 (revisados pelo Claude) | `materiais/lotes/revisao-licoes-9N1.5-antigas-2.md` | sem prazo | ✅ aprovadas e aplicadas em 29/12 (app 3.3.13, `teste`) |
| Textos das lições do 2º ao 4º bimestre (50 lições: 19, 17 e 14; revisados pelo Claude, a pedido do professor em 29/12) | `materiais/lotes/revisao-licoes-2bim-lote-1.md` e `-2.md` | até 3 semanas antes de cada bimestre | lote 1 (9A2.2, 9A1.4, 9A1.3 e 9A1.1) ✅ em 29/12 (app 3.3.15, `teste`); lote 2 (9N1.3, 9N1.10, 9N1.6, 9M2.1 e 9A1.2) ✅ em 29/12 (app 3.3.16, `teste`); lote 3 (9A2.3, 9A2.1, 9N2.2 e 9E2.4) ✅ em 29/12 (app 3.3.17, `teste`); lote 4 (9E1.2, 9E2.1, 9E1.5 e 9E1.4, fecha o 2º bimestre) ✅ em 29/12 (app 3.3.18, `teste`); lote 5 (o 1º do 3º bimestre: 9G1.9, 9G1.10, 9G1.5, 9G1.6, 9G1.4 e 9G2.3) ✅ em 29/12 (app 3.3.19, `teste`); lote 6 (o 2º do 3º bimestre: 9M2.2, 9M2.3, 9G1.7, 9G2.5, 9G2.6 e 9G2.4) ✅ em 29/12 (app 3.3.20, `teste`); lote 7 (o último do 3º bimestre: 9G1.8, 9G2.7, 9G1.2, 9G1.3 e 9M2.4) ✅ em 29/12 (app 3.3.21, `teste`); lote 8 (o 1º do 4º bimestre: 9G2.8, 9G1.1, 9G2.1, 9A1.5 e 9A1.8) ✅ em 29/12 (app 3.3.22, `teste`); lote 9 (o 2º do 4º bimestre: 9A2.5, 9A1.6, 9A1.7, com o título do exemplo 1 corrigido, 9A2.4 e 9G2.2) ✅ em 29/12 (app 3.3.23, `teste`); lote 10 (o último do ano: 9E1.1, 9E1.3, 9E2.3 e 9E2.2) ✅ em 29/12 (app 3.3.24, `teste`); **concluído: as 50 lições, no `main` desde 29/12 (3.3.24)** |
| Figuras das lições do 3º bimestre (17) | `materiais/lotes/figuras-licoes-3bim.md` | até 3 semanas antes do bimestre | ✅ aprovadas em 29/12, no `main` desde 29/12 (3.3.26) |
| Tipos novos do 3º bimestre (849 questões, 17 habilidades) | `materiais/lotes/<habilidade>-L6.md` (olhar a `9G1.6_q129`: resposta "depende da definição") | até 3 semanas antes do bimestre | ⏳ a revisar com o Gemini (`teste`, 3.16.0) |
| Tipos novos do 4º bimestre (700 questões, 14 habilidades) | `materiais/lotes/<habilidade>-L6.md` | até 3 semanas antes do bimestre | ⏳ em rascunho desde 02/01/2027; falta o "aprovado" e a revisão com o Gemini |
| Fala do astronauta temporária, por cima dos outros itens | https://claude.ai/artifact/KFw2WzdEBCT2ABujGYhtx3 | sem prazo | ✅ aprovada em 29/12 no `main` desde 29/12 (3.3.29) |
| Ajustes da tela Início (sete, das fotos do professor) | https://claude.ai/artifact/GWGc8RSBshKpdv6tSpuqkV | sem prazo | ✅ aprovados em 29/12 no `main` desde 29/12 (3.3.28) |
| Figura da `9N1.3_q005` (apoio visual: 59 de 59 habilidades na meta) | `materiais/lotes/figuras-9N1.3.md` | sem prazo | ✅ aprovada em 29/12 no `main` desde 29/12 (3.3.28) |
| Figuras das lições do 4º bimestre (14) | `materiais/lotes/figuras-licoes-4bim.md` | até 3 semanas antes do bimestre | ✅ aprovadas em 29/12, no `main` desde 29/12 (3.3.26) |
| Símbolos detalhados das habilidades (59) | `materiais/pranchas-simbolos-detalhados/` | sem prazo | Números (15) ✅ aprovados em 29/12 (app 3.3.13, `teste`); Álgebra (13), Medidas (4), Geometria (18) e Estatística (9) ✅ aprovados em 29/12 (app 3.3.14, `teste`) |
| Textos do "Avisar erro" (botão, 4 motivos, agradecimento e o cartão do painel) | `app-matematica-9ano/js/motor/avisos.js` e `js/ui/aviso-erro.js` | no `main` desde 31/12; antes de a turma começar | ⬜ na fila |
| Textos do painel novo (telas Hoje, busca, resumo da semana, níveis "Precisa de você", "Acompanhar" e "Em dia") | `painel-professor-9ano/js/analytics/hoje.js`, `risk-detector.js` e `js/ui/tab-hoje.js` | no `main` desde 31/12; antes de a turma começar | ⬜ na fila |

## Situação em 24/12/2026 (fim do ciclo de refinamento)

**Feito, da ordem de 23/12:** item 1 (contas conferidas), item 2 (lições das 59 habilidades), item 3 (fichas do 1º bimestre revisadas e corrigidas) e item 6 (passagem ao `main`, app 2.26.3 e painel 1.18.0). Refinamento visual completo: figuras nas lições do 1º bimestre, astronauta nas telas, acessórios, selos, álbum e cartas.

**App em todos os tipos de tela (29/12):** aprovado e feito no app 3.3.0; no `main` desde 29/12 (3.3.24) (`materiais/plano-tipos-de-tela.md`).

**Figurinhas e cartas V4 (25/12):** feitas no app 2.27.0 (`teste`), com 4 cartas novas. Acabamentos animados no 2.28.0 (`teste`).

**App 2.26.6 no `teste` (24/12):** álgebra com figura, 50 fáceis e figuras das lições do 2º bimestre, aprovadas.

**Falas dos mascotes e figurinhas novas:** no `main` desde 24/12/2026 (app 2.26.5).

**Visual Caderno de campo excluído (25/12):** app 2.31.0 (`teste`), por ordem do professor.

**Relatório cifrado (F12.5) excluído dos planos (25/12):** por ordem do professor; não propor de novo.

**Correções e ideias do professor (25/12):** app 2.31.1 (`teste`) com a compra dupla e a Início vazia corrigidas; verdadeiro ou falso e botões Voltar feitos no 2.32.0 (opções A aprovadas, 25/12); bolinha do Simulado no 2.33.0; troféu em 3D no 2.34.0; estrelas do Mapa cintilando e flutuando no 2.35.0; confete novo no 2.36.0; Resultado com rolagem e vibração no 2.40.0; brasão novo (15 níveis, peças e curva de XP até 18.700) no 2.41.0. Fila das 12 ideias: `HANDOFF.md`, "Ideias do professor".

**26/12:** plano do Firebase aprovado com tudo A (`materiais/plano-firebase.md`), termo na escola e criação dos projetos em fevereiro de 2027 (professor). A turma começa com o arquivo exportado; a nuvem é ligada depois. N1 (regras de acesso) feita; tela do código e envio automático (N2) feitos, desligados até haver projeto. Prévia da aba Turma do painel (N3) a aprovar. Aba Turma do painel (N3, painel 1.19.0) feita. N4 (trocar de celular e usar dois, app 2.48.0) feita, com a bateria completa passando. N5 (apagar aluno e turma, cópia de segurança, painel 1.20.0) feita. Para fevereiro, com os projetos criados: teste em 2 celulares e passagem ao `main`.

**26/12:** app 2.46.0 e painel 1.18.2 (`teste`): auditoria de segurança e testes. Correções no principal desde 26/12 (app 2.26.7, painel 1.18.3).

**27/12:** app 2.54.0 (`teste`): voltar para onde estava e os 8 ajustes de usabilidade aprovados, com a missão extra de recomposição e as cartas mais lentas; laboratórios e jogos rápidos com plano validado (`materiais/plano-laboratorios-e-jogos.md`); laboratório novo, parte L1 (Pizza das frações e moldura), no `teste` (app 2.55.0); L2 a L6 no app 2.56.0: os 12 laboratórios reformados. App 2.56.1 e painel 1.20.4: 8 defeitos da revisão do código corrigidos. Partida nova dos jogos (J2 e J3) feita no app 2.57.0 (`teste`). Próxima: J1 (jogos do 1º bimestre).

**26/12:** app 2.49.0 (`teste`): Brasão V4. App 2.50.0: Conquistas em grade (opção A aprovada). App 2.51.0 (27/12): 36 conquistas, com as 21 novas aprovadas. App 2.52.0: 3 regras ajustadas (Caderno limpo, Volta por cima e 40 habilidades). Checklist de usabilidade no celular concluído, sem bugs (27/12). Passagem ao `main`: feita em 27/12/2026 (app 2.56.1), por ordem do professor. Falta o professor ver. Sem aluno real até fevereiro ou março.

**26/12:** app 2.45.0 (`teste`): curiosidade do dia com o astronauta (ideia 11) e Brasão V3. Falta o professor ver. Só resta a ideia 12 (equipes, depende do Firebase).

**26/12:** app 2.44.0 (`teste`): jogos e laboratórios em duas abas (ideia 10). Falta o professor ver.

**26/12:** app 2.42.0 (`teste`): o app de teste vem com tudo liberado, a pedido do professor; na 2.43.0, o botão para alternar com o aluno começando. Falta o professor ver.


**25/12:** tela de abertura (ideia 8, opção C) no `teste` (app 2.39.0), aguardando o professor olhar no celular.
**25/12:** selos de conquista V2.4 no `teste` (app 2.38.0), aguardando o professor olhar no celular.

**25/12:** miniaturas V2.1 dos jogos e laboratórios no `teste` (app 2.37.0), aguardando o professor olhar no celular.
**28/12:** revisão dos textos com o Gemini aplicada (`materiais/revisoes/revisao-gemini-2026-12-28.md`); passo a passo (10 questões) e atividades abertas (8) ligados (app 3.2.0, painel 1.22.0), no `main` desde 29/12.

**28/12:** 36 medalhas novas das conquistas, V3.3 do professor (app 3.1.0), no `main` por ordem dele.

**27/12:** beleza uniforme do app (`materiais/plano-uniforme.md`): U1 feita (ícones, app 2.62.0, no `teste`); U2 aprovada e U3 feita (59 símbolos na trilha e nas listas, app 2.63.0, no `teste`); U4 feita (app 2.64.0, no `teste`, 28/12); U5 feita (app 2.65.0, no `teste`, 28/12). Plano concluído. **28/12:** app 2.65.0 passado ao principal (`antes-do-main`: PODE). Aprovadas a resolução passo a passo (F10.2, código no `teste`, app 2.66.0; piloto em revisão) e as atividades abertas (F10.4, código no `teste`, app 2.67.0 e painel 1.21.0; 8 atividades em revisão); editor de questões excluído (`materiais/plano-ideias-futuras.md`). Contorno fino em todos os botões: feito (app 2.68.0, no `teste`). Linhas finas e escuras também nos desenhos dos ícones: feito (app 2.69.0). **App 3.0.0 e painel 1.21.1 passados ao principal em 28/12** (`antes-do-main`: PODE).

**30/12:** 11 pedidos ao Gemini só de tipos novos de questão (F6), 1º bimestre, 550 questões (50 cada, a pedido do professor); recebidos em 31/12.

**31/12, app 3.13.0 e painel 2.1.0 (`teste`):** pacote de 30 lotes: 686 questões e 348 imagens (`materiais/lotes/pacote-30-lotes-2026-12-31.md`); revisado com o Gemini; no `main` desde 01/01/2027 (3.14.0).

**30/12, cobertura da OLITEF:** 5 pedidos de 50 questões ao Gemini (`materiais/plano-olitef-cobertura.md`); em janeiro, conferir com o conteúdo oficial, ampliar e revisar tudo com mais detalhe.

**30/12:** plano de operações básicas, OBMEP e OLITEF aprovado, tudo A (`materiais/plano-base-e-olimpiadas.md`). Prévia do treino de contas (A1) aprovada motor (A2) e telas com a missão do dia (A3) feitos, e aba "Contas" no painel (A4) feita, app 3.5.0 e painel 1.23.0 no `teste`; questões com 5 alternativas (B1) feitas, app 3.6.0 e painel 1.24.0 no `teste`; olimpíadas (B2, B3 e C1: tela, 80 questões e 4 simulados) feitas, app 3.7.0 no `teste`. **Plano concluído** e revisado pelo professor em 30/12, com mais 20 questões só de treino (app 3.8.0, `teste`).

**01/01/2027, decisões do professor (`materiais/plano-organizacao.md`):** organizar o app em 5 etapas (1, documentos, e 2, velocidade, feitas; 3, telas, e 4, painel, no `teste` desde 02/01/2027 (app 3.18.2, painel 2.5.1); da 5, limpeza e bateria feitas (PODE), falta a passagem ao `main`). Depois do 4º bimestre, não se pedem mais questões comuns: só treino de OLITEF e OBMEP.

**Falta, na ordem:**
0. **Agora:** ~~11 pedidos de tipos novos do 1º bimestre~~ (recebidos e no `teste` em 31/12, app 3.13.0). Revisão com o Gemini aplicada (app 3.13.1). Passado ao `main` em 01/01/2027, com a Revisão com código (app 3.14.0, painel 2.2.1). **01/01/2027:** 17 pedidos de tipos novos do 2º bimestre gerados e **recebidos** (845 de 850 aceitas, 417 figuras conferidas; **no `teste`, app 3.15.0 e painel 2.3.0**; o professor informou que o Gemini já revisou). **01/01/2027:** 17 pedidos do 3º bimestre gerados e **recebidos** (849 de 850 aceitas, 425 figuras conferidas; **no `teste`, app 3.16.0 e painel 2.4.0**; falta a revisão com o Gemini, na fila). **01/01/2027:** 14 pedidos do 4º bimestre gerados e, em 02/01/2027, **recebidos** (700 de 700 aceitas, 350 figuras conferidas; **em rascunho**, falta o "aprovado" do professor).
1. **Fevereiro de 2027** (não propor antes): diagnóstica no app (item 4) e calendário escolar (item 5).
2. **Até 3 semanas antes de cada bimestre (2º ao 4º):** professor revisa as fichas; figuras nas lições.
3. **Antes do fim do 1º bimestre:** professor define como usar a nota de participação (a ferramenta está pronta).
4. **Sem data:** ~~miniaturas de jogos e laboratórios~~ (feitas em 25/12, app 2.29.0, no `teste`); ~~figuras nas 2 habilidades abaixo da metade com apoio visual (9N1.5 e 9N2.1)~~ (66 aprovadas em 25/12, app 2.30.0, no `teste`).

**30/12, app 3.9.0 (`teste`):** treino das olimpíadas em rodadas de 10 e lotes 1 e 2 da OLITEF no app; faltam os lotes 3 a 5.

**30/12:** ferramenta de recebimento dos lotes da OLITEF pronta (`ferramentas/receber-olimpiada.mjs`).

**30/12:** 3 figuras (9N1.4, 9N2.2, 9M2.4) em rascunho, esperando o "aprovado".

**30/12, app 3.9.1 (`teste`):** 3 figuras aprovadas e no app (as 59 habilidades com metade de apoio visual) e correção do molde do sólido.

**30/12:** lotes 3 a 5 da OLITEF recebidos, conferidos e corrigidos (150 questões, em rascunho).

**30/12, app 3.10.0 (`teste`):** lotes 3 a 5 da OLITEF no app; cobertura de 5 lotes completa, falta a revisão com o Gemini.

**30/12:** "avisar erro na questão": prévia em `materiais/pranchas-aviso-de-erro.html`, esperando as 4 decisões do professor; sem código.

**30/12, app 3.11.0 e painel 1.25.0 (`teste`):** "avisar erro na questão" feito (decisões tudo A); falta o professor testar no celular. Os 4 textos dos motivos entram na fila de revisão com o Gemini junto com os textos do app.

**01/01/2027:** 686 questões novas e Revisão com código no `main`, por ordem do professor (app 3.14.0, painel 2.2.1).

**31/12:** tudo o que estava no `teste` passou para o `main`, por ordem do professor (app 3.12.1, painel 2.0.1). As fichas da fila marcadas "antes do `main`" e ainda por revisar (OLITEF lotes 1 a 5, textos do "Avisar erro" e do painel novo) já estão no ar: revisar com o Gemini antes de a turma começar.

**30/12:** novo painel do professor feito inteiro (painel 2.0.0, app 3.12.0; `materiais/plano-painel.md`), no `main` desde 31/12. Quando criar o projeto do Firebase, publicar também a regra nova da liberação (`turmas/{turma}/publico/calendario`).
