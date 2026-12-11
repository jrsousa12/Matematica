# Etapa 12 — Painel: ferramentas do professor

Modelo geral: **Sonnet**; F12.1 e F12.5 pedem **Opus**.

### F12.1 Editor de questões no painel
- **O que é:** criar, editar, ocultar e duplicar questões; usar uma como modelo; gera arquivo para publicar.
- **Onde ver:** 8A `editor.html`, `editor.js`, `banco-proprio.js`; FIS `editor.html`, `editor.js`; 5A `app-aluna/js/motor/ajustes-professor.js`.
- **No 9º ano:** já existe o caminho `converter-professor.mjs` → rascunho → ficha → aprovar. O editor seria uma tela que gera o mesmo `.md` do professor (sem pular a aprovação e os conferidores).
- **Decidir:** se vale a tela ou se o arquivo `.md` basta.
- **Tamanho:** grande · **Opus**.

### F12.2 Lista de exercícios ou prova para imprimir
- **O que é:** escolher habilidades e quantidade; formato lista ou prova com cabeçalho; gabarito em página separada.
- **Onde ver:** FIS `app-folha.js`; CC `painel-professor/js/imprimir.js`; 5A painel (exercícios para imprimir).
- **No 9º ano:** na aba Simulados do painel (já monta a prova pelo código); falta a saída em PDF/impressão.
- **Tamanho:** médio.

### F12.3 Imprimir atividades e desenhos
- **O que é:** folhas prontas para imprimir.
- **Onde ver:** LB `js/impressao.js`.
- **No 9º ano:** vem junto com F12.2 e F10.1.
- **Tamanho:** pequeno.

### F12.4 Pistas de comportamento
- **O que é:** registrar troca de aba durante a questão e respostas rápidas demais; o painel mostra como pista (não como prova).
- **Onde ver:** OND `js/registro.js`, `js/relatorio.js`, `js/professor.js`.
- **No 9º ano:** hoje o painel só avisa adulteração do arquivo; o tempo por resposta já vai (`tempo_seg`). Mexe no schema (troca de aba).
- **Decidir:** se é justo registrar (LGPD, avisar as famílias).
- **Tamanho:** médio.

### F12.5 Relatório cifrado
- **O que é:** o arquivo do aluno é cifrado com a chave pública do professor; só ele abre.
- **Onde ver:** OND `js/crypto.js`, `js/chave-publica.js`, `professor.html`.
- **Decidir:** o 5A recusou; risco de o professor perder a chave e perder tudo.
- **Tamanho:** grande · **Opus**.

### F12.6 Modo projetor
- **O que é:** perguntas grandes para a turma responder junto; não grava nada.
- **Onde ver:** BIO `js/telas/projetor.js`.
- **No 9º ano:** no painel (computador da sala) ou no app em tela grande.
- **Tamanho:** médio.

### F12.7 Exportar para o Kahoot
- **O que é:** gerar a planilha de importação do Kahoot a partir das questões de uma habilidade.
- **Onde ver:** FIS (README, "Jogo em grupo: use o Kahoot").
- **No 9º ano:** motor em `ferramentas/` que gera o `.xlsx` no modelo do Kahoot (limite de caracteres do Kahoot).
- **Tamanho:** pequeno a médio.

### F12.8 Modo prévia do conteúdo
- **O que é:** abrir o app com `?previa=1` para ver lições e lotes ainda não aprovados.
- **Onde ver:** 5A (decisão de 02/12, `app-aluna/js/conteudo.js`).
- **No 9º ano:** hoje o rascunho não chega ao app; a prévia leria `conteudo-2027/rascunho/` só no computador do professor.
- **Tamanho:** médio.

### F12.9 Resumo para imprimir por aluno
- **O que é:** relatório de uma página por aluno para reunião de pais.
- **Onde ver:** CC `painel-professor/imprimir.html`; BIO `js/telas/relatorio.js`.
- **No 9º ano:** no modal do aluno, botão "Imprimir".
- **Tamanho:** pequeno.
