# Etapa 6 — Tipos de questão novos

Mexe no formato 2027, nos conferidores, no publicador, na exportação (schema) e no painel. **Opus** no plano; um tipo por vez.
Hoje existem: múltipla escolha, verdadeiro ou falso e numérica.

### F6.1 Ligar pares
- **O que é:** duas colunas para ligar (ex.: equação ↔ raiz).
- **Onde ver:** 5A `app-aluna/js/questoes/ligar.js`; OND tipo `associacao`; BIO `js/quiz-pares.js`.
- **Tamanho:** médio.

### F6.2 Ordenar
- **O que é:** pôr itens em ordem (números reais, etapas de uma resolução).
- **Onde ver:** 5A `app-aluna/js/questoes/ordenar.js`; OND tipo `ordenacao`; BIO `js/sequencia.js`.
- **Tamanho:** médio.

### F6.3 Lacuna
- **O que é:** completar o espaço numa frase ou conta com uma das opções.
- **Onde ver:** 5A `app-aluna/js/questoes/montar.js` e `escolha.js`.
- **Tamanho:** médio.

### F6.4 Predição
- **O que é:** "o que vai acontecer se…" antes de ver o resultado (ex.: dobrar o lado, o que acontece com a área?).
- **Onde ver:** OND tipo `predicao` (`js/quiz.js`).
- **Tamanho:** médio.

### F6.5 Análise do erro
- **O que é:** mostra a resolução de um colega com um erro; o aluno aponta a linha errada.
- **Onde ver:** OND tipo `analise_erro` (`js/quiz.js`).
- **No 9º ano:** combina muito com os distratores (cada erro comum vira uma questão).
- **Tamanho:** médio.

### F6.6 Cálculo guiado em passos
- **O que é:** a questão é resolvida em 2 a 4 passos, cada um com sua resposta.
- **Onde ver:** OND tipo `calculo_guiado`; CC (passo a passo guiado, `js/quiz.js`).
- **Tamanho:** médio a grande.

### F6.7 Números sorteados na hora
- **O que é:** a mesma questão com números diferentes a cada vez.
- **Onde ver:** CC `js/content/` (exercícios gerados); FIS `app-numeros.js`.
- **No 9º ano:** hoje as variações são feitas antes, no `gerar-variacoes.mjs`, e aprovadas pelo professor. Sortear no app tira essa aprovação item a item.
- **Decidir:** obrigatório; recomendação: manter o gerador de antes.
- **Tamanho:** grande.
