# Etapa 5 — Prova e tempo

Modelo geral: **Sonnet**; F5.6 (chefão) pede **Opus** para o plano.

### F5.1 Contagem regressiva para a prova

**Situação:** ✅ 12/12/2026 (app 1.18.0, painel 1.5.0). Campo `provas` no `calendario.json`, montado na aba Liberação do painel (4 provas bimestrais e SAEB). Cartão na tela inicial até 21 dias antes; sem data, não aparece.
- **O que é:** na tela inicial, "Faltam 3 dias para a prova" com atalho para estudar.
- **Onde ver:** 5A `app-aluna/js/telas/inicio.js` e `util/ordem-provas.js`.
- **No 9º ano:** datas das provas bimestrais e do SAEB em `js/data/calendario.json` (o professor já monta a liberação no painel).
- **Mexe em:** `home.js`, calendário, aba Liberação do painel (campo de data da prova).
- **Decidir:** datas (professor).
- **Tamanho:** pequeno a médio.

### F5.2 Plano da véspera

**Situação:** ✅ 12/12/2026 (app 1.18.0). Tela `#/vespera` (véspera e dia da prova): fichas das 3 habilidades que mais pedem revisão, treino dos erros do caderno e mini-simulado.
- **O que é:** na véspera e no dia da prova, uma sequência guiada: ficha-resumo → revisão-relâmpago → mini-simulado.
- **Onde ver:** 5A `app-aluna/js/telas/vespera.js` e `motor/vespera.js`.
- **No 9º ano:** usa as habilidades do bimestre e o mini-simulado que já existe.
- **Tamanho:** médio.

### F5.3 Meta diária de questões

**Situação:** ✅ 12/12/2026 (app 1.18.0). **Decisão tomada pelo Claude (professor pode mudar):** as duas metas convivem; a da missão (8) continua e a nova é uma **meta extra de treino** (5, 10 ou 15 por dia), na página da habilidade.
- **O que é:** o aluno escolhe uma meta (ex.: 10 por dia) e vê a barra encher.
- **Onde ver:** FIS `app-meta.js`.
- **No 9º ano:** **cuidado:** a missão do dia já é a meta (8 questões). Pode ser só "meta extra" no treino livre.
- **Decidir:** se vale ter as duas.
- **Tamanho:** pequeno.

### F5.4 Desafio cronometrado com recorde

**Situação:** ✅ 12/12/2026 (app 1.18.0). **Decisão tomada pelo Claude:** não criou campo novo no conteúdo; a questão "rápida" é calculada (escolha ou V/F, enunciado até 140 caracteres, sem figura e não difícil); o campo opcional `rapida` na questão, quando existir, manda mais. Só o modo 60 s (sem o de 20 s por questão).
- **O que é:** 20 s por questão (FIS/OND) ou 60 s para acertar o máximo (Relâmpago), com recorde guardado.
- **Onde ver:** OND `js/treino.js`; FIS `app-relogio.js`; 5A `app-aluna/js/motor/desafio.js`; BIO `js/telas/relampago.js`.
- **No 9º ano:** modo novo no treino, só com questões sem cálculo longo (marcar no conteúdo). O desafio diário continua sem tempo.
- **Decidir:** quais questões entram (precisa campo "rápida").
- **Tamanho:** médio.

### F5.5 Modo estudo × cronometrado e pausar o relógio

**Situação:** ✅ 12/12/2026 (app 1.18.0). Na página da habilidade: "Treinar" (sem tempo) ou "Relâmpago" (60 s); botão Pausar esconde a questão; sair do app também pausa.
- **O que é:** escolher no início se a rodada tem tempo; botão pausar.
- **Onde ver:** FIS (botões "Modo estudo" / "Modo cronometrado", "⏸ Pausar"; `app-relogio.js`).
- **No 9º ano:** vem junto com F5.4.
- **Tamanho:** pequeno.

### F5.6 Chefão do bimestre

**Situação:** ✅ 13/12/2026 (app 1.21.0). `js/motor/chefao.js`, `js/ui/chefao-svg.js`; 15 questões do bimestre, vence com 12 (80%), sem correção até o fim, libera troféu em `trofeus_bimestre` (F7.8).
- **O que é:** 15 questões contra um "chefão"; cada acerto é um golpe; vence com 12; troféu do bimestre no Perfil.
- **Onde ver:** 5A `app-aluna/js/motor/chefao.js`, `telas/chefao.js`, `telas/chefao-fim.js`, `trofeus-chefao.js`; CC `js/chefao.js`.
- **No 9º ano:** chefão desenhado em SVG por constelação; no fim do bimestre; sem correção até o fim (como o simulado).
- **Decidir:** se não repete o simulado; visual do chefão.
- **Tamanho:** grande · **Opus** no plano.
