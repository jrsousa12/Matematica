# Plano das 4 ideias futuras (17/12/2026)

Itens: **F12.1** editor de questões no painel, **F12.5** relatório cifrado, **F10.2** animações de resolução passo a passo,
**F10.4** atividades abertas corrigidas pelo professor. Origem: `materiais/funcionalidades/etapa-10-estudo-extras.md` e
`etapa-12-painel-ferramentas.md`. **Situação: plano escrito, aguardando a validação do professor.** Nada é programado antes
do "aprovado"; depois, uma parte por vez, primeiro no `teste`, com testes novos (regra dos 100%).

## Resumo e ordem sugerida

| Ordem | Item | Recomendação | Mexe em | Tamanho | Modelo do código |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | F12.1 Editor de questões | **Fazer a versão leve** (escrever, conferir na hora e baixar o arquivo; a aprovação continua igual) | só o painel | médio | Sonnet |
| 2 | F10.2 Animações passo a passo | **Fazer**, com o aluno avançando passo a passo pelo botão | app, formato 2027, conferidores | grande | Sonnet (player) e Opus (formato) |
| 3 | F10.4 Atividades abertas | **Fazer só texto** (sem foto), antes de a turma começar, com o termo LGPD atualizado | conteúdo, app, exportação (2.2), painel | grande | Opus |
| 4 | F12.5 Relatório cifrado | **Não fazer** (❌), pelos motivos da seção 4 | — | — | — |

Por que esta ordem: o editor ajuda logo na produção de questões da primeira avaliação (Fase 7); as animações não mexem
na exportação; as atividades abertas mudam o formato e o termo, então precisam estar prontas antes de a turma começar.

---

## 1. F12.1 Editor de questões no painel

**O que é hoje:** o professor escreve um `.md` no formato de `materiais/modelo-questao-professor.md`, o Claude roda
`converter-professor.mjs` → rascunho e ficha → aprovação → `aprovar-lote.mjs`. O que dá trabalho é acertar o formato à mão.

**Como fica (versão leve):** aba nova **"Escrever"** no painel.
- Formulário por tipo (múltipla escolha, numérica, V/F e os 6 tipos novos): habilidade, dificuldade, enunciado,
  alternativas com a certa marcada, motivo de cada errada, "Acertou" e "Errou".
- **Conferência na hora**, com as mesmas regras do conversor: 4 alternativas, motivo de cada errada, textos dentro do limite,
  aviso se a letra certa se repete muito no lote.
- **Prévia** da questão como o aluno vê (reaproveita a tela da aba Questões).
- **"Duplicar como modelo"** na aba Questões: abre a questão existente no formulário para fazer uma parecida.
- Botões **"Baixar arquivo .md"** e **"Copiar"**: o professor manda o arquivo ao Claude e o caminho segue igual
  (conversor, ficha, aprovação, conferidores). O painel **não publica nada sozinho** (ele não tem servidor).
- O rascunho fica guardado no banco do painel (não se perde ao fechar) e entra no backup.

**Partes:** 1a gerador do `.md` (regra pura, com teste que passa o texto gerado pelo `converter-professor` e confere que volta
igual) · 1b aba "Escrever" com formulário, conferência e prévia · 1c "Duplicar como modelo" · 1d testes de ponta a ponta.

**Fica de fora (fase 2, só se o professor pedir):** editar ou ocultar uma questão já publicada. Pede uma linha nova
`Substitui: 9N1.5_q012` no conversor e um campo `oculta` no conteúdo; é mais delicado porque muda questão que o aluno já respondeu.

**Decidir:** (a) vale a tela? (recomendo sim, versão leve); (b) editar e ocultar publicadas ficam para depois?

## 2. F10.2 Animações de resolução passo a passo

**O que já existe:** o motor de figuras tem os moldes `passos` e `resolucao` (até 6 passos, figura opcional em cima) e o
modo animado, em que os passos surgem um a um (`js/figuras/moldes-explicacao.js`). O app ainda não usa isso na correção.

**Como fica:**
- Questão ganha um campo opcional `resolucao` (molde `passos` ou `resolucao`, com figura se quiser).
- Na correção, botão **"Ver a resolução passo a passo"**. Abre um quadro com **Anterior**, **Próximo passo** e **Ver de novo**;
  cada passo aparece quando o aluno toca (ele controla o ritmo). Com "reduzir movimento" ligado no celular, sem animação.
- O alto-falante (F2.1) lê o passo que está na tela.
- Também no exercício guiado da lição e no Reveja.

**Partes:** 2a campo `resolucao` no formato 2027, no `conferir-estrutura-2027` e no `conferir-figuras` (e no conversor do
professor: linhas `Passo 1:`, `Passo 2:`...) · 2b o quadro passo a passo (regra pura de avançar e voltar + tela) · 2c ligar na
correção, na lição e no Reveja · 2d **piloto de conteúdo**: 10 questões de uma habilidade com passos escritos pelo Claude (ou
pelo Gemini), revisados pelo professor antes de publicar · 2e testes.

**Decidir:** (a) passo pelo toque (recomendo) ou animação automática; (b) qual habilidade no piloto (sugestão: 9N1.5, operações
com reais, que tem mais questões); (c) quem escreve os passos depois do piloto (Claude, Gemini ou o professor).

## 3. F10.4 Atividades abertas corrigidas pelo professor

**Como fica:**
- **Atividade aberta** = pergunta sem correção automática, escrita pelo professor no conteúdo (tipo novo `aberta`), com a
  "resposta esperada" e os critérios só para o painel. Aparece liberada por habilidade (ou por link de tarefa, F11.3).
- **App:** o aluno escreve a resolução (texto, até 1.000 caracteres, com botões para fração, potência e raiz). Pode salvar e
  continuar depois; ao enviar, fica guardada e vai na exportação. Sem XP pela resposta (só por enviar, a decidir).
- **Exportação 2.2:** lista nova `abertas` (`atividade`, `texto`, `enviada_em`). O painel continua lendo 1.0, 2.0 e 2.1, e a
  troca de celular leva as abertas.
- **Painel:** aba **"Abertas"**: por atividade, a resposta de cada aluno ao lado da resposta esperada; o professor marca
  **certo / em parte / errado** e escreve um comentário curto. Fica no banco do painel e no backup; aparece na ficha do aluno.
- **Devolutiva ao aluno (opcional):** link `#d=` gerado pelo painel, como o link de tarefa, que mostra no app a marca e o
  comentário. Sem ele, o professor comenta na aula.

**LGPD:** texto livre é dado novo (o aluno pode escrever algo pessoal). Precisa de uma frase nova no termo e no "Sobre"
("as respostas escritas nas atividades abertas vão para o professor quando você exporta") e o professor avisar as famílias.

**Partes:** 3a plano do formato (tipo `aberta`, schema 2.2) validado · 3b conteúdo e conferidor · 3c tela do app e exportação ·
3d painel: importar e corrigir · 3e devolutiva por link (se aprovada) · 3f termo, "Sobre" e testes.

**Decidir:** (a) só texto (recomendo) ou também foto do caderno (pesa no arquivo e é imagem do aluno); (b) devolutiva por link
ou só na aula; (c) dá XP ou moedas por enviar; (d) quem escreve as primeiras atividades.

## 4. F12.5 Relatório cifrado — recomendação: não fazer

O arquivo do aluno seria trancado com uma chave do professor, e só o painel dele abriria. Motivos para recusar:
1. **A troca de celular usa o mesmo arquivo.** Trancado, o aluno não consegue restaurar no celular novo (teria de haver dois
   arquivos, o que confunde o aluno).
2. **Risco de perder tudo:** se o computador do professor quebrar sem cópia da chave, nenhum arquivo dos alunos abre mais.
3. **Pouco ganho:** o arquivo tem o nome e o desempenho em matemática; o painel já avisa se o arquivo foi mexido
   (`js/import/avisos.js`). O 5º ano já recusou pelo mesmo risco.

Se no futuro a escola exigir, o caminho menos arriscado é um arquivo separado só para o professor, com a chave guardada no
backup do painel e uma cópia impressa. **Decidir:** marcar ❌ (recomendo) ou deixar guardado.

## Depois da validação

Marcar as decisões aqui e na tabela de `materiais/funcionalidades/LEIA.md`, pôr os itens aprovados na fila do `HANDOFF.md`
na ordem escolhida e registrar as decisões em `REFERENCIA.md`.
