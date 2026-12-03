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
| Dados | Exportação JSON, schema 1.0 | **Continua JSON, sem servidor**; schema 2.0 grava também **a letra escolhida** (item que já estava planejado) |
| Conteúdo atual | 10 lições e 150 questões | **Reaproveitado:** cada questão é encaixada na habilidade que cobre |

## 2. Como cada decisão funciona sem servidor

- **Liberação pelo professor:** o painel gera um arquivo `calendario.json` (quais habilidades estão abertas e desde quando),
  publicado junto com o app no GitHub Pages. O celular baixa sozinho quando tiver internet, como já acontece com o conteúdo.
  Alternativa sem internet: o painel mostra um código curto (ex.: `L-4K7P`) que o aluno digita.
- **Simulado montado no painel:** o painel transforma a escolha (habilidades, quantidade, semente) num código curto.
  O aluno digita o código e o app monta a mesma prova para todos, sem servidor. O resultado sai na exportação.
- **Avanço misto (proposta de regra, a validar):** domínio por habilidade = acerto nas últimas 10 questões dela.
  Abaixo de 50%: reforço (questões mais fáceis e lição sugerida). De 50% a 79%: prática normal. 80% ou mais com 20 questões:
  habilidade "dominada", medalha, e ela passa a aparecer só na revisão espaçada.
- **Medalhas:** bronze (60%), prata (80%), ouro (80% mantido após revisão de 21 dias). Números a validar.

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
| 4. Simulados | Mini semanal, bimestral, SAEB completo e por código | Testes | Sonnet |
| 5. Painel | Liberação (calendário/código), montar simulado, relatórios por habilidade e distrator mais escolhido | Testes | Sonnet |
| 6. Ferramentas de produção | Geradores por variação, pacote de pedido para Gemini/DeepSeek, conversor do modelo do professor | Professor | Sonnet |
| 7. Conteúdo do 1º bimestre | Lições e 50+ questões por habilidade do bimestre | **Professor (revisão)** | Opus para revisão pedagógica |
| 8. QA pré-turma | Roteiro da seção 7.1 refeito, 2 celulares, modo avião | Professor | Haiku |
| Durante o ano | Lote de cada bimestre pronto até 3 semanas antes de o bimestre começar | Professor | Sonnet/Opus |

As fases 3, 4 e 5 só começam depois de 0, 1 e 2 aprovadas: elas definem o formato de que todo o resto depende.

## 5. Riscos

- **Tamanho:** é praticamente um app novo em cerca de 10 semanas. Se apertar, o corte sugerido é deixar o simulado SAEB completo
  e os desafios OBMEP para o 2º bimestre (o mini-simulado e a liberação são indispensáveis desde o início).
- **Revisão do professor:** 50 questões por habilidade é muito texto para revisar. Os geradores por variação e a revisão por lote
  são o que torna isso viável.
- **Dados antigos:** o schema 2.0 precisa ler as exportações 1.0, mesmo que não haja turma usando o 1.0.
- **Pesquisa:** com ano inteiro e ritmo misto, as métricas do piloto (seção 1.2) precisam ser redefinidas (ex.: Pré em fevereiro,
  Pós em novembro, faixas de uso por bimestre).
- **Termo LGPD:** dados continuam no celular e no JSON; o termo só muda no texto do período (ano inteiro em vez de 10 semanas).

## 6. Pontos ainda abertos (para fechar na Fase 0)

1. Liberação: arquivo publicado, código digitado ou os dois?
2. Números das regras de domínio e medalhas (seção 2).
3. Simulado SAEB completo: tempo e número de questões (a prova real tem 2 blocos de 13 itens de Matemática por aluno).
4. Missão diária: continua 10–15 minutos? Quantas questões de revisão espaçada no máximo por missão?
5. Diagnóstica no app: quantas questões e quais habilidades (sugestão: 2 por eixo da matriz, cerca de 15 minutos).
6. Calendário escolar 2027 (início e fim de cada bimestre) para o mapa do ano.
