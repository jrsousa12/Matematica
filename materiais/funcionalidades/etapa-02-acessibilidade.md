# Etapa 2 — Acessibilidade e perfis

Modelo geral: **Sonnet**; F2.3 pede **Opus** (mexe no banco e na exportação).

### F2.1 Ouvir o texto (voz do aparelho) ✅ 12/12/2026 (app 1.9.0; só o enunciado; botão visível e "ler sozinho" desligado; no simulado só pelo botão)
- **O que é:** botão de alto-falante que lê o enunciado com a voz do celular, frase por frase; prefere a voz mais natural; lista para escolher a voz; opção "ler as perguntas sozinho".
- **Onde ver:** LB `js/voz.js` e `js/telas/ajustes.js`; 5A `app-aluna/js/voz.js`; BIO `js/leitor.js` e `js/acesso.js`.
- **No 9º ano:** ler só o enunciado (ler as alternativas na ordem entregaria a certa, decisão do 5A) e os textos da lição. Fórmulas precisam virar fala ("x ao quadrado"): criar um tradutor pequeno em `js/motor/`.
- **Mexe em:** `js/ui/` (novo `voz.js`), `questao-ui.js`, `licao-telas.js`, `configuracoes.js`.
- **Decidir:** ler alternativas ou não; ligado ou desligado por padrão.
- **Tamanho:** médio.

### F2.2 Fonte para dislexia (mais espaçamento) ✅ 12/12/2026 (Configurações, "Espaçamento amplo")
- **O que é:** opção que aumenta o espaço entre letras, palavras e linhas.
- **Onde ver:** LB `js/telas/ajustes.js` ("Fonte para dislexia").
- **No 9º ano:** já usamos Lexend; a opção só muda o espaçamento por token (`--espaco-letra`, `--altura-linha`).
- **Mexe em:** `configuracoes.js`, `css/tokens.css`.
- **Tamanho:** pequeno.

### F2.3 Vários alunos no mesmo aparelho
- **O que é:** trocar de aluno no Perfil (irmãos dividindo o celular); cada um com seu progresso.
- **Onde ver:** OND `js/storage.js` ("Vários alunos no mesmo aparelho"); 8A `app.js` (perfis).
- **No 9º ano:** um banco Dexie por RA ou campo de aluno em todas as stores; exportação continua por aluno.
- **Mexe em:** `js/db/` (todos), cadastro, exportação, `restaurar.js`.
- **Decidir:** se é necessário na turma; senha simples por aluno?
- **Tamanho:** grande · **Opus**.

### F2.4 Avatar ou acessório escolhido pelo aluno
- **O que é:** escolher um desenho de perfil; no 5A, acessórios do mascote ganhos ao estudar.
- **Onde ver:** OND `js/onboarding.js` (avatar no cadastro); 5A `app-aluna/js/visual-clau.js`.
- **No 9º ano:** brasão ou constelação do aluno no Perfil (sem mascote, adiado pelo professor).
- **Decidir:** depende do mascote; pode virar item da Loja.
- **Tamanho:** médio.

### F2.5 Trava dos adultos ❌ 12/12/2026 (não se aplica: alunos de 14 anos; o app não tem área de adultos; não propor de novo)
- **O que é:** uma conta para abrir a área dos adultos (no LB, para a criança não mexer).
- **Onde ver:** LB `js/telas/ajustes.js`.
- **No 9º ano:** provavelmente **não se aplica** (alunos de 14 anos); registrar a decisão.
- **Tamanho:** pequeno.

### F2.6 Modo professor no app (explicações à mostra, com PIN) ✅ 12/12/2026 no painel (v1.4.0, aba Questões, sem PIN por decisão do professor; não entra no app do aluno; modo projetor F12.6 vira ideia futura)
- **O que é:** o professor abre o app em sala e vê as explicações sem responder; protegido por PIN.
- **Onde ver:** OND (Modo professor, `js/perfil.js`).
- **No 9º ano:** combina com o modo projetor (F12.6); PIN em hash, como no painel (F11.1).
- **Decidir:** se faz junto com F12.6.
- **Tamanho:** médio.
