# Plano das 2 ideias: passo a passo e atividades abertas

**Aprovado pelo professor em 28/12/2026.** Uma por vez, primeiro no `teste`, com prévia antes do código e testes novos (regra dos 100%).

| Ordem | Item | Situação |
| :---: | :--- | :--- |
| 1 | F10.2 Resolução passo a passo | prévia feita em 28/12/2026 (https://claude.ai/artifact/5reCoKWvP1sy7VdZTsyab2, cópia em `materiais/pranchas-passos/`); ✅ tudo A; código no `teste` (app 2.66.0, 28/12/2026). Falta: revisão do piloto (`materiais/lotes/passos-piloto.md`) e publicar os passos |
| 2 | F10.4 Atividades abertas (só texto) | prévia feita em 28/12/2026 (https://claude.ai/artifact/5SVajRLiTKseBN8zLprh5v, cópia em `materiais/pranchas-abertas/`); ✅ tudo A; código no `teste` (app 2.67.0 e painel 1.21.0, 28/12/2026). Falta: revisão das 8 atividades (`materiais/lotes/abertas-piloto.md`) e publicar |

❌ F12.1, editor de questões no painel: excluído pelo professor em 28/12/2026. Não propor de novo.

---

## 1. F10.2 Animações de resolução passo a passo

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
correção, na lição e no Anterior (o Reveja abre da correção, que já tem o botão) · 2d **piloto de conteúdo**: 10 questões de uma habilidade com passos escritos pelo Claude (ou
pelo Gemini), revisados pelo professor antes de publicar · 2e testes.

**Na prévia (28/12/2026):** o quadro é texto do app, e não desenho, para seguir o tamanho da letra e o alto-falante. Cada passo tem
`texto`, `conta` (alinhada pelo sinal de igual) e `figura` opcional, que muda com o passo. O aluno avança pelo toque. Corrigir junto: o molde
`balanca` corta de leve a primeira caixa quando o prato tem 4 itens (2 questões do banco).

**Decidido pelo professor em 28/12/2026: tudo A.** As opções eram: (1) onde abre: A por cima da tela, B dentro da correção; (2) quando aparece: A errando e acertando,
B só errando; (3) piloto: A 5 questões da 9N1.5 e 5 da 9A1.1, B 10 da 9N1.5; (4) quem escreve: A Claude no piloto, com revisão do
professor com o Gemini, e depois o Gemini, B o professor.

## 2. F10.4 Atividades abertas corrigidas pelo professor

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

**Na prévia (28/12/2026), o que mudou do plano:** o banco na nuvem já existe, então a correção volta por ele, e não por link. No app, a
atividade é o caminho "Explicar" na página da habilidade, com uma fileira de sinais (× ÷ / % ² ³ √ =). No painel, aba "Abertas" com as marcas
Certo, Em parte e Ainda não, comentário e frases prontas. A volta pela nuvem pede regra nova no Firebase (o professor grava a correção, o
aluno só lê a dele) e teste no emulador; o professor publica a regra. "Apagar aluno" e "Apagar a turma" precisam apagar também as respostas e correções.

**Feito em 28/12/2026, com uma diferença do plano:** o `schema_version` ficou em 2.1 (campo opcional `abertas`), para o painel antigo não recusar o arquivo.

**Decidido pelo professor em 28/12/2026: tudo A:** (1) o que envia: A só texto, B texto e foto; (2) como a correção volta: A no app de quem ligou o celular e na
aula para os outros, B só na aula; (3) por enviar: A 5 moedas, uma vez por atividade, sem XP, B nada; (4) reescrever: A mais uma vez com "Em parte"
ou "Ainda não", B um envio só; (5) quem escreve as primeiras: A Claude, 8 do 1º bimestre, com revisão do professor com o Gemini, B o professor.
