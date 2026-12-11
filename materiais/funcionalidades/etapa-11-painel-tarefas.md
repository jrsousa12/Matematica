# Etapa 11 — Painel: acompanhar e mandar tarefas

Mexe no app e no painel. **Opus** no plano (formato do link e segurança); **Sonnet** no código.

### F11.1 PIN do painel
- **O que é:** o professor cria o PIN no 1º acesso; o painel guarda só o hash, no aparelho; nunca no Git.
- **Onde ver:** 5A `painel-professor/js/pin.js`; OND `js/professor.js`.
- **Tamanho:** pequeno.

### F11.2 Relatório do aluno por link
- **O que é:** o aluno toca em "Enviar ao professor", abre o WhatsApp com um link `painel/#r=...`; o painel lê o link e guarda.
- **Onde ver:** CC `app-conta-comigo/js/store.js` e `painel-professor/js/relatorios.js`; 5A `app-aluna/js/enviar-relatorio.js`, `motor/relatorio.js`.
- **No 9º ano:** hoje vai por arquivo (schema 2.0); o link teria um resumo comprimido; o arquivo continua para o histórico completo.
- **Decidir:** se o link substitui ou complementa o arquivo.
- **Tamanho:** médio.

### F11.3 Tarefas por link (professor → aluno)
- **O que é:** o professor monta uma tarefa (recado, habilidades, meta) e manda o link `app/#t=...`; o app mostra; o painel vê ✅/⏳ no próximo relatório.
- **Onde ver:** CC `js/tarefas.js`, `painel-professor/js/tarefas.js`, `tarefas-lista.js`; 5A `motor/tarefas.js`, `telas/tarefas.js`.
- **No 9º ano:** combina com a liberação e com o simulado por código (já são "códigos" do professor).
- **Tamanho:** médio a grande.

### F11.4 "Mandar tarefa sobre isso"
- **O que é:** nos assuntos com mais erros, um botão já monta a tarefa.
- **Onde ver:** CC `painel-professor/js/assuntos.js`.
- **No 9º ano:** na aba Habilidades e nos distratores. Depende de F11.3.
- **Tamanho:** pequeno.

### F11.5 Gráfico "Acerto por semana"
- **O que é:** evolução semanal do aluno e da turma.
- **Onde ver:** CC `painel-professor/js/semanas.js`.
- **No 9º ano:** no modal do aluno e na aba Painel (CSS, sem biblioteca).
- **Tamanho:** pequeno a médio.

### F11.6 Resumo da semana e "Foco da missão"
- **O que é:** cartão com os últimos 7 dias (dias de uso, questões, % certas); o professor escolhe uma habilidade de foco e a missão do dia prioriza ela.
- **Onde ver:** LB `js/resumosemana.js`, `js/telas/responsavel.js`, `js/missao.js`.
- **No 9º ano:** foco chega por link (F11.3) ou pelo código de liberação.
- **Tamanho:** médio.
