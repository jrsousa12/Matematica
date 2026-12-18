# LEIA AQUI ANTES DE PRODUZIR QUESTÕES

Este arquivo reúne tudo o que foi aprendido ao validar o primeiro lote do Gemini (720 questões e 48 lições, 16/12/2026). Leia inteiro antes de gerar qualquer questão ou lição. As regras gerais continuam em `materiais/para-gemini/LEIA.md`.

O Claude Code roda conferidores automáticos em tudo o que você entregar. No primeiro lote, **116 questões reprovaram por erros que se repetiam**. Evite os erros abaixo e o lote entra de primeira.

## 1. O que já existe (não repita)

- O banco tem **59 habilidades, todas cobertas**, e 1.126 questões. Veja a contagem atual com `node ferramentas/buscar.mjs dados --resumo` ou abrindo `conteudo-2027/questoes/<habilidade>.json`.
- **Meta do planejamento: 50 questões ou mais por habilidade.** Hoje só 9N1.5 e 9N2.1 chegam lá. As outras 47 têm cerca de 15.
- Antes de escrever, leia o arquivo da habilidade em `conteudo-2027/questoes/` e **não repita enunciado, contexto nem números** de questões que já existem. Numere a partir do próximo ID livre (ex.: se existe até `9G1.1_q015`, comece em `q016`).

## 2. O que mais falta (produza nesta ordem)

1. **Quantidade nas habilidades com 15 questões:** prioridade 2º e 3º bimestres (cerca de 595 a completar em cada um), depois 4º (490) e 1º (210).
2. **Questões com figura ou gráfico.** Nenhuma das 720 do lote anterior tem `figura`. Geometria e Estatística descreviam tudo só por texto. Antes de pedir figura, leia `ferramentas/figuras/LEIA.md` (moldes disponíveis) e use só moldes que existem. Não invente molde.
3. **Tipos novos:** lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado. Nenhuma das novas tem. Peça o formato em `materiais/modelo-questao-professor-tipos-novos.md` e use `node ferramentas/gerar-pedido-ia.mjs --tipos-novos` como guia. Cerca de 30% do lote.
4. **Dificuldade difícil** em 9N1.1, 9N1.7 e 9N1.9, que ainda não têm.
5. **Questões da avaliação diagnóstica** (campo `uso: "diagnostica"`): 2 por habilidade, que não podem repetir as de prática.
6. **Contexto do dia a dia.** Em geometria, álgebra e números, poucas questões são contextualizadas. Use situações reais (compras, mapas, esportes, receitas), sem marcas.

## 3. Os erros que o conferidor encontrou no primeiro lote

### 3.1 Dificuldade com o nome errado
Os valores válidos são **exatamente** `facil`, `media` e `dificil`. 115 questões vieram com `medio` e reprovaram. **Nunca escreva `medio` ou `média`.**

### 3.2 Dificuldade fora do pedido
**Regra permanente do banco inteiro** (vale para toda habilidade e todo lote, com o pedido ou sem ele). Siga a dificuldade do pedido: **a cada 15 questões, 8 fáceis, 4 médias e 3 difíceis** (decisão do professor, 18/12/2026). Fácil de verdade é um passo só e números pequenos; não marque como fácil uma questão de dois passos.

### 3.3 Letras certas desequilibradas
Em muitas habilidades a letra certa era B em 9 ou 10 de 15, e C e D quase nunca. **Distribua a resposta certa por A, B, C e D de forma equilibrada em cada habilidade.** Dica: depois de escrever, conte as letras e troque as alternativas de lugar até ficar parecido. Cuidado: ao mover uma alternativa, mova junto o motivo dela em `explicacao_alternativas`.
Evite alternativas que dependem da posição ("Ambas", "Nenhuma das anteriores", "As duas primeiras"). Elas impedem a redistribuição. Se usar, deixe sempre em D.

### 3.4 Resíduo de rascunho no enunciado
Seis enunciados vieram com o pensamento do autor escrito dentro, por exemplo:
- "Quantas diagonais não — quantos lados possui esse polígono?"
- "Um quadrado de área 36 cm² está inscrito em um círculo? Não — um círculo está inscrito em..."
- "Quantos anagramas possui a palavra CASA? Não, pense bem: ..."

**Releia cada enunciado do início ao fim.** Ele deve ser uma pergunta limpa, sem correções, sem "Não, pense bem", sem pontos de interrogação no meio.

### 3.5 Enunciado que entrega a resposta ou a dica
Exemplo ruim: "…cuidado: na escala linear 1 : 50, cada lado real é 50 vezes maior." A dica vai em `explicacao_erro`, nunca no enunciado.

### 3.6 "Na figura…" sem figura
Se o enunciado diz "observe a figura", "no gráfico acima" ou "na tabela", a questão precisa ter `figura` (ou a tabela no próprio enunciado). Sem isso, descreva a situação por completo no texto ("Duas retas paralelas são cortadas por uma transversal…").

### 3.7 Erro previsto igual à resposta certa
Em questão numérica, cada item de `erros_previstos` precisa ter **valor diferente** da resposta certa. Exemplo que reprovou: resposta `8/33` e erro previsto `24/99` (é o mesmo valor, só não simplificado). Use erros reais de aluno com outro valor.

### 3.8 Textos de lição longos demais
Na lição (formato V6.5), cada tela do tipo `ideia` tem **no máximo 40 palavras**. Cinco lições passaram disso. Conte antes de entregar.

### 3.9 Números que não fecham
Um exemplo de lição dizia "triângulo de lados 5, 5 e 7 e ângulos 45°, 45°, 90°". Isso não existe (a hipotenusa seria 5√2). **Confira se os dados do enunciado são possíveis** antes de pedir a conta.

## 4. Conta: o conferidor precisa confiar no gabarito

O primeiro lote não trouxe o campo `conta`, e por isso o programa só conseguiu conferir uma parte pequena. O resto foi refeito à mão pelo Claude Code, o que é lento e sujeito a erro.

- Em toda questão com resultado numérico, inclua `conta`: a expressão que o conferidor calcula sozinho. Veja exemplos em `ferramentas/calculo/solucoes.mjs` e no cabeçalho de `ferramentas/receber-lote.mjs`.
- Faça a conta duas vezes e confirme que a alternativa marcada em `correta` é mesmo a que tem o valor certo.
- Em Geometria e Estatística, confira especialmente: soma de ângulos, Pitágoras, escala (área multiplica pelo quadrado do fator), mediana com quantidade par de dados, probabilidade entre 0 e 1.

## 5. Formato de cada questão (resumo)

Veja o pedido pronto em `materiais/pedidos-gemini/<habilidade>.md` e copie o estilo de 3 questões de `conteudo-2027/questoes/<habilidade>.json`. Pontos que o conferidor exige:

- Campos: `id`, `habilidade`, `tipo` (`multipla_escolha`, `numerica` ou `verdadeiro_falso`, mais os tipos novos quando pedido), `dificuldade`, `contextualizada`, `fonte` (`{"tipo":"ia"}`), `uso` (`pratica` ou `diagnostica`), `ativa`, `enunciado`, `explicacao_acerto`, `explicacao_erro`.
- **Múltipla escolha:** exatamente 4 `alternativas`, `correta` em letra (A a D) e `explicacao_alternativas` com o **motivo de cada alternativa errada** (as três erradas, cada uma com a chave da sua letra).
- **Numérica:** `resposta`, `forma` quando for fração (`fracao_irredutivel`) e `erros_previstos` com `resposta` e `motivo`.
- **Verdadeiro ou falso:** `correta` verdadeiro ou falso e explicação de por quê.
- Frações em HTML: `<span class="frac"><span>3</span><span>4</span></span>`. Destaques com `<strong>`. **Sem emojis.**
- Pergunta sempre clara, uma única resposta certa, sem pegadinha de texto.
- Alternativas erradas devem ser erros plausíveis de aluno (esquecer o sinal, trocar fórmula, não elevar ao quadrado), não números aleatórios.

## 6. Lições (formato V6.5)

Já existem 48 lições do primeiro lote. Para **lições adicionais** da mesma habilidade, use o ID `<habilidade>_l02`, `_l03` e assim por diante (a `_l01` já existe). Modelo: `conteudo-2027/licoes/9N1.5.json` e `materiais/plano-v6.5.md`. Cada lição tem telas `ideia`, `exemplo`, `atencao`, `guiado` e a ficha-resumo; confira com `node ferramentas/conferir-licao.mjs`.

## 7. Antes de entregar, faça esta lista

- [ ] Nenhuma `dificuldade` fora de `facil`, `media`, `dificil`.
- [ ] Dificuldade na proporção do banco: **a cada 15 questões, 8 fáceis, 4 médias e 3 difíceis** (em 30 questões: 16, 8 e 6).
- [ ] Cerca de 6 médias por 15 questões.
- [ ] Letra certa equilibrada entre A, B, C e D por habilidade.
- [ ] Nenhum enunciado com resíduo ("Não,", "pense bem", "?" no meio).
- [ ] Nenhuma dica dentro do enunciado.
- [ ] Nenhum "na figura" sem figura.
- [ ] Erros previstos com valor diferente da resposta certa.
- [ ] Campo `conta` nas questões numéricas e de cálculo.
- [ ] Todos os dados do enunciado são possíveis (triângulo existe, figura fecha).
- [ ] Textos de ideia com 40 palavras ou menos.
- [ ] IDs novos, sem repetir os que já existem.

## 8. Como devolver

1. Entregue **só o JSON**, uma habilidade por arquivo, sem texto antes ou depois.
2. **Não entregue arquivos de código** (`sw.js`, `js/`, `css/`, `blocos.json`). No primeiro lote o zip veio com versões antigas desses arquivos misturadas com o conteúdo. O Claude Code descartou todas. Mande só `conteudo-2027/questoes/` e `conteudo-2027/licoes/`.
3. Diga ao Claude Code: "Lote do Gemini, arquivos tais". Ele roda `node ferramentas/receber-lote.mjs resposta.json --habilidade <código>`, os conferidores, e entrega a ficha de revisão ao professor. **Nada entra no app sem o professor aprovar.**
