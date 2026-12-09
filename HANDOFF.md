# HANDOFF — App de Matemática 9º Ano

Leia isto antes de mexer no código. A especificação completa (v3.0) está em `ESPECIFICACAO.md` e é a fonte de verdade;
aqui estão o estado atual e o que falta.
Detalhes (mapa do código, decisões, formato do conteúdo, histórico, ideias futuras): `REFERENCIA.md`, só por trecho com `ferramentas/buscar.mjs`.

## Estado atual

| Parte | Situação |
| :--- | :--- |
| `app-matematica-9ano/` (PWA do aluno) | **Funciona.** `tests/e2e-aluno.mjs` (19 verificações) cobre cadastro, missão, retomada, lição, desafio, exportação, freeze/streak e avanço de bloco. |
| Conteúdo (`content_version` 1.3.3) | **Completo: 10 lições + 150 questões** em 3 lotes (blocos 1–3, 4–6, 7–10). Contas conferidas. Toda alternativa errada tem o seu motivo. Letras certas equilibradas (A 38, B 38, C 37, D 37). Frações em `<span class="frac">`. |
| `materiais/avaliacao-diagnostica.md` | Avaliação diagnóstica Pré (Versão A) e Pós (Versão B), 20 questões SAEB, com gabarito. Gabarito conferido e redistribuído (5 A, 5 B, 5 C e 5 D em cada versão; "Todos/Todas..." fica sempre em D). É material de papel, o app não usa. |
| Ícones PNG do PWA | Gerados a partir de `icons/icone.svg`. |
| `revisao-setimo-ano/` (no `main` e no ramo `revisao-setimo-ano`) | **Feita em 09/12/2026.** Revisão do 7º ano (regra de três, juros simples, espaço amostral e probabilidade) no visual da Clau: conteúdo, 165 questões (55 por tema: 15 múltipla, 20 V/F meio a meio, 15 numéricas, 5 associar; níveis 1, 2 e 3, com 15 ou mais de cada; rodadas de 10 por tema e nível; 33 escritas à mão e 132 do motor gerador, a revisar pelo professor na ficha `revisao-setimo-ano/revisao-questoes.md`) e 2 jogos (memória e relâmpago). Instalável e sem internet, publicada só pelo GitHub Pages: https://jrsousa12.github.io/Matematica/revisao-setimo-ano/. Testes: `cd revisao-setimo-ano && node --test` (8) e `node tests/e2e-instalavel.mjs` e `node tests/e2e-atualizacao.mjs` (celular com versão antiga passa para a nova na primeira abertura). Motor gerador: `node revisao-setimo-ano/ferramentas/gerar-questoes.mjs` (modelos em `ferramentas/gerador/`, semente fixa). Motor de revisão: `node revisao-setimo-ano/ferramentas/conferir-revisao.mjs`. |
| `painel-professor-9ano/` | **Completo (partes 3.1 a 3.7) e testado:** 5 cards na aba Painel (o 5º é a taxa de exportação da semana), validador, importação com desfazer, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações, aba Documentos e instalável. |
| Testes automatizados | E2E (Playwright): `tests/e2e-aluno.mjs`, `e2e-offline.mjs`, `e2e-painel.mjs`, `e2e-instalavel.mjs`. Unitários (`node --test`): 84 no app, 28 no painel, 23 em `ferramentas/`. |

## Motores (ferramentas/)

- `figuras/figura.mjs` + `conferir-figuras.mjs`: motor de figuras e explicações (moldes, catálogo `FIGURAS.md`, folha de revisão, conferência matemática dos dados). Guia: `ferramentas/figuras/LEIA.md`.
- `verificar.mjs`: regra dos 300 linhas, `ARQUIVOS` do `sw.js` e testes unitários. Exceções de tamanho ficam na constante `EXCECOES`.
- `gerar-snapshots.mjs` + `simulador.mjs`: alunos fictícios ("Aluno Teste NN", RA 900001 em diante) simulados com as regras reais do app; mesma semente, mesmos arquivos. Em `problemas/`: 9 arquivos com defeito (JSON quebrado, schema errado, turma diferente e 3 avisos leves).
- `buscar.mjs`: buscador de linhas para não ler arquivos grandes inteiros (padrão, intervalo, `--id` de questão/bloco, `--resumo`). Uso em "Comandos úteis" do `CLAUDE.md`.
- `conferir-calculo.mjs`, `conferir-teoria.mjs`, `conferir-diagnostica.mjs`, `conferir-versoes.mjs` e `conferir-estrutura.mjs`: conferidores de conteúdo (gabarito, padrão da seção 2.2, avaliação diagnóstica, versões/ficha em dia e formato das questões). O `verificar.mjs` roda os cinco. `analisar-questoes.mjs`: acerto real por questão x dificuldade marcada, com as exportações dos alunos (uso depois que a turma usar o app).

## Próximos passos (só o que está aberto)

0. **Planejamento 2027 (validado em 04/12/2026)** em `materiais/planejamento-2027.md`: ano letivo inteiro pela matriz SAEB/BNCC; vira a especificação v4.0. Situação por fase:

   | Fase | Situação |
   | :--- | :--- |
   | 0, parte 1: matriz | **Feita.** 59 habilidades (Inep 2022) em `materiais/habilidades.json`. |
   | 0, parte 2: encaixe das 150 questões | **Validada (09/12/2026).** `materiais/encaixe-questoes.md`: todas as propostas aceitas (8 habilidades cobertas). |
   | 0, parte 3: habilidades por bimestre | **Validada (09/12/2026).** `materiais/distribuicao-bimestres.md`: 11, 17, 17 e 14 (gráficos no 2º); SAEB pela saída A; sem livro didático; ~420 questões novas até fevereiro. |
   | Motor de figuras e explicações (pedido extra) | **Feito e no `main`.** 25 moldes em `app-matematica-9ano/js/figuras/`; guia `ferramentas/figuras/LEIA.md`; o app ainda não usa. Teste com listas em PDF/Docs: futuro. |
   | 1: formato do conteúdo | Plano (1a) validado em 09/12/2026: `materiais/plano-fase1.md`. Parte 1b feita e aprovada (4 questões de exemplo). **Parte 1c feita (09/12/2026):** `ferramentas/migrar-2027.mjs` levou as 150 questões (8 habilidades) e as 10 lições (provisórias, em 9N1.5, 9N1.8 e 9N2.3) para `conteudo-2027/`. **Próxima: parte 1d.** |
   | 2 a 8 | Não iniciadas (dependem da Fase 1). |

   **Decisão pendente (professor):** ao juntar os blocos por habilidade, as letras certas ficaram desequilibradas:
   9N1.5 tem B em 19 de 57 (A 11, C 14, D 13) e 9N2.1 tem A em 19 de 63 (B 11, C 17, D 16). Dá só AVISO.
   Pode ficar assim ou ser redistribuído depois (trocar a ordem das alternativas no conteúdo antigo e rodar a migração de novo).
   **Próximo passo: parte 1d** de `materiais/plano-fase1.md`: `conferir-calculo`, `conferir-teoria` e a ficha de revisão
   por habilidade lendo o formato novo; `verificar.mjs` verde. O app do aluno não muda nesta fase.
   Ainda aberto: calendário escolar 2027 (o professor vai informar; até lá, 4 bimestres de ~10 semanas).

1. **Teste no celular (professor).** Abrir o app do aluno no celular, instalar como PWA e usar também offline (modo avião). Anotar o bloco ou o ID (ex.: `b03_q07`) do que quiser ajustar. Conferir com atenção `b09_q06` (reescrita), `b07_q02` (alternativa 3/9) e as 26 trocas de distratores em `materiais/proposta-distratores.md`.
2. **Registrar a alternativa escolhida** (agora parte do schema 2.0, Fase 2 do planejamento 2027). Hoje a exportação guarda só acerto ou erro. Gravar a letra escolhida mostraria quais distratores atraem os alunos (e quais nunca são escolhidos). Mexe no esquema da exportação, no app e no painel; fazer **antes** de a turma começar, senão os dados antigos ficam sem essa informação. Exige plano validado com o professor (modelo recomendado: Opus).
3. **Rodar `analisar-questoes.mjs` no primeiro mês de uso** (quando houver 10+ respostas por questão): `node ferramentas/analisar-questoes.mjs <pasta-das-exportações>`. Rever os rótulos de dificuldade com dados reais e ajustar as faixas em `FAIXAS` se preciso.
4. Itens só quando o professor pedir (ver `CLAUDE.md` e "Ideias futuras" em `REFERENCIA.md`): modelos de documentos (ano que vem) e fluxo com outra IA.

## Observações sobre o conteúdo

- Quando o conteúdo mudar: subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`.
- **Lições liberadas desde o início:** a trilha mostra o botão "Lição" em todos os blocos. A prática (missões) continua presa ao bloco da semana, que avança em 7 dias ou com 20 questões e 80% de acerto.
- Ao pedir conteúdo novo a outra IA, exigir que a resposta certa varie entre A, B, C e D (ela tende a colocar tudo em A).

## Git

Branch de trabalho: `ccr-ab0b94ca-7p89bs`. Não há servidor nem build; qualquer hospedagem estática (ex.: GitHub Pages) serve.
