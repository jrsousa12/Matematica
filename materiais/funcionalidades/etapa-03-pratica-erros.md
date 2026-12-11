# Etapa 3 — Prática: erros e revisão

Modelo geral: **Sonnet**; F3.5 pede **Opus** (choca com a Loja).

### F3.1 Caderno de erros com tela própria
- **O que é:** lista das questões erradas, com a explicação; botão "Treinar meus erros"; cada uma sai depois de 2 acertos seguidos; exportar e importar o caderno.
- **Onde ver:** FIS `app-caderno.js`; 8A `progresso.js`; OND `js/registro.js` e `js/treino.js`; LB `js/caderno.js`; CC `js/treino.js`.
- **No 9º ano:** a revisão espaçada já guarda os erros (`js/motor/revisao.js`); falta a tela no Perfil ou na home e a sessão "Treinar meus erros". Exportar/importar já vai na exportação geral.
- **Mexe em:** `js/ui/` (novo `caderno.js`), `js/motor/sessao.js`, `missao.js`, rota no `router.js`.
- **Decidir:** se a regra "sai com 2 acertos" convive com a revisão espaçada atual ou a substitui.
- **Tamanho:** médio.

### F3.2 Botão "← Anterior" (rever questões já respondidas)
- **O que é:** durante a rodada, voltar para ler as questões já respondidas (só leitura).
- **Onde ver:** FIS `app-revisao.js`; 5A `app-aluna/js/rever-anterior.js`.
- **No 9º ano:** na missão e no treino; nunca no simulado e na diagnóstica.
- **Mexe em:** `js/ui/pratica.js`, `questao-ui.js`.
- **Tamanho:** pequeno.

### F3.3 "Refazer só os erros" no fim da rodada
- **O que é:** no resultado, botão que abre uma rodada curta só com as que errou.
- **Onde ver:** FIS `app-resultado.js`.
- **No 9º ano:** no `resultado.js` / `resultado-ceu.js`; não dá XP de novo (ou dá menos).
- **Decidir:** XP e moedas nessa rodada.
- **Tamanho:** pequeno.

### F3.4 Nova tentativa depois do erro
- **O que é:** errou, ganha uma dica e tenta de novo antes de ver a resposta; acerto na 2ª vale menos.
- **Onde ver:** LB `js/pergunta.js`; FIS `app-retorno.js`.
- **No 9º ano:** só na lição e no treino livre; a resposta registrada é a 1ª (não estraga o painel nem os distratores).
- **Decidir:** onde vale; de onde vem a dica (campo novo nas questões ou o motivo da alternativa errada).
- **Tamanho:** médio.

### F3.5 "Ver dica" que vale meio ponto
- **O que é:** botão de dica em qualquer questão; usar a dica reduz o ponto.
- **Onde ver:** FIS (botão "Ver dica (vale meio ponto)", `script.js`); 8A jogo Quem é este? (lupa).
- **No 9º ano:** **conflita** com a dica comprada na Loja (decisão do professor, V6). Opções: manter só a Loja ou dar 1 dica grátis por dia.
- **Decidir:** obrigatório antes de fazer.
- **Tamanho:** pequeno.

### F3.6 Rodadas por habilidade com "100% do banco"
- **O que é:** barra que mostra quantas questões da habilidade o aluno já acertou de primeira, até 100%.
- **Onde ver:** LB `js/metajogo.js` e `js/telas/atividades.js`.
- **No 9º ano:** na página da habilidade, ao lado do domínio em anel.
- **Decidir:** se não confunde com o domínio.
- **Tamanho:** pequeno.
