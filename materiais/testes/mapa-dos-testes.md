# Mapa dos testes automatizados

Levantamento de 17/12/2026, pedido do professor antes do avanço grande do app (pode mexer na arquitetura).
Regra que vale daqui em diante: `CLAUDE.md`, seção "Testes automatizados".
Medir de novo: `node ferramentas/cobertura/medir.mjs --e2e` (≈15 min) e ler `ferramentas/saida/cobertura/relatorio.md`.

## 1. Onde estamos hoje

**76% das linhas de código são executadas por algum teste** (14.806 linhas; unitários 43%, ponta a ponta 55%).
Todos os 436 testes unitários e os 29 de ponta a ponta passaram na medição.

| Parte | Cobertura | Arquivos sem nenhum teste |
| :--- | ---: | ---: |
| App: regras (`js/motor/`, 49 arquivos) | 96% | 0 |
| App: figuras (`js/figuras/`) | 93% | 0 |
| App: dados do aluno (`js/db/`) | 89% | 0 |
| App: utilidades (`js/util/`) | 89% | 0 |
| App: exportação (`js/export/`) | 79% | 0 |
| App: telas (`js/ui/`, 82 arquivos) | 75% | 0 |
| Painel: análises, conteúdo, liberação (`analytics`, `conteudo`, `planejar`, `reports`) | 98–100% | 0 |
| Painel: importação (`js/import/`) | 92% | 0 |
| Painel: telas (`js/ui/`) | 78% | 0 |
| Painel: banco (`js/db/`) | 75% | 0 |
| Painel: utilidades (`js/util/`: PIN, link de tarefa) | 41% | 0 |
| Ferramentas com teste (conteúdo, geradores, IA, cálculo, zip, Kahoot, professor) | 88–100% | 1 |
| Ferramentas de linha de comando (conferidores, geradores de ficha, `aprovar-lote`…) | 0–22% | 30 |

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

Ponta a ponta, por assunto: missão, desafio, exportação e revisão (`e2e-aluno`); formatos de questão, lição, mapa, restaurar (`e2e-telas`); modo avião (`e2e-offline`); simulados (`e2e-simulado`); tipos novos (`e2e-tipos`); visuais (`e2e-ceu`, `e2e-visuais`, `e2e-questao-visuais`, `e2e-telas-grandes`); Configurações e aparelho (`e2e-configuracoes`, `e2e-aparelho`); caderno, Anterior, refazer, nova tentativa (`e2e-caderno`, `e2e-anterior`, `e2e-refazer`, `e2e-tentativa`); estudo, extras, prova, motivação, cartas, jogos, voz (`e2e-estudo`, `e2e-extras`, `e2e-prova`, `e2e-motivacao`, `e2e-cartas`, `e2e-jogos`, `e2e-jogos-reta`, `e2e-voz`); versão nova e tester (`e2e-versao`, `e2e-ambiente`); painel (`e2e-painel`, `e2e-planejar`, `e2e-instalavel`).

## 3. Onde está fraco (menos de 50% executado)

**Dados do aluno e do professor** (o defeito mais caro: perder progresso ou trazer dado errado ao painel):
`app/js/export/snapshot.js` 52% (monta a exportação), `app/js/db/loja-repo.js` 49% (moedas), `app/js/db/zerar.js` 46%, `painel/js/db/backup.js` 28% (backup do professor), `painel/js/util/pin.js` 20%, `painel/js/util/tarefas-link.js` 6% e `app/js/motor/tarefas-link.js` 46% (tarefa por link), `app/js/util/ids.js` 44%.

**Regras com pouco teste:** `motor/resumo-vespera.js` 30%, `motor/cartas.js` 50%.

**Telas pouco visitadas pelos testes:** Loja 10%, Álbum 7%, "Salvar como imagem" da ficha 7%, ficha 18%, glossário 19%, jogos dos laboratórios 19%, zerar progresso 26%, véspera 31%, cartas 34%, extras 34%, aviso de versão 34%, flashcards 37%, resultado do simulado 41%; no painel, ficha do aluno (`modal-aluno.js`) 13%, aba Questões 58%, Configurações 66%.

## 4. Limites da medição (o que o número não diz)

- "Executada" não é "conferida": uma linha pode rodar num teste sem que ele confira o resultado. O número mostra onde **com certeza** falta teste; não prova que o resto está bem testado.
- O `sw.js` (modo offline e atualização) roda num processo à parte e não entra na conta; o comportamento dele é conferido por `e2e-offline`, `e2e-versao` e `e2e-instalavel`.
- Arquivos de dados (`js/data/*.json`) não contam; quem confere são os conferidores do `verificar.mjs`.

## 5. Por onde começar (ordem proposta)

Cada passo é uma tarefa pequena, com o "aprovado" do professor, e vai primeiro para o `teste`.

1. **T1 Portão automático no `verificar.mjs`.** Guardar a cobertura de hoje como base (`ferramentas/cobertura/base.json`). A cada verificação: arquivo de código novo que nenhum teste executa = **FALHA**; pasta que caiu mais de 3 pontos = AVISO; medição de ponta a ponta mais velha que o último código de tela mexido = AVISO ("rode `medir.mjs --e2e`"). É o que faz os próprios testes avisarem o que ficou de fora. (Sonnet)
2. **T2 Dados do aluno e do professor.** Testes unitários para a exportação (`snapshot.js`), moedas (`loja-repo.js`), zerar, backup do painel, PIN e link de tarefa; e um teste de **atualização do banco**: um celular com o banco de uma versão antiga abre a versão nova sem perder nada. É a rede mais importante antes de mexer na arquitetura. (Opus para o plano, Sonnet para escrever)
3. **T3 Regras com pouco teste:** véspera, cartas, `ids.js`. (Haiku ou Sonnet)
4. **T4 Telas fracas:** um teste de ponta a ponta por tela da lista acima, começando por Loja, zerar, resultado do simulado e ficha do aluno no painel. (Sonnet)
5. **T5 Ferramentas que gravam conteúdo:** `aprovar-lote`, `lote/gravar`, `receber-lote`, `migrar-2027` (gravam no banco de questões; um erro ali passa para o app). (Sonnet)
6. **T6 Um comando só antes do `main`:** `medir.mjs --e2e` já roda tudo; ajustar para parar na primeira falha e repetir 2 vezes o teste que falhar, para separar defeito de teste instável. (Haiku)

Os outros conferidores e geradores de ficha ficam por último: já rodam a cada `verificar.mjs` ou só geram material de leitura.
