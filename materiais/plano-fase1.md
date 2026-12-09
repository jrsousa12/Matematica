# Plano da Fase 1: formato novo do conteúdo (validado em 09/12/2026)

**Validado pelo professor em 09/12/2026: as 6 recomendações da seção 6 foram aceitas.** **Partes 1b a 1e feitas em 09/12/2026** (1e aguarda a revisão do professor). Base: `planejamento-2027.md` (seções 1, 3 e 7),
`encaixe-questoes.md` e `distribuicao-bimestres.md` (ambos validados em 09/12/2026).

**O que a Fase 1 entrega:** o formato novo das questões e das lições, as 150 questões atuais migradas para ele e os
conferidores lendo o formato novo. **O app do aluno não muda nesta fase:** ele continua com os 10 blocos até a Fase 3.

## 1. Onde o conteúdo novo fica

Pasta nova `conteudo-2027/`, na raiz, separada do app. O app atual continua lendo `js/data/` sem mudar nada;
na Fase 3 o app passa a ler a pasta nova e os arquivos antigos são aposentados.

```
conteudo-2027/
  indice.json            versão do conteúdo + lista das 59 habilidades (código, título, bimestre, ordem)
  questoes/9N1.5.json    um arquivo por habilidade (todas as questões dela)
  licoes/9N1.5.json      uma lição por habilidade (só as que já existem)
```

Um arquivo por habilidade deixa o app baixar só o que foi liberado (conteúdo "por bimestre") e deixa a revisão
organizada por habilidade, como o professor pediu.

## 2. Como fica uma questão

Os campos de hoje continuam (enunciado, dificuldade, contextualizada, explicações e o motivo de cada errada). Mudam ou entram:

| Campo | O que é |
| :--- | :--- |
| `id` | Fixo para sempre. As 150 atuais **mantêm o ID de hoje** (`b06_q01`); as novas usam a habilidade (`9N1.5_q051`). |
| `habilidade` | Código da matriz (`9N1.5`). Substitui `bloco_id` e `habilidade_saeb` ("D19"). |
| `tipo` | `multipla_escolha`, `numerica` (o aluno digita) ou `verdadeiro_falso`. |
| `figura` | Opcional, em **qualquer** tipo: `{ molde, dados, descricao }` do motor de figuras. |
| `fonte` | De onde veio: `autoral`, `variacao` (gerador, com o nome do modelo), `publica` (SAEB, OBMEP..., com a referência) ou `ia`. |
| `uso` | `pratica` ou `diagnostica` (as da diagnóstica ficam fora da missão e do treino). |
| `ativa` | Questão nunca é apagada, só desativada (`false`). |

Como cada tipo guarda a resposta:

- **Múltipla escolha:** como hoje (4 alternativas, letra certa, motivo de cada errada).
- **Numérica:** `resposta` com o valor certo (ex.: `"-3/4"`). O app aceita vírgula ou ponto, fração e negativo, e aceita
  formas equivalentes (0,5 = 1/2), **a não ser** que a questão peça uma forma (ex.: "fração irredutível"). Em vez do motivo
  por letra, a questão pode ter **erros previstos** (ex.: `"3/4"` → "o sinal ficou de fora"), para o aluno ver o motivo do erro.
- **Verdadeiro ou falso:** **uma afirmação por questão**, com `correta: true` ou `false` e a explicação.

## 3. Como fica uma lição

Uma lição por habilidade, em telas curtas: `texto` (até 40 palavras por parágrafo, pode ter figura), `exemplo` (enunciado e
passos, podendo usar os moldes `passos` e `resolucao`), `guiado` (uma questão no meio da lição, com dica, que não conta
ponto) e, no fim, a **ficha-resumo** (3 a 6 itens curtos) que o aluno reabre depois.

**As 10 lições atuais** são convertidas automaticamente para telas (parágrafos viram telas de texto, os 3 exemplos viram
telas de exemplo) e ficam como lição **provisória** das habilidades do 1º bimestre onde estão suas questões. O exercício
guiado e a ficha-resumo são escritos na Fase 7, com a revisão do professor.

## 4. Conferidores

- Um leitor único do formato novo, usado por todos os conferidores (ninguém lê os arquivos do seu jeito).
- `conferir-estrutura`: regras por tipo (4 alternativas e motivo de cada errada na múltipla escolha; resposta que o app
  consegue ler na numérica; explicação no verdadeiro ou falso); habilidade existente na matriz; IDs únicos.
  A regra "5/6/4 por bloco" vira **proporção por habilidade** (cerca de 1/3 fáceis, 2/5 médias e 1/4 difíceis, com folga),
  e as letras certas e os V/F ficam equilibrados por habilidade.
- `conferir-calculo` e `conferir-teoria`: passam a ler o formato novo; as contas das 150 continuam as mesmas.
- Ficha de revisão (`exportar-revisao.mjs`) organizada por habilidade.
- Enquanto o app antigo existir, os arquivos antigos continuam conferidos como hoje.

## 5. Partes pequenas (cada uma validada antes da próxima)

| Parte | O que entrega | Modelo sugerido |
| :--- | :--- | :--- |
| 1a | Este plano | Opus |
| 1b | Esquema descrito em `REFERENCIA.md`, leitor único, `conferir-estrutura` novo e testes, com 4 questões de exemplo (uma de cada tipo, uma com figura) | Sonnet |
| 1c | Script de migração: as 150 questões e as 10 lições vão para `conteudo-2027/` pelo encaixe aprovado | Sonnet |
| 1d | `conferir-calculo`, `conferir-teoria` e a ficha por habilidade no formato novo; `verificar.mjs` verde | Sonnet |
| 1e | Figura em `b06_q01` e `b06_q05` (decisão do encaixe), para o professor revisar | Sonnet |

## 6. Decisões do professor (todas aceitas em 09/12/2026)

1. **Pasta separada** (`conteudo-2027/`) e app sem mudança até a Fase 3? (recomendado)
2. **"Com figura" não é um tipo à parte:** qualquer questão pode ter figura. (recomendado; o planejamento falava em 4 tipos)
3. **Numérica aceita formas equivalentes** (0,5 = 1/2), salvo quando a questão pede uma forma? (recomendado)
4. **Verdadeiro ou falso com uma afirmação só** por questão? (recomendado; várias afirmações juntas confundem o domínio)
5. **Lições atuais como provisórias** das habilidades do 1º bimestre, reescritas na Fase 7? (recomendado)
6. **Proporção de dificuldade por habilidade** (cerca de 1/3, 2/5 e 1/4), no lugar do 5/6/4 por bloco? (recomendado)
