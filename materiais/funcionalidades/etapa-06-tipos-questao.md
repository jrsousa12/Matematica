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

## Situação (13/12/2026)

**Já existe (veio do zip do professor, app 1.23.0):** o app sabe corrigir (`js/motor/avaliar.js`) e desenhar (`js/ui/questao-tipos.js`) os 6 tipos F6.1 a F6.6. `js/motor/sorteio-treino.js` (F6.7) só sorteia multiplicações e não está ligado a nenhuma tela. **Nenhuma questão do banco usa os tipos novos.** Por isso, nada mudou para o aluno até agora.

**O que falta:**
1. **Correções no esqueleto.** Ordenar e ligar pares não embaralham: os itens aparecem na ordem gravada (se estiver na ordem certa, a resposta já vem pronta). Em ligar pares, toda caixa começa marcando a 1ª opção. O cálculo guiado compara o texto exato ("2,5" é diferente de "2.5"): deve usar a conferência numérica de cada passo. Em lacuna e predição, as opções têm números 1 a 4 em vez de A a D e não mostram o motivo de cada errada. Botões "Sobe/Desce" e a caixa de escolha ficam fora do visual Constelação (sem ícones SVG). Também não há testes do `avaliar.js` para os tipos novos.
2. **Formato 2027 e conferidores.** Hoje `ferramentas/conteudo/regras-questao.mjs` só aceita 3 tipos. Faltam os campos de cada tipo, a conferência da estrutura, a do cálculo e a da teoria, além da ficha de revisão.
3. **Exportação e painel.** O `schema-2.0.md` só aceita 3 tipos. Uma resposta de tipo novo faria o painel **recusar a exportação**. Precisa de `schema 2.1` com compatibilidade, importação no painel e `analisar-questoes.mjs`.
4. **Telas que mostram questão:** caderno de erros, Anterior, refazer, ficha para imprimir, prova impressa do painel, leitura em voz e Kahoot (pular os tipos novos).
5. **Produção:** pedido do Gemini, modelo do professor e questões de exemplo (o professor revisa antes de publicar).

**Plano proposto (uma parte por conversa):**
- **6a. Corrigir o esqueleto e testar** (Sonnet): embaralhar, conferência numérica por passo, letras A a D com o motivo de cada errada, ícones SVG e testes unitários. Não aparece para o aluno.
- **6b. Formato, conferidores e schema 2.1** (Opus): campos de cada tipo, conferidores, `schema 2.1`, painel e testes.
- **6c. Lacuna e predição** (Sonnet): funcionam como múltipla escolha, então reaproveitam letra e distratores. Ligar nas telas do item 4 e propor 2 questões de exemplo.
- **6d. Análise do erro** (Sonnet; Opus nos exemplos): cada distrator do banco vira uma resolução com erro.
- **6e. Ordenar · 6f. Ligar pares · 6g. Cálculo guiado** (Sonnet), um por vez.

**Decisões do professor:**
- **Ordem dos tipos.** Recomendação: a ordem acima (do mais barato e mais ligado aos distratores para o mais caro).
- **F6.7 (números sorteados).** Recomendação: manter o gerador de antes (`gerar-variacoes.mjs`, com aprovação do professor) e apagar o `sorteio-treino.js`, que não é usado.
- **Exportação.** Recomendação: lacuna, predição e análise do erro gravam a letra A a D. Ordenar, ligar e cálculo guiado gravam um texto curto (ex.: "B,A,C").
