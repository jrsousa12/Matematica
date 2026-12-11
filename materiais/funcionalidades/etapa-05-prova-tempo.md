# Etapa 5 — Prova e tempo

Modelo geral: **Sonnet**; F5.6 (chefão) pede **Opus** para o plano.

### F5.1 Contagem regressiva para a prova
- **O que é:** na tela inicial, "Faltam 3 dias para a prova" com atalho para estudar.
- **Onde ver:** 5A `app-aluna/js/telas/inicio.js` e `util/ordem-provas.js`.
- **No 9º ano:** datas das provas bimestrais e do SAEB em `js/data/calendario.json` (o professor já monta a liberação no painel).
- **Mexe em:** `home.js`, calendário, aba Liberação do painel (campo de data da prova).
- **Decidir:** datas (professor).
- **Tamanho:** pequeno a médio.

### F5.2 Plano da véspera
- **O que é:** na véspera e no dia da prova, uma sequência guiada: ficha-resumo → revisão-relâmpago → mini-simulado.
- **Onde ver:** 5A `app-aluna/js/telas/vespera.js` e `motor/vespera.js`.
- **No 9º ano:** usa as habilidades do bimestre e o mini-simulado que já existe.
- **Tamanho:** médio.

### F5.3 Meta diária de questões
- **O que é:** o aluno escolhe uma meta (ex.: 10 por dia) e vê a barra encher.
- **Onde ver:** FIS `app-meta.js`.
- **No 9º ano:** **cuidado:** a missão do dia já é a meta (8 questões). Pode ser só "meta extra" no treino livre.
- **Decidir:** se vale ter as duas.
- **Tamanho:** pequeno.

### F5.4 Desafio cronometrado com recorde
- **O que é:** 20 s por questão (FIS/OND) ou 60 s para acertar o máximo (Relâmpago), com recorde guardado.
- **Onde ver:** OND `js/treino.js`; FIS `app-relogio.js`; 5A `app-aluna/js/motor/desafio.js`; BIO `js/telas/relampago.js`.
- **No 9º ano:** modo novo no treino, só com questões sem cálculo longo (marcar no conteúdo). O desafio diário continua sem tempo.
- **Decidir:** quais questões entram (precisa campo "rápida").
- **Tamanho:** médio.

### F5.5 Modo estudo × cronometrado e pausar o relógio
- **O que é:** escolher no início se a rodada tem tempo; botão pausar.
- **Onde ver:** FIS (botões "Modo estudo" / "Modo cronometrado", "⏸ Pausar"; `app-relogio.js`).
- **No 9º ano:** vem junto com F5.4.
- **Tamanho:** pequeno.

### F5.6 Chefão do bimestre
- **O que é:** 15 questões contra um "chefão"; cada acerto é um golpe; vence com 12; troféu do bimestre no Perfil.
- **Onde ver:** 5A `app-aluna/js/motor/chefao.js`, `telas/chefao.js`, `telas/chefao-fim.js`, `trofeus-chefao.js`; CC `js/chefao.js`.
- **No 9º ano:** chefão desenhado em SVG por constelação; no fim do bimestre; sem correção até o fim (como o simulado).
- **Decidir:** se não repete o simulado; visual do chefão.
- **Tamanho:** grande · **Opus** no plano.
