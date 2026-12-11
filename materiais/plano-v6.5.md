# Plano V6.5: lição e ficha na Constelação (11/12/2026, a validar)

Base: plano V6, seções 6.9 e 6.10. Esta parte **define o formato das lições da Fase 7**.

## 1. Formato novo da lição (um foco por tela)

| Tipo | O que tem | Como aparece |
| :--- | :--- | :--- |
| `ideia` | frase curta (até 40 palavras) e figura opcional (motor de figuras) | folha limpa, figura grande |
| `exemplo` | título, enunciado e passos; o número que muda vai entre `[[ ]]` | passos um a um, número destacado na cor do bimestre |
| `atencao` | o erro comum e o jeito certo (até 40 palavras cada) | cartão coral com ícone de "cuidado" |
| `guiado` | questão fácil (já existe), sem XP | igual à questão do app, com a gaveta de correção |
| `resumo` | não se escreve: é montado a partir da `ficha` | a ficha, com "Ver a ficha completa" |

- **Ficha** passa de lista solta para `{ topicos: [3 a 5], exemplo: { enunciado, resposta }, cuidado }`.
- **Compatibilidade:** `texto` continua valendo (lido como `ideia`); as 10 lições provisórias seguem funcionando sem mudar.
- O `conferir-teoria-2027.mjs` passa a conferir os tipos novos (tamanho do texto, `[[ ]]` fechado, ficha com 3 a 5 tópicos).

## 2. Partes (uma por vez)

- **V6.5a, formato e conferidor:** registrar o formato no `REFERENCIA.md`, ajustar o conferidor e escrever **uma lição de
  exemplo** no formato novo (proposta para o professor revisar, ex.: 9N1.5). Sem mexer no visual.
- **V6.5b, telas da lição:** pontos de leitura no topo, Voltar e Continuar grandes embaixo, um desenho por tipo,
  passos que aparecem com animação (pulável; sem animação se o aluno desligou), folha com a faixa do bimestre.
- **V6.5c, ficha-resumo:** cara de ficha de estudo (título, tópicos, exemplo, "cuidado com") e botão
  **"Salvar como imagem"** (desenhada no próprio aparelho, funciona offline). Lição provisória sem ficha mostra a ficha
  de hoje (montada dos textos).

Em cada parte: `content_version`/`VERSAO`, e2e da lição e do resto, fotos claro e escuro.

## 3. Perguntas ao professor

1. Os 5 tipos de tela (ideia, exemplo, atenção, agora é você, resumo) estão bons?
2. Destacar o número que muda com `[[ ]]` no texto (ex.: `7 + 5 = [[12]]`) é aceitável para quem escreve as lições?
3. "Salvar como imagem" entra já na V6.5c ou fica para depois?
4. A lição de exemplo pode ser a de 9N1.5 (adição e subtração)?
