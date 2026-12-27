# Etapa 8 — Jogos rápidos (usam o banco ou listas curtas)

**Continuação (27/12/2026):** reforma e conteúdo novo em `materiais/plano-laboratorios-e-jogos.md` (a validar).

O 9º ano ainda não tem jogos. Antes do primeiro: **plano da aba ou cartão "Jogos"** (onde fica na barra de baixo, moedas e XP dos jogos, molde de rodada comum, como no 5A `app-aluna/js/rodada-jogo.js` e no LB `js/rodada.js`). **Opus** no plano; depois **Sonnet** por jogo.

**Plano validado pelo professor (16/12/2026):** tela "Jogos e laboratórios" (`#/jogos`) por cartão na Início e no Perfil, barra com 4 botões; 5 moedas por partida terminada, até 3 pagas por dia, sem XP, recorde por jogo; jogos fora do domínio, da revisão e do caderno de erros; só habilidades liberadas. **F8.2 e F8.4 ❌** (já existem no app). Ordem: F8.0, F8.3, F8.1, F8.5, F8.7, F8.6, F8.8. Detalhes em `REFERENCIA.md` ("Etapa 8, jogos rápidos").

### F8.0 Molde de jogo e lugar dos jogos no app — ✅ 16/12/2026 (app 1.30.0)
- **Feito:** `js/motor/jogo-rodada.js` (regras puras), `js/db/jogos-repo.js` (grava moedas e recorde juntos), `js/ui/jogo-rodada.js` (moldura) e `js/ui/jogos.js` (tela `#/jogos`, com os 6 jogos "Em breve" e os 12 laboratórios). **Como ligar um jogo novo:** criar `js/ui/jogo-<id>.js` com `abrir(container, jogo)` que chama `jogarRodada(container, { jogo: id, titulo, sortear, desenharItem })`, e pôr `carregar: () => import('./jogo-<id>.js')` no item do `JOGOS` em `js/ui/jogos.js` (o cartão deixa de ser "Em breve"). Teste: `tests/e2e-jogos.mjs`.
- **O que é:** molde comum (abrir rodada, acertou/errou, próximo, fim) e a tela que lista os jogos.
- **Onde ver:** 5A `app-aluna/js/rodada-jogo.js`, `telas/jogos-geral.js`; LB `js/rodada.js` e `build/nova-brincadeira.js`.
- **Decidir:** lugar na barra (hoje 4 botões) e se jogo dá moedas.
- **Tamanho:** médio · **Opus**.

### F8.1 Jogo da Memória — ✅ 16/12/2026 (app 1.33.0, conteúdo aguardando revisão do professor)
- **Feito:** `js/motor/jogo-memoria.js`, `js/ui/jogo-memoria.js`, `js/data/jogos-memoria.json` (4 conjuntos); partida de 3 tabuleiros de 4 pares, acerto com até 4 erros. Ficha: `materiais/lotes/jogo-memoria.md`. Testes: `tests/motor-jogo-memoria.test.mjs`, `tests/e2e-jogos.mjs`.
- **No 9º ano:** pares expressão ↔ valor, equação ↔ raiz, figura ↔ fórmula da área.
- **Onde ver:** 5A `telas/memoria.js`, `motor/memoria.js`; CC `games/memoria.js`, `games/memoria-pares.js`; LB `js/telas/memoria.js`.

### F8.2 Relâmpago 60 s — ❌ 16/12/2026 (já existe o treino relâmpago, F5.4)
- **No 9º ano:** potências, raízes, notação científica, porcentagem, com números sorteados (contas simples).
- **Onde ver:** CC `games/relampago.js`; 5A `telas/jogo.js`, `motor/contas-sorteadas.js`; BIO `js/telas/relampago.js`.

### F8.3 Decida rápido — ✅ 16/12/2026 (app 1.32.0, conteúdo aguardando revisão do professor)
- **Feito:** `js/motor/jogo-decida.js` (puro), `js/ui/jogo-decida.js`, dados em `js/data/jogos-decida.json` (3 modos: racional ou irracional 9N1.3 com 16 itens, é função 9A1.8 com 14, semelhantes 9G1.7 com 14). Partida de 10 itens misturando os modos das habilidades já liberadas; sem habilidade liberada o jogo avisa. Ficha para revisar: `materiais/lotes/jogo-decida.md`. Testes: `tests/motor-jogo-decida.test.mjs` e `tests/e2e-jogos.mjs`.
- **No 9º ano:** "Racional ou irracional?", "É função?", "Semelhantes ou não?".
- **Onde ver:** CC `games/ordem.js` (Importa a ordem?); 5A `motor/jogos.js`, `fichas-jogos.js`.

### F8.4 Ligar pares — ❌ 16/12/2026 (já existe o tipo de questão `ligar_pares`, Etapa 6)
- **No 9º ano:** gráfico ↔ lei da função, número ↔ ponto da reta.
- **Onde ver:** 5A `telas/ligar.js`, `motor/ligar-pares.js`; BIO `js/quiz-pares.js`.

### F8.5 Mito ou verdade — ✅ 16/12/2026 (app 1.34.0, conteúdo aguardando revisão do professor)
- **Feito:** mesmo desenho do Decida rápido (`js/ui/jogo-decida.js` lê `jogo.arquivo`), dados em `js/data/jogos-mitos.json` (4 modos: produtos notáveis 9A1.4, equações de 1º grau 9A1.1, potências e raízes 9N1.6, operações com reais 9N1.5; 50 afirmações). Ficha: `materiais/lotes/jogo-mitos.md`.
- **No 9º ano:** erros comuns de álgebra ("(a+b)² = a²+b²?"), com explicação; usa os motivos dos distratores.
- **Onde ver:** BIO (Mitos ou Verdades); 5A `#jogo/mitos-<matéria>` em `motor/jogos.js`.

### F8.6 Qual é? (pistas) — ✅ 16/12/2026 (app 1.36.0, conteúdo aguardando revisão do professor)
- **Feito:** `js/motor/jogo-pistas.js`, `js/ui/jogo-pistas.js`, `js/data/jogos-pistas.json` (14 itens em 6 habilidades: números 9N1.3, triângulos e quadriláteros 9G1.6, polígonos 9G1.4, funções 9A1.8, produtos notáveis 9A1.4, equação 9A1.1). Partida de 8 itens; começa com 1 pista, "Mais uma pista" ou opção errada mostram a seguinte (opção errada fica descartada); acerta quem achar antes de acabarem as 3 pistas. Ficha: `materiais/lotes/jogo-pistas.md`.
- **No 9º ano:** até 3 pistas para adivinhar a figura, o número ou a função.
- **Onde ver:** 5A `telas/pistas.js`, `motor/pistas.js`; BIO `js/qual-bioma.js`.

### F8.7 Classifique — ✅ 16/12/2026 (app 1.35.0, conteúdo aguardando revisão do professor)
- **Feito:** `js/motor/jogo-classifique.js`, `js/ui/jogo-classifique.js`, `js/data/jogos-classifique.json` (5 conjuntos: tipos de número 9N1.3, triângulos pelos lados e pelos ângulos 9G1.6, função crescente ou decrescente 9A1.8, polígono regular 9G1.4). Tabuleiro de 6 itens, acerto com até 2 erros, partida de 3. **Em vez de arrastar, toca-se no item e depois na caixa** (funciona no celular e no teclado). Ficha: `materiais/lotes/jogo-classifique.md`.
- **No 9º ano:** números em N, Z, Q, irracionais; triângulos; funções crescentes/decrescentes.
- **Onde ver:** 5A `telas/classifique.js`, `motor/classifique.js`, `arrastar.js`; 8A `jogos.js`.

### F8.8 Ordenar na reta — ✅ 16/12/2026 (app 1.37.0, conteúdo aguardando revisão do professor)
- **Feito:** `js/motor/jogo-reta.js`, `js/ui/jogo-reta.js`, `js/data/jogos-reta.json` (11 itens de 5 números: reais 9N1.4, potências e raízes 9N1.6, decimais e porcentagens 9N1.9). Toque nos números na ordem pedida; item vale acerto com até 2 erros; partida de 5 itens. Ficha: `materiais/lotes/jogo-reta.md`. Testes: `tests/motor-jogo-reta.test.mjs` e `tests/e2e-jogos-reta.mjs`. **Etapa 8 concluída.**
- **No 9º ano:** pôr números reais em ordem (frações, raízes, decimais).
- **Onde ver:** 5A `motor/trem-fracoes.js`, `telas/ordem.js`; LB `js/telas/trem.js`.

Tamanho: pequeno a médio por jogo (as listas de pares e pistas são conteúdo do professor).
