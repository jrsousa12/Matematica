# Mapa dos testes automatizados

Levantamento de 17/12/2026, pedido do professor antes do avanço grande do app (pode mexer na arquitetura).
Regra que vale daqui em diante: `CLAUDE.md`, seção "Testes automatizados".
Medir de novo: `node ferramentas/cobertura/medir.mjs --e2e` (≈15 min) e ler `ferramentas/saida/cobertura/relatorio.md`.

## 1. Onde estamos hoje

**Medição de 17/12/2026, depois dos passos 1, 4, 5, 7 e 8 da sequência: 87% das linhas de código são executadas por algum teste**
(14.940 linhas; unitários 47%, ponta a ponta 65%). Todos os 469 testes unitários e os 31 de ponta a ponta passaram.
(Os 76% do primeiro levantamento estavam abaixo do real: a medição perdia o que uma tela fazia antes de a página recarregar
e contava código do painel como se fosse do app. As duas falhas do medidor foram corrigidas no mesmo dia.)

| Parte | Cobertura | Arquivos sem nenhum teste |
| :--- | ---: | ---: |
| App: regras (`js/motor/`, 49 arquivos) | 98% | 0 |
| App: figuras (`js/figuras/`) | 93% | 0 |
| App: dados do aluno (`js/db/`) | 98% | 0 |
| App: utilidades e exportação (`js/util/`, `js/export/`) | 100% | 0 |
| App: telas (`js/ui/`, 82 arquivos; nenhuma abaixo de 75%) | 97% | 0 |
| Painel: análises, conteúdo, liberação, relatórios, utilidades | 100% | 0 |
| Painel: importação (`js/import/`) | 98% | 0 |
| Painel: telas (`js/ui/`, nenhuma abaixo de 75%) | 95% | 0 |
| Painel: banco (`js/db/`) | 95% | 0 |
| Ferramentas com teste (conteúdo, geradores, IA, lote, cálculo, zip, Kahoot, professor) | 93–100% | 1 |
| Ferramentas de linha de comando (conferidores, geradores de ficha, documentos, figuras) | 0–33% | 25 |

Os conferidores (`conferir-*.mjs`) aparecem com 0% porque não têm teste próprio, mas rodam inteiros a cada `verificar.mjs`.

## 2. O que já temos

| Tipo | Quantos | Onde | Como rodar | Tempo |
| :--- | ---: | :--- | :--- | :--- |
| Unitários do app | 42 arquivos, 245 testes | `app-matematica-9ano/tests/*.test.mjs` | `node --test` na pasta | segundos |
| Unitários do painel | 8 arquivos, 70 testes | `painel-professor-9ano/tests/*.test.mjs` | idem | segundos |
| Unitários das ferramentas | 14 arquivos, 121 testes | `ferramentas/**/*.test.mjs` | idem | segundos |
| Ponta a ponta do app | 26 arquivos | `app-matematica-9ano/tests/e2e-*.mjs` | servidor na porta 8080 + `node tests/e2e-x.mjs` | 10–60 s cada |
| Ponta a ponta do painel | 3 arquivos | `painel-professor-9ano/tests/e2e-*.mjs` | sobem o próprio servidor | 20–60 s cada |
| Conferidores de conteúdo | 9 | `ferramentas/conferir-*.mjs` | dentro do `verificar.mjs` | segundos |
| Medidor de cobertura | 1 | `ferramentas/cobertura/` | `medir.mjs [--e2e]` | 3 s / 15 min |

Ponta a ponta, por assunto: missão, desafio, exportação e revisão (`e2e-aluno`); formatos de questão, lição, mapa, restaurar (`e2e-telas`); todos os tipos de tela, do celular mini ao monitor (`e2e-tipos-de-tela`); passo a passo na correção (`e2e-passos`); modo avião (`e2e-offline`); simulados (`e2e-simulado`); tipos novos (`e2e-tipos`); visuais (`e2e-ceu`, `e2e-visuais`, `e2e-questao-visuais`, `e2e-telas-grandes`); Configurações e aparelho (`e2e-configuracoes`, `e2e-aparelho`); caderno, Anterior, refazer, nova tentativa (`e2e-caderno`, `e2e-anterior`, `e2e-refazer`, `e2e-tentativa`); estudo, extras, prova, motivação, cartas, jogos, voz (`e2e-estudo`, `e2e-extras`, `e2e-prova`, `e2e-motivacao`, `e2e-cartas`, `e2e-jogos`, `e2e-jogos-reta`, `e2e-voz`); versão nova e tester (`e2e-versao`, `e2e-ambiente`); painel (`e2e-painel`, `e2e-painel-partes` (11 telas, partes, dobras e lista curta), `e2e-planejar`, `e2e-instalavel`).

## 3. Onde está fraco (menos de 50% executado)

**Dados do aluno e do professor** (o defeito mais caro: perder progresso ou trazer dado errado ao painel):
`app/js/export/snapshot.js` 52% (monta a exportação), `app/js/db/loja-repo.js` 49% (moedas), `app/js/db/zerar.js` 46%, `painel/js/db/backup.js` 28% (backup do professor), `painel/js/util/pin.js` 20%, `painel/js/util/tarefas-link.js` 6% e `app/js/motor/tarefas-link.js` 46% (tarefa por link), `app/js/util/ids.js` 44%.

**Regras com pouco teste:** `motor/resumo-vespera.js` 30%, `motor/cartas.js` 50%.

**Telas pouco visitadas pelos testes:** Loja 10%, Álbum 7%, "Salvar como imagem" da ficha 7%, ficha 18%, glossário 19%, jogos dos laboratórios 19%, zerar progresso 26%, véspera 31%, cartas 34%, extras 34%, aviso de versão 34%, flashcards 37%, resultado do simulado 41%; no painel, ficha do aluno (`modal-aluno.js`) 13%, aba Questões 58%, Configurações 66%.

## 4. Limites da medição (o que o número não diz)

- "Executada" não é "conferida": uma linha pode rodar num teste sem que ele confira o resultado. O número mostra onde **com certeza** falta teste; não prova que o resto está bem testado.
- O `sw.js` (modo offline e atualização) roda num processo à parte e não entra na conta; o comportamento dele é conferido por `e2e-offline`, `e2e-versao` e `e2e-instalavel`.
- Arquivos de dados (`js/data/*.json`) não contam; quem confere são os conferidores do `verificar.mjs`.

## 5. Sequência de execução

Uma etapa por vez, nesta ordem; cada uma vai primeiro para o `teste` e só avança com o "aprovado" do professor.
A ordem segue a lógica: primeiro o que **avisa** (portão e comando único), depois o que **mais dói se quebrar** (dados), depois o resto.

| Ordem | Etapa | O que entrega | Pronto quando | Modelo |
| :---: | :--- | :--- | :--- | :--- |
| 1 ✅ 17/12 | **T1 Portão automático** | O `verificar.mjs` mede os unitários e compara com a base de hoje (`ferramentas/cobertura/base.json`): arquivo novo sem teste = FALHA; pasta que caiu mais de 3 pontos = AVISO; medição de ponta a ponta mais velha que o último código de tela mexido = AVISO. | Um arquivo novo sem teste faz o `verificar.mjs` acusar FALHA (testado de propósito). | Sonnet |
| 2 | ✅ 17/12 **T2 Comando único antes do `main`** | `medir.mjs --e2e` para na primeira falha, repete 2 vezes o teste que falhar (separa defeito de teste instável) e diz no fim "pode ir para o `main`" ou "não pode". | O comando roda a suíte inteira e dá o veredito em uma linha. | Haiku |
| 3 ⏭️ 17/12 | **T3a Plano dos dados** | Superado (decisão do professor, 17/12/2026): os testes foram feitos direto no T3b e no T3c, e a cobertura chegou a 100%. | — | — |
| 4 ✅ 17/12 | **T3b Dados do aluno** | Testes da exportação (`snapshot.js`), moedas (`loja-repo.js`), zerar progresso e `ids.js`; teste de **atualização do banco** (celular com o banco de uma versão antiga abre a nova sem perder nada). | Esses arquivos acima de 80% e o teste de atualização passando. | Sonnet |
| 5 ✅ 17/12 | **T3c Dados do professor** | Testes do backup do painel, PIN e link de tarefa (app e painel). | Esses arquivos acima de 80%. | Sonnet |
| 6 | ✅ 17/12 **T4 Regras com pouco teste** | Testes da véspera (`resumo-vespera.js`) e das cartas (`cartas.js`). | Acima de 80%. | Haiku |
| 7 | ✅ 17/12 **T5 Telas fracas** | Um teste de ponta a ponta por tela, nesta ordem: Loja, zerar progresso, resultado do simulado, ficha do aluno no painel; depois Álbum, glossário, flashcards, cartas, extras, véspera, laboratórios, Configurações e aba Questões do painel. | Cada tela acima de 70%; telas do app e do painel acima de 85% no total. | Sonnet |
| 8 | ✅ 17/12 **T6 Ferramentas que gravam conteúdo** | Testes de `aprovar-lote`, `lote/gravar`, `receber-lote` e `migrar-2027`. | Acima de 80%. | Sonnet |

Depois da etapa 8, a base do portão (etapa 1) é atualizada com os números novos, e a regra do `CLAUDE.md` mantém tudo dali em diante.
Os outros conferidores e geradores de ficha ficam fora: já rodam a cada `verificar.mjs` ou só geram material de leitura.

## 6. Rumo aos 100% (pedido do professor, 17/12/2026)

Regra: **toda linha de código executada por algum teste que confere o resultado**, e o `antes-do-main.mjs` só diz PODE com 100%.
Ponto de partida (medição de 17/12/2026, depois da etapa 8): **87%, 1.954 linhas sem teste em 101 arquivos**, 31 de 31 ponta a ponta e 476 unitários passando.
Uma etapa por vez, na ordem do maior buraco; cada uma vai para o `teste` com o `verificar.mjs` sem FALHA. A lista exata do que falta sai do `lacunas.md`.

| Ordem | Etapa | O que entrega | Linhas sem teste no início | Modelo |
| :---: | :--- | :--- | ---: | :--- |
| 9 ✅ 17/12 | **T7 Motor dos 100%** | `antes-do-main.mjs` mede a cobertura junto com a suíte e exige 100%; `lacunas.mjs` lista cada linha que falta, com o texto; a medição passa a contar o lado do Node dos testes de ponta a ponta; base do portão regravada. | — | Opus |
| 10 ✅ 17/12 | **T8 Ferramentas de linha de comando** | Motor de teste que roda cada comando de "Comandos úteis" numa cópia do repositório e confere a saída, inclusive com um defeito de propósito (o conferidor precisa acusar): `verificar`, os `conferir-*`, `buscar`, geradores, `simulador`, figuras, documentos, cobertura. | ~1.530 | Sonnet |
| 11 ✅ 17/12 | **T9 App: figuras e regras** | Unitários dos moldes (`moldes-solidos`, `moldes-planificacao`, `moldes-geometria`...) e dos ramos que faltam em `js/motor/` e `js/db/`. | ~130 | Sonnet |
| 12 | **T10 App: telas** ✅ 17/12 | Ponta a ponta dos ramos que faltam (Perfil: falha ao baixar e compartilhar; aparelho, início, resultado, jogos, Loja, zerar...). | ~120 | Sonnet |
| 13 | **T11 Painel** ✅ 17/12 | Ponta a ponta e unitários dos ramos que faltam (aviso de versão, Configurações, exportar, liberação, banco, importação 1.0). | ~80 | Sonnet |
| 14 | **T12 Fechamento** ✅ 17/12 (100%) | `antes-do-main.mjs` dizendo PODE com 100%; base do portão regravada. Linha que não tem como rodar em teste só sai da conta com o "de acordo" do professor e o motivo registrado aqui. | o resto | Opus |
