# Plano: operações básicas, OBMEP e OLITEF (pedido do professor, 30/12/2026)

**Situação: plano e prévia aprovados em 30/12/2026, tudo A** (prévia: https://claude.ai/artifact/F4F7JDuNtazZXYbehfUu1s, cópia em `materiais/pranchas-contas/`). **A2 (motor) e A3 (telas e missão) feitas em 30/12, app 3.4.0 no `teste`.** **A4 (painel) feita em 30/12, tudo A, app 3.5.0 e painel 1.23.0 no `teste`** (prévia: https://claude.ai/artifact/HBh46EeTBP1sDACVWj9opV, cópia em `materiais/pranchas-contas-painel/`).

**Pedido:** os alunos têm bastante dificuldade em operações básicas e isso merece um olhar especial; e treino para a OBMEP e a OLITEF.

## O que o app já tem

- Operações: habilidades 9N1.5 (90 questões) e 9N2.1 (99), com lições. Tratam as quatro operações junto com fração, decimal e sinal, no ritmo do ano. **Falta** treino diário de conta, que comece no ponto de cada aluno e mostre ao professor onde ele travou.
- Missão extra (recomposição): só aparece para quem está abaixo de 50% numa habilidade.
- OBMEP: só o story "Uma questão difícil". OLITEF: nada.
- Simulado com código e contagem de dias para a prova: servem de base.

## Parte A: treino de contas

- **10 degraus:** 1 adição e subtração; 2 tabuada; 3 multiplicação armada; 4 divisão; 5 ordem das operações; 6 somar e subtrair decimais; 7 multiplicar e dividir decimais; 8 frações; 9 somar e subtrair com sinal; 10 multiplicar e dividir com sinal.
- **Começo:** sondagem curta, que põe o aluno no degrau dele. Aberto desde o primeiro dia, sem depender da liberação.
- **Por dia:** 10 contas, cerca de 5 minutos: a maior parte do degrau atual e algumas dos anteriores. O aluno digita a resposta, sem alternativas.
- **As contas são criadas e conferidas pelo próprio app:** não acabam e não precisam de revisão uma a uma. O professor revisa só os textos (explicações e dicas).
- **Erro reconhecido:** o app identifica os mais comuns (esqueceu o "vai um", somou os denominadores, trocou o sinal) e mostra a conta resolvida.
- **Passa de degrau** com 8 de 10 em dois dias diferentes. Nunca aparece "básico" nem "reforço" para o aluno.
- **Painel:** degrau de cada aluno e as contas que a turma mais erra.

## Partes B e C: Olimpíadas

Tela única "Olimpíadas" em Praticar, opcional, com duas trilhas. Cada uma: treino por tema, com solução comentada, e simulado no formato da prova.

| | OBMEP | OLITEF |
| :--- | :--- | :--- |
| Nível do 9º ano | 2 (8º e 9º) | 2 (8º e 9º), na prova de 2024 |
| Prova | 1ª fase com 20 questões objetivas, 2h30; 2ª fase com 6 discursivas | Objetiva, alternativas de A a E; número de questões e duração a confirmar |
| Temas do treino | contagem; lógica e padrões; números e divisibilidade; geometria e áreas; problemas com frações e proporção | orçamento; consumo e preços; porcentagem e juros; poupar e investir; Tesouro Direto, riscos e golpes |
| Data em 2027 | não publicada em 22/12/2026 (em 2026: 9 de junho e 17 de outubro) | setembro de 2027, respostas até 30/09 |
| Inscrição | pela escola (em 2026: 4/2 a 16/3) | pela escola, até 01/09/2027; até 31/12/2026 vale 4 vezes mais no sorteio dos kits |

Fontes lidas só por resumo de busca (Agência Brasil, blogs de vestibular, Toda Matéria, PDF da prova de 2024 no site da OLITEF); os sites oficiais estão fora da rede desta sessão. **Conferir no regulamento antes de montar os simulados.**

- **Mudança necessária no app:** questão com 5 alternativas (hoje são exatamente 4, no app, nos conferidores, na exportação e no painel).
- **Direitos autorais:** não achamos autorização para reproduzir as questões. Por isso, questões próprias no estilo das provas, e link para as provas oficiais.

## Decisões

| Nº | Pergunta | Opções | Recomendada | Decisão |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Quem faz o treino de contas | A todos, cada um no seu degrau; B só quem o professor indicar | A | **A** |
| 2 | Onde aparece | A nas missões do dia e em Praticar; B só em Praticar | A | **A** |
| 3 | Limite de tempo nas contas | A sem relógio (velocidade fica no relâmpago); B com relógio | A | **A** |
| 4 | Questões das olimpíadas | A próprias, no estilo da prova, com o Gemini e revisão do professor; B oficiais, só com autorização | A | **A** |
| 5 | Quantidade para começar | A 40 de cada (8 por tema); B 20 de cada | A | **A** |
| 6 | Ordem | A contas, OBMEP, OLITEF; B outra | A | **A** |

## Decisões da prévia (A1)

| Nº | Pergunta | Opções | Recomendada | Decisão |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Caminho dos degraus | A estrelas no céu; B lista | A | **A** |
| 2 | Como a conta aparece | A em pé, como no caderno (somar, subtrair e multiplicar números maiores); B sempre deitada | A | **A** |
| 3 | Lugar nas missões do dia | A sempre uma das 3; B quarta missão, fora do baú grande | A | **A** |

## O motor (A2), para quem fizer a A3

- `js/motor/contas.js`: `DEGRAUS`, `contaDe('soma:47:38')` (texto, certa, erros, passos, `armada` e `resolvida` para a conta em pé, ou `null` quando é deitada) e `corrigirConta(conta, digitado)` → `{ lida, certa, codigo, titulo, dica }`. Guardar só o código da conta.
- `js/motor/contas-treino.js`: `treinoNovo`, `contaDaSondagem`, `comecarTreino`, `contasDoDia(treino, dia, semente)`, `fecharDia(treino, dia, respostas)` e `voltamAmanha`. O treino guarda também `dias` (`{ dia: degrau }`) e `erros` (por dia, `tipo:código`, só 28 dias), para o painel (A4).
- Nos textos, `a/b` é fração e a tela empilha. A função `pe()` da prévia desenha `armada` e `resolvida`.
- **Escolhas do motor, que o professor pode mudar:** sondagem com uma conta por degrau (errou ou pulou, ganha outra; duas erradas, começa ali; quem acerta tudo começa no 10); os 2 dias bons não precisam ser seguidos; refazer no mesmo dia treina, mas não conta; voltam até 3 erradas por dia; fração certa sem simplificar vale, com o aviso "Dá para simplificar"; não há descida de degrau; depois do 10º, as 10 contas vêm misturadas.
- Textos para revisar: `materiais/lotes/textos-contas.md` (`node ferramentas/ficha-contas.mjs`).

## As telas (A3), para quem fizer a A4

- `js/db/contas-repo.js` guarda em `config` "contas": `{ treino, rodada }`. O `treino` tem o degrau, `bons` (`{ dia, acertos }`), `dias` e `erros` (desde a A4).
- O `treino` vai na exportação e na nuvem (campo `contas`, A4); a rodada aberta fica só no celular.

## Decisões da prévia do painel (A4)

| Nº | Pergunta | Opções | Recomendada | Decisão |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Onde fica | A aba nova "Contas"; B dentro de Habilidades | A | **A** |
| 2 | Degraus da turma | A com os nomes; B só a quantidade | A | **A** |
| 3 | Período dos erros | A últimas 4 semanas; B desde o começo do ano | A | **A** |
| 4 | Aviso "Travado" (6 dias de treino no mesmo degrau sem subir) | A com aviso, fora do "Em risco"; B sem aviso | A | **A** |

**O que a A4 mudou no app:** ver `REFERENCIA.md`, Histórico de 30/12 (app 3.5.0). As regras do Firestore não mudaram: o treino vai dentro de `extras`.

## Etapas (depois das decisões; uma por conversa)

| Parte | O que entra | Prazo | Modelo |
| :-: | :--- | :--- | :-: |
| A1 ✅ 30/12 (aprovada, tudo A) | Prévia das telas do treino de contas ("Contas do dia") | janeiro | Opus |
| A2 ✅ 30/12 (app 3.3.30, `teste`) | Motor das contas: degraus, sondagem, erros reconhecidos, testes | janeiro | Opus |
| A3 ✅ 30/12 (app 3.4.0, `teste`) | Telas no app e missão do dia | janeiro | Sonnet |
| A4 ✅ 30/12 (app 3.5.0 e painel 1.23.0, `teste`) | Degraus no painel (exportação e nuvem) | antes da turma | Opus |
| B1 (prévia em 30/12, espera a decisão do professor) | 5 alternativas no app, nos conferidores e no painel | fevereiro | Opus |
| B2 | Prévia e tela "Olimpíadas"; pedido da OBMEP ao Gemini | março | Opus |
| B3 | Questões e simulado da OBMEP | abril | Sonnet |
| C1 | Pedido, questões e simulado da OLITEF | até julho | Sonnet |

## B1: 5 alternativas (prévia de 30/12/2026, à espera do professor)

Prévia: https://claude.ai/artifact/VBfXq44Efhd4Vm7QsFe5wx (cópia em `materiais/pranchas-5-alternativas/`). As questões de hoje não mudam.

| Nº | Pergunta | Opções | Recomendada | Decisão |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Altura das opções | A como hoje (66 px); B mais baixas (52 px), só com 5 e fora do deitado | B | |
| 2 | O que a dica risca | A uma errada; B duas, e sobram 3, como hoje | B | |
| 3 | Onde pode haver 5 | A só OBMEP e OLITEF; B qualquer questão | A | |

**Lugares que supõem 4 alternativas (levantados em 30/12, não procurar de novo):**

- **App:** `ui/questao-ui.js` (letras e aviso do teclado), `ui/teclado-fisico.js` (tecla E e 5), `ui/caderno.js`, `ui/resultado-simulado.js`, `motor/loja.js` (`alternativaRiscada`) e `ui/pratica.js` (`oferecerDica`). `motor/folha-impressa.js` já aceita E.
- **Painel:** `ui/tab-questoes.js`, `ui/tab-simulados.js`, `import/regras-2.js` (`respostaCoerente` recusa "E"). `analise-distratores` já aceita E.
- **Conferidores e fichas:** `conteudo/regras-questao.mjs`, `regras-conjunto.mjs` (letras equilibradas, divide por 4), `regras-resolucao.mjs`, `calculo/conferir-questao.mjs`, `calculo/solucoes-compactas.mjs`, `ia/receber.mjs`, `ia/ficha.mjs`, `ia/pedido.mjs`, `professor/converter.mjs`, `exportar-revisao-2027.mjs`, `passos-em-existente.mjs`, `figuras-existentes/ficha.mjs` e `pagina.mjs`, `distratores.mjs` (3 pesos), `kahoot/kahoot.mjs` (planilha com 4 respostas: pular a de 5, com aviso).
- **Ficam com 4:** `conferir-estrutura.mjs`, `conferir-teoria.mjs`, `exportar-revisao.mjs` (150 antigas), `conferir-diagnostica.mjs`, `documentos/texto.mjs` e `geradores/motor.mjs`.
- **Testes:** `auxiliar-e2e.mjs` e `auxiliar-respostas.mjs` escolhem a errada em "ABCD" (serve com 5).
