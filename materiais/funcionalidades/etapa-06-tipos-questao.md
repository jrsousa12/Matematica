# Etapa 6 — Tipos de questão novos

Mexe no formato 2027, nos conferidores, no publicador, na exportação (schema) e no painel. **Opus** no plano; um tipo por vez.
Hoje existem: múltipla escolha, verdadeiro ou falso e numérica.

### F6.1 Ligar pares
- **O que é:** duas colunas para ligar (ex.: equação ↔ raiz).
- **Onde ver:** 5A `app-aluna/js/questoes/ligar.js`; OND tipo `associacao`; BIO `js/quiz-pares.js`.
- **Tamanho:** médio.

### F6.2 Ordenar
- **O que é:** pôr itens em ordem (números reais, etapas de uma resolução).
- **Onde ver:** 5A `app-aluna/js/questoes/ordenar.js`; OND tipo `ordenacao`; BIO `js/sequencia.js`.
- **Tamanho:** médio.

### F6.3 Lacuna
- **O que é:** completar o espaço numa frase ou conta com uma das opções.
- **Onde ver:** 5A `app-aluna/js/questoes/montar.js` e `escolha.js`.
- **Tamanho:** médio.

### F6.4 Predição
- **O que é:** "o que vai acontecer se…" antes de ver o resultado (ex.: dobrar o lado, o que acontece com a área?).
- **Onde ver:** OND tipo `predicao` (`js/quiz.js`).
- **Tamanho:** médio.

### F6.5 Análise do erro
- **O que é:** mostra a resolução de um colega com um erro; o aluno aponta a linha errada.
- **Onde ver:** OND tipo `analise_erro` (`js/quiz.js`).
- **No 9º ano:** combina muito com os distratores (cada erro comum vira uma questão).
- **Tamanho:** médio.

### F6.6 Cálculo guiado em passos
- **O que é:** a questão é resolvida em 2 a 4 passos, cada um com sua resposta.
- **Onde ver:** OND tipo `calculo_guiado`; CC (passo a passo guiado, `js/quiz.js`).
- **Tamanho:** médio a grande.

### F6.7 Números sorteados na hora
- **O que é:** a mesma questão com números diferentes a cada vez.
- **Onde ver:** CC `js/content/` (exercícios gerados); FIS `app-numeros.js`.
- **No 9º ano:** hoje as variações são feitas antes, no `gerar-variacoes.mjs`, e aprovadas pelo professor. Sortear no app tira essa aprovação item a item.
- **Decidir:** obrigatório; recomendação: manter o gerador de antes.
- **Tamanho:** grande.

## Situação (13/12/2026, app 1.24.0)

**Feito no app (partes 6a, 6c, 6d, 6e, 6f e 6g, só o lado do aplicativo):** o aluno já vê, responde e recebe a correção dos 6 tipos. Nenhuma questão do banco usa os tipos novos ainda, então o aluno não vê mudança até a parte 6b.
- `js/motor/avaliar.js` corrige tudo (ordenar, ligar pares fora de ordem, cálculo guiado passo a passo pela conferência numérica, lacuna e predição com letras A a D e o motivo de cada errada, análise do erro por número da linha).
- `js/motor/embaralhar.js`: ordenar nunca começa na ordem certa e a coluna da direita do ligar pares vem embaralhada (sempre igual para a mesma questão).
- `js/ui/questao-tipos.js` + `css/questao-tipos.css`: setas em SVG, lista de escolha com "Escolha...", botão de conferir só liga com tudo preenchido, itens pintados de certo ou errado depois de corrigir.
- Outras telas: Anterior, caderno de erros, resultado do simulado e folha impressa (com gabarito) sabem mostrar os tipos novos. O treino relâmpago já os ignora.
- Testes: `tests/motor-avaliar-tipos.test.mjs` (5) e `tests/e2e-tipos.mjs`. `sorteio-treino.js` foi apagado (F6.7 fica com o gerador de antes).

**Formato de cada tipo no banco (como o app espera):**
| Tipo | Campos |
|---|---|
| `lacuna`, `predicao` | como a múltipla escolha: `alternativas` (4), `correta` (letra), `explicacao_alternativas` (letras erradas). A lacuna escreve `___` no enunciado. |
| `analise_erro` | `linhas` (a resolução do colega, 3 a 6 linhas), `correta` (número da linha com o erro), `explicacao_alternativas` opcional por número da linha. |
| `ordenar` | `correta` (lista na ordem certa; o app embaralha), `itens` opcional. |
| `ligar_pares` | `correta` (lista de pares `[esquerda, direita]`), `esquerda`/`direita` opcionais. |
| `calculo_guiado` | `passos` (texto de cada passo), `correta` (resposta de cada passo, como número), `formas` opcional por passo (`decimal` ou `fracao_irredutivel`). |
Na exportação, a resposta das listas vai como texto curto ("a | b | c"; pares "esq = dir").

**Feito na 6b (13/12/2026, app 1.25.0, painel 1.8.0):** `ferramentas/conteudo/regras-tipos-novos.mjs` (campos e regras de cada tipo, com testes em `tipos-novos.test.mjs`), conferidor de cálculo (cálculo guiado pela `conta` do último passo), fichas de revisão (lote e conteúdo 2027), Kahoot (lacuna e predição entram), distratores (análise do erro conta linhas), exportação **schema 2.1** (app grava; painel importa 1.0, 2.0 e 2.1; troca de celular lê 2.0 e 2.1) e painel (aba Questões, projetor e simulados mostram a resposta certa dos tipos novos).

**Feito na produção (13/12/2026, app 1.26.0):** o conversor do professor aceita os 6 tipos (`materiais/modelo-questao-professor-tipos-novos.md`, com exemplos que passam nos conferidores); `gerar-pedido-ia.mjs --tipos-novos` pede ~30% dos tipos novos ao Gemini, com o modelo de JSON de cada um; o receptor confere a conta do cálculo guiado pelo último passo; o alto-falante lê os itens de ordenar e ligar pares (frase escondida da vista, só para a voz). Não foi feito modelo de variação (gerador) para os tipos novos: nenhum tipo novo se presta a números sorteados sem plano do professor.

**O que falta:**
1. **Questões de exemplo** ✅ propostas em 13/12/2026: `materiais/exemplos-tipos-novos.md` → 7 lotes `exemplos-tipos-<hab>` no rascunho (fichas em `materiais/lotes/`), aguardando revisão. Antes: as de análise do erro pedem Opus (pedagogia). Só entram no banco com o "aprovado" do professor. O professor pode escrever as dele pelo modelo novo, ou pedir ao Gemini com `--tipos-novos`.
2. **Peso no domínio** e distribuição das letras dos tipos novos: avaliar depois de ter questões reais (hoje peso 1 para todos).
