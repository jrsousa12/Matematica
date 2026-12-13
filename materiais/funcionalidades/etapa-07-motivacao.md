# Etapa 7 — Motivação

Modelo geral: **Sonnet**. Tudo no visual V6 (SVG, tokens, sem emojis).

### F7.1 Festa ao acertar

**Situação:** ✅ 13/12/2026 (app 1.19.0). Confete curto só nos cartões grandes do resultado (nível novo, habilidade dominada, recorde do relâmpago; `data-festa`); sem "+XP" flutuando. Parado com Animações desligadas ou "reduzir movimento".
- **O que é:** confete curto e "+XP" flutuando no acerto; respeita "reduzir movimento".
- **Onde ver:** OND `js/fx.js`; FIS `fx.js`; LB `js/festa.js`; 8A `jogos.js` (confete).
- **No 9º ano:** só nos momentos grandes (habilidade dominada, nível novo) para não cansar; liga ao item "animações" das Configurações.
- **Tamanho:** pequeno.

### F7.2 Sequência de acertos seguidos

**Situação:** ✅ 13/12/2026 (app 1.19.0). "N seguidos!" no topo da questão a partir de 3 acertos seguidos; nunca em prova nem no relâmpago.
- **O que é:** contador "5 seguidos!" durante a rodada.
- **Onde ver:** 8A `progresso.js`.
- **Tamanho:** pequeno.

### F7.3 Compartilhar resultado

**Situação:** ✅ 13/12/2026 (app 1.19.0). Botão no resultado de missão, treino e desafio: menu de compartilhar do celular ou copia o texto. Só números, sem nome. **Texto proposto pelo Claude**, o professor pode ajustar em `js/motor/compartilhar.js`. Imagem do resultado: não feita.
- **O que é:** botão que manda um texto curto do resultado pelo WhatsApp (ou copia).
- **Onde ver:** FIS `app-compartilhar.js`; 8A `progresso.js`.
- **No 9º ano:** a ficha já sabe "salvar como imagem"; dá para compartilhar a imagem do resultado.
- **Tamanho:** pequeno.

### F7.4 Ranking no aparelho

**Situação:** 💡 Guardado como ideia futura (13/12/2026).
- **O que é:** melhores pontuações neste aparelho.
- **Onde ver:** 8A `progresso.js`; FIS `app-resultado.js`.
- **No 9º ano:** num celular só, faz pouco sentido; um ranking da turma no painel exige cuidado (comparação entre alunos).
- **Decidir:** se entra e onde.
- **Tamanho:** pequeno.

### F7.5 Álbum de figurinhas

**Situação:** ✅ 13/12/2026 (app 1.21.0). Tela `#/album` com emblemas geométricos SVG por habilidade dominada (`js/motor/album.js`, `js/ui/album.js`, `js/ui/album-svg.js`, `css/album.css`).
- **O que é:** uma figurinha por habilidade, colada ao dominar.
- **Onde ver:** 5A `app-aluna/js/telas/album.js` e `motor/figurinhas.js`; LB `js/album.js`.
- **No 9º ano:** **parecido** com as estrelas do céu; só vale se tiver desenho próprio (ex.: matemáticos, objetos).
- **Decidir:** se não repete o céu.
- **Tamanho:** médio.

### F7.6 Cartas colecionáveis

**Situação:** ✅ 13/12/2026 (app 1.27.0). Plano aprovado pelo professor: 15 cartas (12 revistas + Malba Tahan, Elza Gomide e Artur Avila), metas de 10 a 1.000 acertos, emblema SVG por pessoa sem rosto (campo opcional `imagem` deixa trocar depois), aviso "Carta nova!" com confete no resultado. Textos em `js/data/cartas.json`, ficha `materiais/lotes/cartas.md` aguardando revisão. "Recordes no aparelho" (parte da F7.4) mantido como está.
- **O que é:** cartas ganhas ao acertar (no BIO, espécies; no 5A, animais).
- **Onde ver:** BIO (Cartas de espécies); 5A `telas/album.js`.
- **No 9º ano:** cartas de matemáticos e matemáticas, com curiosidade.
- **Decidir:** textos e desenhos.
- **Tamanho:** médio.

### F7.7 Desenho para colorir como prêmio

**Situação:** ❌ Descartado pelo professor (13/12/2026). Não propor de novo.
- **O que é:** terminar um bimestre libera um desenho para pintar tocando nas partes.
- **Onde ver:** 5A `app-aluna/js/telas/colorir.js`; LB `js/telas/colorir.js`.
- **No 9º ano:** provavelmente infantil demais; alternativa: mandala geométrica.
- **Decidir:** se entra.
- **Tamanho:** médio.

### F7.8 Troféus por bimestre

**Situação:** ✅ 13/12/2026 (app 1.21.0). Grade de 4 troféus no Perfil (`js/ui/perfil.js`, `js/ui/chefao-svg.js`), ligados ao chefão F5.6.
- **O que é:** um troféu por bimestre no Perfil (ganho no chefão ou ao dominar tudo).
- **Onde ver:** 5A `app-aluna/js/trofeus-chefao.js`.
- **No 9º ano:** vem com F5.6.
- **Tamanho:** pequeno.

### F7.9 Cuidar do mascote

**Situação:** 💡 Guardado / adiado pelo professor (13/12/2026).
- **O que é:** roupinhas e itens liberados por estrelas.
- **Onde ver:** LB `js/cuidar.js` e `js/telas/cuidar.js`.
- **No 9º ano:** **mascote adiado pelo professor**; só depois dessa decisão.
- **Tamanho:** grande.
