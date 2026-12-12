# Etapa 4 — Estudo: apoio à lição

Modelo geral: **Sonnet**. Conteúdo novo (glossário, curiosidades) é do professor: propor e esperar aprovação.

### F4.1 "Reveja": ao errar, abrir a parte da lição ✅ 12/12/2026
- **O que é:** na correção, um botão abre ali mesmo a tela da lição que explica aquela questão.
- **Onde ver:** 5A `app-aluna/js/reveja-botao.js` e `motor/reveja.js`; BIO `js/reveja.js`.
- **No 9º ano:** ligar questão → tela da lição pela habilidade e pelas tags; janela por cima da questão.
- **Mexe em:** `js/ui/pratica.js`, `licao-telas.js`, `js/motor/licao.js`; talvez campo novo nas questões (conferidor 2027).
- **Decidir:** ligação automática (pela habilidade) ou campo escolhido pelo professor.
- **Tamanho:** médio.

### F4.2 Glossário ✅ 12/12/2026
- **O que é:** termos do ano com explicação curta e exemplo; busca.
- **Onde ver:** BIO `js/telas/glossario.js` (dados em `js/dados/glossario.js`); 5A palavras-chave da lição.
- **No 9º ano:** termos como radical, coeficiente, hipotenusa; tocar num termo sublinhado na lição abre a explicação.
- **Mexe em:** conteúdo novo em `conteudo-2027/` + publicador + tela nova.
- **Decidir:** lista de termos (o Claude propõe, o professor aprova).
- **Tamanho:** médio.

### F4.3 Flashcards "Sabia / Ainda não" (IDEIA FUTURA, 12/12/2026: fora da fila, só quando o professor pedir)
- **O que é:** cartão frente e verso; o aluno diz se sabia; os "ainda não" voltam antes (revisão espaçada).
- **Onde ver:** 5A `app-aluna/js/telas/cartoes.js` e `motor/cartoes.js`; FIS `app-cartoes.js`; OND (flashcards, `js/praticar.js`).
- **No 9º ano:** cartões de fórmulas e definições por habilidade, tirados da ficha-resumo.
- **Mexe em:** tela nova, `js/motor/` (regra), store nova no Dexie (vai na exportação: schema).
- **Decidir:** se entra na exportação para o painel.
- **Tamanho:** médio.

### F4.4 "Minhas colinhas" ✅ 12/12/2026
- **O que é:** todas as fichas-resumo num lugar só, por bimestre.
- **Onde ver:** CC `app-conta-comigo/js/telas/colinhas.js`.
- **No 9º ano:** lista das fichas das habilidades já abertas (reaproveita `js/ui/ficha.js`).
- **Tamanho:** pequeno.

### F4.5 Curiosidade do dia ✅ 12/12/2026
- **O que é:** um fato curto de Matemática na tela inicial, trocado a cada dia.
- **Onde ver:** 5A `app-aluna/js/motor/curiosidade.js`; 8A `extras.js`.
- **No 9º ano:** da habilidade atual ou do bimestre.
- **Decidir:** textos (conteúdo do professor).
- **Tamanho:** pequeno.

### F4.6 "Quero ler mais" ✅ 12/12/2026
- **O que é:** além da lição curta, um texto completo do assunto, para quem quer aprofundar.
- **Onde ver:** BIO `js/telas/estudar.js`.
- **No 9º ano:** campo opcional na lição (formato V6.5).
- **Decidir:** se vale escrever textos longos.
- **Tamanho:** médio (mais conteúdo do que código).
