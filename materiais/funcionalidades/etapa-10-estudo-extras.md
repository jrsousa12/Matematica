# Etapa 10 — Estudo: materiais extras

Modelo geral: **Sonnet**; animações (F10.2) pedem **Opus** no plano.

### F10.1 Ficha da aula para imprimir (A4, com gabarito)
- **O que é:** resumo, conceitos e exercícios de uma habilidade em página A4.
- **Onde ver:** OND `js/ficha.js`; 5A `app-aluna/js/telas/imprimir.js`; FIS `app-folha.js`.
- **No 9º ano:** a ficha-resumo já existe; falta a versão de impressão (CSS `@media print`) com 4 questões e gabarito.
- **Tamanho:** pequeno a médio.

### F10.2 Animações de resolução passo a passo
- **O que é:** a explicação vira uma animação com legendas, pausar e ver de novo.
- **Onde ver:** FIS `figuras-anim*.js`, `app-animacao.js`; 8A `extras.js` (ciclos animados).
- **No 9º ano:** sobre o motor de figuras (já tem `--animado` em `figura.mjs ver`).
- **Tamanho:** grande · **Opus**.

### F10.3 Atividades em casa
- **O que é:** tarefa fora da tela (medir, desenhar), com material e passos; "Fiz!" guarda a data.
- **Onde ver:** 5A `app-aluna/js/telas/casa.js`, `motor/casa.js`; 8A (atividades práticas, `dados.js` `PR`).
- **Decidir:** atividades (conteúdo do professor).
- **Tamanho:** médio.

### F10.4 Atividades abertas corrigidas pelo professor
- **O que é:** o aluno escreve a resolução; vai na exportação; o professor corrige no painel.
- **Onde ver:** OND `js/abertas.js` e `js/professor.js`.
- **No 9º ano:** mexe no schema da exportação e no painel (nova aba ou no detalhe do aluno).
- **Tamanho:** grande · **Opus**.

### F10.5 Diário do aluno
- **O que é:** anotações livres do aluno ("o que aprendi hoje").
- **Onde ver:** OND `js/diario.js`.
- **Decidir:** provavelmente fora (o 5A recusou).
- **Tamanho:** pequeno.

### F10.6 Comparar lado a lado
- **O que é:** duas coisas parecidas lado a lado (ex.: função afim × quadrática).
- **Onde ver:** BIO `js/telas/compara.js`.
- **Tamanho:** médio.

### F10.7 Tabela interativa com cores
- **O que é:** escolher e ver a tabela com a parte que muda colorida.
- **Onde ver:** 5A `app-aluna/js/telas/conjugador.js`.
- **No 9º ano:** tabela de potências de 10, quadrados perfeitos, raízes.
- **Tamanho:** pequeno.

### F10.8 Passo a passo guiado de contas
- **O que é:** conta armada, frações e porcentagem resolvidas em etapas desenhadas.
- **Onde ver:** 5A `telas/passo-desenhos.js`, `passo-desenhos-contas.js`, `motor/passos-*.js`.
- **No 9º ano:** só como reforço de pré-requisitos (habilidades em reforço no painel).
- **Tamanho:** médio.

### F10.9 Botão "Fonte" em cada questão
- **O que é:** mostra de onde veio a questão (ex.: SAEB 2019, adaptada).
- **Onde ver:** FIS (botão "📚 Fonte", `fontes.js`).
- **No 9º ano:** campo `fonte` já existe em parte das questões do zip SAEB; mostrar na correção.
- **Tamanho:** pequeno.
