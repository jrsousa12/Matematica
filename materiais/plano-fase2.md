# Plano da Fase 2: exportação no schema 2.0 (validado em 09/12/2026)

**Validado pelo professor em 09/12/2026: as 5 recomendações da seção 7 foram aceitas.** **Parte 2a feita:** `schema-2.0.md` e `painel-professor-9ano/tests/exemplo-2.0.json`. **Parte 2b feita:** validador lê 1.0 e 2.0 (`regras-1.js`, `regras-2.js`, `regras-comuns.js`), conversor `conversor-1-para-2.js`, 22 testes em `tests/schema-2.test.mjs`; a importação ainda aceita só o 1.0 (`VERSOES_IMPORTAVEIS`) até o painel guardar habilidades. **Parte 2c feita:** `session-runner.js` grava `resposta` (a letra) em cada resposta; `content_version` e `VERSAO` 1.3.4. **Parte 2d feita (10/12/2026):** `js/export/montador-2.js` (montador e resumo por questão, 5 testes), `ferramentas/simulador-2027.mjs` e `distratores.mjs` (6 testes; os 25 arquivos de `gerar-snapshots.mjs --schema 2.0` passam no validador do painel); versão 1.3.8. **Parte 2e feita (10/12/2026): Fase 2 concluída.** `analisar-questoes.mjs` lê 1.0 e 2.0 e mostra distratores (`ferramentas/analise-distratores.mjs`, 3 testes); aviso de domínio por habilidade em `avisos.js`; E2E do painel importa 1.0 e recusa o 2.0 com mensagem clara (importação do 2.0 de verdade na Fase 5); `verificar.mjs` verde.

Base: `planejamento-2027.md` (seções 1, 2, 5, 7 e 8) e `plano-fase1.md` (formato das questões em `conteudo-2027/`).

**O que a Fase 2 entrega:** o formato novo do arquivo que o aluno exporta (schema 2.0), já com **a resposta escolhida**
em cada questão, e o painel lendo **os dois formatos** (1.0 de hoje e 2.0). **O app do aluno quase não muda nesta fase:**
ele só passa a guardar a letra (parte 2c); exportar no 2.0 de verdade acontece na Fase 3, quando o app passar a usar as habilidades.

## 1. O que existe hoje (schema 1.0)

O arquivo tem perfil, progresso, sessões, respostas, domínio por bloco, badges e registro de exportações.
Cada resposta guarda só **acerto ou erro** (`correta: true/false`), o bloco, o tempo e a data. A letra escolhida
o app já conhece na hora (as alternativas não são embaralhadas, então a letra da tela é a letra do conteúdo), mas descarta.

## 2. Como fica uma resposta no 2.0

| Campo | O que é |
| :--- | :--- |
| `questao_id`, `sessao_id`, `tempo_seg`, `respondida_em` | Como hoje. |
| `habilidade` | Código da matriz (`9N1.5`). Substitui `bloco_id`. |
| `tipo` | `multipla_escolha`, `numerica` ou `verdadeiro_falso`. |
| `resposta` | **O que o aluno respondeu:** a letra (`"C"`), `"V"`/`"F"`, ou o valor digitado como texto (`"3/4"`, `"-2,5"`). |
| `correta` | Como hoje (true/false). |
| `origem` | De onde veio a questão: `missao`, `revisao`, `reforco`, `desafio`, `treino`, `simulado` ou `diagnostica`. |

Com `resposta` gravada, o painel conta **qual distrator atrai mais** e **qual nunca é escolhido**; na numérica,
mostra os erros digitados mais comuns e se batem com os `erros_previstos` da questão.

## 3. O resto do arquivo 2.0

- **Mantém:** `schema_version` (`"2.0"`), data, versões do app e do conteúdo, `turma_codigo`, perfil, XP, nível, moedas, streak, freeze, badges e registro de exportações.
- **Sai:** `bloco_atual`, `blocos_concluidos` e `dominio_bloco` (o ano não anda mais em blocos).
- **Entra:**
  - `dominio_habilidade`: por habilidade, as últimas 10 respostas, total respondido, situação (`reforco`, `pratica`, `dominada`) e medalha.
  - `revisao`: a fila da revisão espaçada (questão, próxima data, etapa 1/3/7/21 dias).
  - `sessoes` com o tipo novo (`missao`, `desafio`, `treino`, `mini_simulado`, `simulado_codigo`, `diagnostica`, `ferias`) e, no simulado, o código digitado.
  - `liberacao`: o que o aluno tem liberado e de onde veio (calendário baixado ou código digitado), para o painel avisar quem está atrasado.
  - `preferencias`: letra maior, alto contraste, leitura em voz alta, trilha adaptada.
- **Por quê tudo isso:** o professor decidiu que, na troca de celular, o aluno abre o último arquivo exportado e o app
  volta de onde parou. Então o arquivo precisa ter **tudo** o que o app precisa para continuar, não só o que o painel mostra.

## 4. Tamanho do arquivo

Conta: 8 respostas por dia, cerca de 200 dias, dá umas 1.600 respostas, perto de 300 KB. Cabe no WhatsApp sem problema.
A Fase 1 previa "respostas antigas resumidas por habilidade"; proponho resumir **por questão** (quantas vezes, quantos acertos
e quantas vezes cada letra), e só para bimestres já encerrados. Assim o arquivo fica pequeno **sem perder** a contagem de distratores.

## 5. Compatibilidade com o 1.0

O painel passa a aceitar `1.0` e `2.0`. Um arquivo 1.0 é convertido ao entrar: cada `bloco_id` vira a habilidade pelo
encaixe já validado (os IDs das 150 questões não mudaram), e `resposta` fica vazia ("não registrada"). Nada se perde e
o painel não quebra com arquivos antigos (dos testes e dos alunos fictícios).

## 6. Partes (uma por vez, cada uma revisável)

| Parte | O que entrega | Arquivos (aprox.) |
| :--- | :--- | :--- |
| 2a | Documento do schema 2.0 (`materiais/schema-2.0.md`) com um arquivo de exemplo comentado | 2 novos |
| 2b | Painel: validador do 2.0, conversor 1.0 → 2.0 e testes unitários | `validator.js` dividido, 1 conversor, 1 teste |
| 2c | App de hoje passa a gravar a letra (`resposta`) em cada resposta, ainda no 1.0 (campo extra, o painel atual ignora) | `session-runner.js` + teste |
| 2d | Montador do arquivo 2.0 como função pura (o app usa na Fase 3) + alunos fictícios no 2.0, escolhendo distratores de forma realista | 1 novo no app, `simulador.mjs` |
| 2e | `analisar-questoes.mjs` mostra o distrator mais escolhido e o que nunca sai; painel importa os dois formatos no E2E; `verificar.mjs` verde | 2 a 3 |

A tela do painel com relatório por habilidade e distratores fica na **Fase 5**, como no planejamento.

## 7. Recomendações para o professor decidir

1. **Gravar a letra já no app de hoje (parte 2c)?** Recomendo **sim**: custa uma linha, e o seu teste no celular já gera dados com a letra.
2. **Resumo das respostas antigas por questão** (seção 4), em vez de por habilidade? Recomendo **sim**: guarda a contagem de distratores.
3. **Redistribuir as letras certas antes de a turma começar** (9N1.5 tem B em 19 de 57; 9N2.1 tem B em 11 de 63)? Se for
   redistribuir, tem que ser **antes do primeiro aluno**: depois disso, trocar a ordem das alternativas embaralha o significado
   das letras já gravadas. Recomendo decidir até a Fase 7. Por segurança, cada resposta já leva junto a versão do conteúdo do arquivo.
4. **Resposta digitada errada:** gravar exatamente o que o aluno digitou (`"0,75"`, `"3/4"`)? Recomendo **sim** (já estava decidido na Fase 1); o painel agrupa as formas iguais.
5. **Incluir `liberacao` e `preferencias` no arquivo** (seção 3)? Recomendo **sim**, para a troca de celular funcionar por completo.
