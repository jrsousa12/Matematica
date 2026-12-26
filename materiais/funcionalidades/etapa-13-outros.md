# Etapa 13 — Outros (decisões maiores)

Itens que mudam a arquitetura ou dependem de decisões já tomadas em sentido contrário. Só com o professor pedindo. **Opus**.

### F13.1 App inteiro num arquivo `.html` (WhatsApp)
- **O que é:** gerar um arquivo único que abre sem servidor.
- **Onde ver:** 8A `build/arquivo-unico.py`; FIS `build/saida/`; LB.
- **No 9º ano:** difícil com Dexie, módulos e service worker; o PWA já funciona offline.
- **Decidir:** provavelmente não.

### F13.2 Nuvem opcional (Firebase) com código do aluno
- **O que é:** histórico sincronizado entre aparelhos; código por aluno.
- **Onde ver:** FIS `nuvem.js`, `firebase-config.js`, README ("Nuvem opcional").
- **No 9º ano:** **decidido pelo professor em 25/12/2026: vamos usar o Firebase.** Plano em `materiais/plano-firebase.md` (26/12/2026), falta validar. Ver `REFERENCIA.md`, "Firebase".

### F13.3 Mascote com expressões e que muda com o horário e a prova
- **O que é:** mascote em SVG (normal, feliz, festa, pensando, triste), com acessórios na véspera e no dia da prova.
- **Onde ver:** 5A `app-aluna/js/clau.js`, `motor/clau-momento.js`, `clau-falas.js`; CC (Pipoca); LB `js/mascote.js`, `js/capivara*.js`.
- **No 9º ano:** **adiado pelo professor**; libera F2.4 e F7.9.

### F13.4 Juntar apps irmãos
- **O que é:** o LB preparou a fusão com o 5A (`docs/FUSAO.md`).
- **No 9º ano:** não se aplica agora; registrar só como ideia.

### F13.5 Elogios variados no acerto
- **O que é:** frases de elogio sorteadas, sem repetir em seguida.
- **Onde ver:** LB `js/elogios.js`; 5A `motor/clau-falas.js`.
- **No 9º ano:** pequeno e sem mascote (texto na faixa de acerto); pode entrar em qualquer etapa.

### F13.6 Equilíbrio da posição da certa ao sortear
- **O que é:** ao embaralhar, a certa cai em posições equilibradas na rodada.
- **Onde ver:** LB `js/equilibrio.js`.
- **No 9º ano:** já conferimos letras equilibradas no banco; conferir se o app embaralha e como.
