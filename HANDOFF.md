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
| `painel-professor-9ano/` | **Completo (partes 3.1 a 3.7) e testado:** 5 cards na aba Painel (o 5º é a taxa de exportação da semana), validador, importação com desfazer, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações, aba Documentos e instalável. |
| Testes automatizados | E2E (Playwright): `tests/e2e-aluno.mjs`, `e2e-offline.mjs`, `e2e-painel.mjs`, `e2e-instalavel.mjs`. Unitários (`node --test`): 79 no app (14 do motor de figuras), 28 no painel, 11 em `ferramentas/`. |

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
   | 0, parte 2: encaixe das 150 questões | **Proposta, aguardando o professor.** `materiais/encaixe-questoes.md` (8 habilidades cobertas). |
   | 0, parte 3: habilidades por bimestre | **Proposta, aguardando o professor.** `materiais/distribuicao-bimestres.md` (13, 15, 17 e 14; ~520 questões novas até fevereiro). |
   | Motor de figuras e explicações (pedido extra) | **Feito e no `main`.** 25 moldes em `app-matematica-9ano/js/figuras/`; guia `ferramentas/figuras/LEIA.md`; o app ainda não usa. Teste com listas em PDF/Docs: futuro. |
   | 1: formato do conteúdo | **Próxima.** Começar por um plano curto para o professor validar (ver roteiro abaixo). |
   | 2 a 8 | Não iniciadas (dependem da Fase 1). |

   **Decisões que esperam o professor** (perguntar no início da próxima conversa, antes do plano da Fase 1):
   - Encaixe (parte 2): b06_q01 e b06_q05 ficam em 9N1.7 e ganham figura? `b03_q15`/`b04_q12` (valor numérico) e `b03_q13`/`b04_q08`/`b07_q15` ("qual número completa") ficam em 9N1.5? `b04_q15` fica em 9N2.1? `b06_q08`/`b06_q14` ficam em 9N1.8?
   - Bimestres (parte 3): data do SAEB 2027 (sugestão: liberar o 4º bimestre nas primeiras 4 semanas); a escola segue um livro didático cuja ordem devemos acompanhar? Gráficos (9E1.2, 9E2.1) ficam no 1º bimestre?
   - Calendário escolar 2027 (início e fim de cada bimestre): o professor vai informar; até lá, 4 bimestres de ~10 semanas.

   **Roteiro do plano da Fase 1** (o que o plano precisa decidir; recomendações já registradas no planejamento, seção 7):
   - Esquema novo da questão: `habilidade` (código da matriz), 4 tipos (múltipla escolha, numérica digitada, verdadeiro ou falso, com figura), campo `figura` (`{ molde, dados, descricao? }` do motor), `fonte`, `ativa` (nunca apagar), IDs fixos.
   - Lição em telas (exemplo resolvido, exercício guiado, ficha-resumo), podendo usar os moldes `passos` e `resolucao`.
   - Migração das 150 questões pelo encaixe aprovado; adaptar os conferidores (`conferir-estrutura`, `conferir-teoria`, `conferir-calculo`) e a ficha de revisão por habilidade.
   - Conteúdo baixado por bimestre (tamanho) e compatibilidade com o app atual durante a troca.
   - Partes pequenas: plano, depois esquema e conferidores, depois migração, cada uma validada.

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
