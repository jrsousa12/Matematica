# HANDOFF — App de Matemática 9º Ano

Leia isto antes de mexer no código. A especificação completa (v3.0) está em `ESPECIFICACAO.md` e é a fonte de verdade;
aqui estão o estado atual e o que falta.
Detalhes (mapa do código, decisões, formato do conteúdo, histórico, ideias futuras): `REFERENCIA.md`, só por trecho com `ferramentas/buscar.mjs`.

## Estado atual

| Parte | Situação |
| :--- | :--- |
| `app-matematica-9ano/` (PWA do aluno) | **Fase 4 concluída (11/12/2026, versão 1.5.0): mini-simulado da semana e simulado com código.** **Fase 3 (versão 1.4.0): o app anda por habilidades.** Missão de 8 com revisão espaçada, domínio e medalhas, treino livre, desafio, questões nos 3 formatos (teclado na tela, V/F, figura), lição em telas com exercício guiado e ficha-resumo, mapa do ano com código de liberação, diagnóstica no app, exportação 2.0 e troca de celular. E2E: `e2e-aluno.mjs` (24 verificações), `e2e-telas.mjs` (38), `e2e-offline.mjs` (12) e `e2e-simulado.mjs`. |
| Conteúdo antigo dos blocos (`content_version` 1.5.0; só para migração) | **Completo: 10 lições + 150 questões** em 3 lotes (blocos 1–3, 4–6, 7–10). Contas conferidas. Toda alternativa errada tem o seu motivo. Letras certas equilibradas (A 38, B 38, C 37, D 37). Frações em `<span class="frac">`. |
| `materiais/avaliacao-diagnostica.md` | Avaliação diagnóstica Pré (Versão A) e Pós (Versão B), 20 questões SAEB, com gabarito. Gabarito conferido e redistribuído (5 A, 5 B, 5 C e 5 D em cada versão; "Todos/Todas..." fica sempre em D). É material de papel, o app não usa. |
| Ícones PNG do PWA | Gerados a partir de `icons/icone.svg`. |
| `painel-professor-9ano/` | **Fase 5 concluída (11/12/2026, `painel-v1.3.0`): painel por habilidades.** Importa 2.0 (o 1.0 entra convertido), 8 abas: Painel (mini-mapa das habilidades), **Habilidades** (turma × habilidade, alunos de cada uma, distratores), **Liberação** (gera `calendario.json` e código `L-XXXX`), **Simulados** (gera `S-XXXX-XXXX`, mostra e imprime a prova, resultados por aluno e por habilidade), Importar, Exportar (também relatório por habilidade), Documentos e Configurações (backup versão 2). E2E: `e2e-painel.mjs`, `e2e-planejar.mjs` e `e2e-instalavel.mjs`. |
| Conteúdo 2027 (`conteudo-2027/`, `content_version` 2027.0.3) | **Fase 1 feita.** 154 questões (150 migradas + 4 de exemplo) em 8 habilidades e 10 lições provisórias. Conferidos por estrutura, cálculo e teoria no formato novo. Ficha por habilidade: `materiais/revisao-conteudo-2027.md`. O app ainda não lê esta pasta (Fase 3). |
| Testes automatizados | E2E (Playwright): `tests/e2e-aluno.mjs`, `e2e-telas.mjs`, `e2e-offline.mjs`, `e2e-simulado.mjs`, `e2e-painel.mjs`, `e2e-instalavel.mjs`. Unitários (`node --test`): 140 no app, 60 no painel, 35 em `ferramentas/`. E2E do painel: também `e2e-planejar.mjs` (Fase 5). |

## Motores (ferramentas/)

- `figuras/figura.mjs` + `conferir-figuras.mjs`: motor de figuras e explicações (moldes, catálogo `FIGURAS.md`, folha de revisão, conferência matemática dos dados). Guia: `ferramentas/figuras/LEIA.md`.
- `verificar.mjs`: regra dos 300 linhas, `ARQUIVOS` do `sw.js` e testes unitários. Exceções de tamanho ficam na constante `EXCECOES`.
- `gerar-snapshots.mjs` + `simulador.mjs` (1.0) / `simulador-2027.mjs` + `distratores.mjs` (2.0, com `--schema 2.0`): alunos fictícios ("Aluno Teste NN", RA 900001 em diante) simulados com as regras reais do app; mesma semente, mesmos arquivos. Em `problemas/`: 9 arquivos com defeito (JSON quebrado, schema errado, turma diferente e 3 avisos leves).
- `buscar.mjs`: buscador de linhas para não ler arquivos grandes inteiros (padrão, intervalo, `--id` de questão/bloco, `--resumo`). Uso em "Comandos úteis" do `CLAUDE.md`.
- `conferir-calculo.mjs`, `conferir-teoria.mjs`, `conferir-diagnostica.mjs`, `conferir-versoes.mjs` e `conferir-estrutura.mjs`: conferidores de conteúdo (gabarito, padrão da seção 2.2, avaliação diagnóstica, versões/ficha em dia e formato das questões). O `verificar.mjs` roda os cinco e, no formato 2027, `conferir-estrutura-2027.mjs`, `conferir-calculo.mjs --2027` e `conferir-teoria-2027.mjs`. `exportar-revisao-2027.mjs` gera a ficha por habilidade. `analisar-questoes.mjs`: acerto real por questão x dificuldade marcada, com as exportações dos alunos (uso depois que a turma usar o app).

## Próximos passos (só o que está aberto)

0. **Planejamento 2027 (validado em 04/12/2026)** em `materiais/planejamento-2027.md`: ano letivo inteiro pela matriz SAEB/BNCC; vira a especificação v4.0. Situação por fase:

   | Fase | Situação |
   | :--- | :--- |
   | 0, parte 1: matriz | **Feita.** 59 habilidades (Inep 2022) em `materiais/habilidades.json`. |
   | 0, parte 2: encaixe das 150 questões | **Validada (09/12/2026).** `materiais/encaixe-questoes.md`: todas as propostas aceitas (8 habilidades cobertas). |
   | 0, parte 3: habilidades por bimestre | **Validada (09/12/2026).** `materiais/distribuicao-bimestres.md`: 11, 17, 17 e 14 (gráficos no 2º); SAEB pela saída A; sem livro didático; ~420 questões novas até fevereiro. |
   | Motor de figuras e explicações (pedido extra) | **Feito e no `main`.** 25 moldes em `app-matematica-9ano/js/figuras/`; guia `ferramentas/figuras/LEIA.md`; o app ainda não usa. Teste com listas em PDF/Docs: futuro. |
   | 1: formato do conteúdo | **Feita (09/12/2026).** Partes 1a a 1e: formato novo, 150 questões e 10 lições migradas, conferidores de cálculo e teoria e ficha por habilidade (`materiais/revisao-conteudo-2027.md`) no formato novo, `verificar.mjs` verde. **Falta o professor revisar a parte 1e:** figuras em `b06_q01` e `b06_q05` (enunciado cita "pintados na figura"). |
   | 2: schema 2.0 da exportação | **Feita (10/12/2026).** Plano `materiais/plano-fase2.md` validado (09/12/2026, as 5 recomendações aceitas). **Partes 2a e 2b feitas:** formato em `materiais/schema-2.0.md`, exemplo em `painel-professor-9ano/tests/exemplo-2.0.json`; o validador do painel lê 1.0 e 2.0 e há o conversor 1.0 → 2.0 (a importação ainda aceita só o 1.0). **Parte 2c feita:** o app de hoje grava a letra escolhida (`resposta`) em cada resposta, ainda no 1.0 (versão 1.3.4). **Parte 2d feita (10/12/2026):** montador do 2.0 (`js/export/montador-2.js`, função pura, versão 1.3.8) e alunos fictícios no 2.0 com distratores realistas (`gerar-snapshots.mjs --schema 2.0`). **Parte 2e feita (10/12/2026): Fase 2 concluída.** `analisar-questoes.mjs` mostra a errada mais escolhida e a alternativa que nunca sai (lê 1.0 e 2.0, com resumos); aviso de domínio incoerente por habilidade no 2.0; E2E do painel: 1.0 importa e 2.0 é recusado com mensagem clara, sem mexer no banco (painel `v1.2.2`). A importação de verdade do 2.0 fica na Fase 5. |
   | 3: app do aluno | **Feita (11/12/2026), partes 3a a 3i**, plano `materiais/plano-fase3.md`; versão 1.4.0. Decisões de implementação em `REFERENCIA.md` ("Fase 3 concluída"). **Falta o professor testar no celular** (pedido no plano ao fim de 3e, 3g e 3i): missão, questão numérica e V/F, lição, mapa, exportar e restaurar em outro celular. A diagnóstica só aparece quando houver questões com `uso: "diagnostica"` (Fase 7). |
   | 4: simulados | **Feita (11/12/2026), partes 4a a 4d**, plano `materiais/plano-fase4.md`; versão 1.5.0. Motores `js/motor/simulado.js` (mini da semana) e `js/motor/codigo-simulado.js` (código `S-XXXX-XXXX`, mesma prova em todo celular); sessões em `js/motor/sessao-simulado.js`; telas `js/ui/home-simulado.js` e `js/ui/resultado-simulado.js` (acertos por habilidade e revisão das erradas). Código para a turma: `node ferramentas/gerar-codigo-simulado.mjs --bimestre 1`. E2E `tests/e2e-simulado.mjs` (prova sem correção na hora, uma vez por semana e por código, mesma prova em 2 celulares, exportação 2.0 aceita pelo validador do painel, restaurar) e simulado offline em `e2e-offline.mjs`. Decisões em `REFERENCIA.md`. **Falta o professor testar no celular** (fim de 4c e 4d). |
   | 5: painel por habilidades | **Feita (11/12/2026), partes 5a a 5f de uma vez a pedido do professor**, plano `materiais/plano-fase5.md` (7 recomendações seguidas); painel `painel-v1.3.0`. O `publicar-conteudo.mjs` copia o conteúdo e os motores de código para o painel (`js/data/2027/` e `js/compartilhado/`; o `conferir-versoes.mjs` acusa cópia velha). Decisões em `REFERENCIA.md`. **Falta o professor testar:** gerar o calendário e publicá-lo, gerar um código de simulado e conferir a prova no celular. |
   | 6: ferramentas de produção | **Feita (11/12/2026), partes 6a a 6e**, plano `materiais/plano-fase6.md` (aprovado). Gemini (`gerar-pedido-ia`, `receber-lote`; pedidos do 1º bimestre em `materiais/pedidos-gemini/`), gerador por variação com 18 modelos (`gerar-variacoes`; fichas em `materiais/modelos-variacao/`), modelo do professor (`materiais/modelo-questao-professor.md`, `converter-professor`), `conferir-lote` e `aprovar-lote`. Decisões em `REFERENCIA.md` ("Fase 6 concluída"). **Falta o professor:** aprovar os 18 modelos (fichas), testar um lote com o Gemini e escrever 2 questões de teste no modelo dele. |
   | 7 e 8 | Não iniciadas (7: conteúdo do 1º bimestre, com revisão do professor). |

   **Decisões pendentes (professor):**
   - Letras certas desequilibradas ao juntar os blocos por habilidade (só AVISO): 9N1.5 tem B em 19 de 57 e 9N2.1 tem B em 11 de 63.
     Pode ficar assim ou ser redistribuído depois (trocar a ordem das alternativas no conteúdo antigo e rodar a migração de novo).
   - 9N1.1, 9N1.7 e 9N1.9 não têm questão difícil (AVISO do `conferir-teoria-2027`): resolve-se com as questões novas do 1º bimestre (Fase 7).
   **Próximo passo: Fase 7 (conteúdo do 1º bimestre)**, que precisa do professor: aprovar os modelos de variação, rodar lotes com o Gemini e revisar as fichas. Antes, plano curto da Fase 7 (quantas questões por habilidade, lições em telas, o que vem de cada fonte).
   Calendário de liberação: `app-matematica-9ano/js/data/calendario.json` ainda é o exemplo escrito à mão (1º bimestre aberto desde 01/12/2026); o professor troca pelo gerado na aba Liberação do painel quando definir as datas de 2027.
   Ainda aberto: calendário escolar 2027 (o professor vai informar; até lá, 4 bimestres de ~10 semanas).

0b. **Visual novo do app do aluno (pedido do professor, 09/12/2026):** identidade do app Conta Comigo (repositório `projeto-sophie`) em **azul**, com mascote desenhado (sem emoji). Partes (o visual geral adaptado a tablet e computador foi proposto em 10/12/2026 e deixado de lado pelo professor): **V1 feita** (cores, letra e botões maiores, cantos de 20 px, sombras, fundo quadriculado, títulos em letra arredondada; versão 1.3.5); **V2 feita** (tela inicial: cartão escuro "lousa" no topo com inicial do nome, selos de dias, XP e moedas com ícones desenhados, nível, barra de XP e missão do dia; desafio e bloco em cartões compactos abaixo; `css/inicio.css` e `js/ui/icones.js`; versão 1.3.6); **V3 feita** (questão e correção: alternativas maiores com letra em quadrado azul e efeito de "degrau", verde e vermelho vivos, correção com selo de certo/errado e XP em destaque; estilos movidos para `css/questao.css`; versão 1.3.7); **V4 mascote: adiada pelo professor (09/12/2026).** Não quer bicho nem robô (já tem a Clau em outro projeto); 4 propostas desenhadas em `materiais/propostas-mascote.html` (cubo, compasso, esquadro, infinito); nome só quando o app estiver mais desenvolvido. 
1. **Teste no celular (professor).** Abrir o app do aluno no celular, instalar como PWA e usar também offline (modo avião). Anotar o bloco ou o ID (ex.: `b03_q07`) do que quiser ajustar. Conferir com atenção `b09_q06` (reescrita), `b07_q02` (alternativa 3/9) e as 26 trocas de distratores em `materiais/proposta-distratores.md`.
2. **Registrar a alternativa escolhida: feito na Fase 2** (o app grava a letra desde a versão 1.3.4; `analisar-questoes.mjs` já conta os distratores). Hoje a exportação guarda só acerto ou erro. Gravar a letra escolhida mostraria quais distratores atraem os alunos (e quais nunca são escolhidos). Mexe no esquema da exportação, no app e no painel; fazer **antes** de a turma começar, senão os dados antigos ficam sem essa informação. Exige plano validado com o professor (modelo recomendado: Opus).
3. **Rodar `analisar-questoes.mjs` no primeiro mês de uso** (quando houver 10+ respostas por questão): `node ferramentas/analisar-questoes.mjs <pasta-das-exportações>`. Rever os rótulos de dificuldade com dados reais e ajustar as faixas em `FAIXAS` se preciso.
4. Itens só quando o professor pedir (ver `CLAUDE.md` e "Ideias futuras" em `REFERENCIA.md`): modelos de documentos (ano que vem) e fluxo com outra IA.

## Observações sobre o conteúdo

- Quando o conteúdo mudar: subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`.
- **Lições liberadas desde o início:** a trilha mostra o botão "Lição" em todos os blocos. A prática (missões) continua presa ao bloco da semana, que avança em 7 dias ou com 20 questões e 80% de acerto.
- Ao pedir conteúdo novo a outra IA, exigir que a resposta certa varie entre A, B, C e D (ela tende a colocar tudo em A).

## Git

Branch de trabalho: `ccr-ab0b94ca-7p89bs`. Não há servidor nem build; qualquer hospedagem estática (ex.: GitHub Pages) serve.
