# Pedido ao Gemini: OLITEF, lote 3 de 5 (Porcentagem e juros), 50 questões

Gerado em 30/12/2026. Copie este arquivo inteiro para uma conversa nova do Gemini. **Um lote por conversa.** Arquivo de entrega: `olitef-lote-3.zip`.

## 1. Seu trabalho

Você vai escrever **50 questões** de educação financeira no estilo da OLITEF (Olimpíada do Tesouro Direto de Educação Financeira), nível 2 (8º e 9º anos), para um app usado por alunos de 14 anos, no Brasil. O professor revisa e aprova; nada entra no app sem isso.

- Escreva questões **próprias**. Não copie prova oficial, livro, site nem cursinho.
- Entregue **as 50 de uma vez**, na ordem da tabela da seção 9. Não entregue amostra, não resuma, não escreva "as demais seguem o mesmo padrão".
- Se não couber numa resposta só, pare numa questão **completa**, avise "continua" e siga quando eu pedir, sem repetir nem pular código.

## 2. Entrega

Um arquivo `olitef-lote-3.zip` com um único arquivo `olitef-lote-3.json`: uma **lista JSON** com 50 objetos. Sem comentários no JSON, sem vírgula sobrando, aspas retas (`"`). Sem imagens, sem SVG, sem outros arquivos. Se não puder gerar zip, entregue o JSON num bloco de código, sem texto antes ou depois.

## 3. Como o app aceita cada questão (exemplo completo)

```json
{
 "id": "olitef_q151",
 "prova": "olitef",
 "tema": "porcentagem",
 "parte": "basica",
 "caderno": 3,
 "dificuldade": "facil",
 "tipo": "multipla_escolha",
 "enunciado": "Uma camiseta de R$ 80,00 está com 15% de desconto. Quanto se paga por ela?",
 "alternativas": ["R$ 68,00", "R$ 65,00", "R$ 92,00", "R$ 12,00", "R$ 72,00"],
 "correta": "A",
 "explicacao_alternativas": {
  "B": "Tirou R$ 15,00, em vez de 15% do preço.",
  "C": "Somou o desconto ao preço, em vez de tirar.",
  "D": "R$ 12,00 é o desconto, e não o preço final.",
  "E": "Tirou só 10% (R$ 8,00) e esqueceu os outros 5%."
 },
 "explicacao_acerto": "Isso! O desconto é de R$ 12,00, e sobram R$ 68,00.",
 "explicacao_erro": "Calcule 15% de R$ 80,00 e tire do preço.",
 "resolucao": [
  { "texto": "Calcule 15% de 80.", "conta": "15/100 × 80 = 12" },
  { "texto": "Tire o desconto do preço. Paga-se R$ 68,00.", "conta": "80 − 12 = 68" }
 ]
}
```

**Só existem estes campos.** Qualquer outro (`codigo`, `conta` solta, `habilidade`, `imagem`, `fonte`, `ativa`, `observacao`) reprova a questão. O único opcional é `figura` (seção 6).

| Campo | Regra |
| :--- | :--- |
| `id` | exatamente o da tabela |
| `prova`, `tema`, `caderno`, `tipo` | sempre `"olitef"`, `"porcentagem"`, `3` (número, sem aspas) e `"multipla_escolha"` |
| `parte`, `dificuldade`, `correta` | exatamente os da tabela. Dificuldade: `facil`, `media` ou `dificil`, sem acento (nunca `medio`) |
| `enunciado` | até **70 palavras**, uma pergunta só |
| `alternativas` | **5** textos diferentes, na ordem A, B, C, D, E, sem escrever a letra dentro do texto |
| `explicacao_alternativas` | exatamente **4** chaves: as letras erradas. A certa não tem motivo |
| `explicacao_acerto`, `explicacao_erro` | 1 ou 2 frases curtas. `erro` ensina o caminho |
| `resolucao` | **2 a 6 passos**; cada um com `texto` (até 30 palavras) e, se houver cálculo, `conta` |

## 4. Regras da conta e da solução

- `conta`: **só números** e `+ − × ÷ ( ) / % =`, até **26 caracteres**. Sem letras, sem `R$`, sem unidades. Ex.: `"3 × 215 = 645"`.
- Decimal com **vírgula** (`1,05`), nunca com ponto. Ponto só separa milhar (`1.200`).
- A conta tem de **fechar exatamente**. Resultado arredondado vai com `≈` (ex.: `"1,12 ÷ 1,04 ≈ 1,0769"`).
- Se a alternativa certa é um número, **esse número tem de aparecer em algum passo**.
- Cálculo que um aluno de 14 anos faz à mão. Juros compostos: no máximo 3 períodos, um por vez. Sem fórmula com expoente maior que 3, sem logaritmo, sem calculadora.

## 5. Texto e formato

Português do Brasil, frases diretas, situações brasileiras do dia a dia, nomes variados. Dinheiro como `R$ 1.250,00`. Sinal de menos `−`, multiplicação `×`, divisão `÷`.

Permitido só este HTML: `<b>`, `<strong>`, `<em>`, `<i>`, `<sup>`, `<sub>` e fração `<span class="frac"><span>3</span><span>4</span></span>`.

**Não pode ter:** emoji; link ou endereço de site; imagem; Markdown (`**`, `#`, listas); LaTeX (`$x$`, `\frac`); travessão (—) no meio da frase; nome de banco, corretora, loja, marca, produto ou pessoa real; recomendação de investir em algo específico; aposta e jogo de azar como forma de ganhar dinheiro; "Todas as anteriores", "Nenhuma das anteriores", "Ambas"; pergunta com "NÃO"/"EXCETO" em mais de 3 das 50; rascunho ou hesitação no texto ("na verdade", "ou melhor"); a resposta ou a dica no enunciado.

**Valores que mudam com o tempo** (taxa Selic, inflação, alíquotas, regra da poupança, limite do FGC, valores mínimos): **não cite como fato**. Se a conta precisar, diga no enunciado "suponha que..." com um número plausível e o período certo (ex.: juros de dívida ao mês; rendimento de investimento ao ano).

## 6. Figuras

Só as linhas com "sim" levam figura. A figura **não é imagem**: é um campo `figura` com os dados, e o app desenha. Use um destes, com estes nomes de campo:

```json
{"molde": "tabela", "dados": {"titulo": "Gastos do mês", "cabecalho": ["Gasto", "Valor (R$)"], "linhas": [["Aluguel", "900"], ["Mercado", "1.100"]]}}
{"molde": "grafico_colunas", "dados": {"titulo": "Gastos (R$)", "categorias": ["Jan", "Fev", "Mar"], "series": [{"nome": "Gastos", "valores": [800, 950, 700]}]}}
{"molde": "grafico_linhas", "dados": {"titulo": "Valor (R$)", "rotulos": ["Jan", "Fev", "Mar"], "series": [{"valores": [500, 520, 545]}]}}
{"molde": "grafico_setores", "dados": {"titulo": "Orçamento", "fatias": [{"rotulo": "Casa", "valor": 50}, {"rotulo": "Lazer", "valor": 30}, {"rotulo": "Poupar", "valor": 20}]}}
{"molde": "pictograma", "dados": {"titulo": "Economia", "valorIcone": 10, "itens": [{"rotulo": "Jan", "quantidade": 30}, {"rotulo": "Fev", "quantidade": 45}]}}
```

- Tabela: 2 a 4 colunas (cabe no celular), até 8 linhas, células curtas. Título até 25 caracteres.
- Setores: 2 a 6 fatias; o app calcula as porcentagens. Pictograma: 2 a 6 itens, quantidades múltiplas de metade do `valorIcone`.
- A figura é **necessária** para responder; o enunciado não repete os números dela e não fala em algo que ela não mostra. A figura não entrega a resposta.
- Nas linhas com "não", não escreva "na tabela" nem "no gráfico".

## 7. Os erros que mais aparecem no que você entrega (confira cada um)

1. Motivo de alternativa errada que **não bate com o número** dela. Cada errada tem de ser o resultado de um erro real; escreva o motivo refazendo a conta daquele erro. Proibido "contou 2 a mais", "errou a conta", "superestimou".
2. Duas alternativas certas, ou de mesmo valor (`0,5` e `50%`), ou nenhuma certa.
3. `correta` apontando para a letra errada depois de reordenar as alternativas.
4. Solução com **1 passo só** (mínimo 2) ou conta com mais de 26 caracteres.
5. Alternativa certa mais longa, mais detalhada ou com parênteses, entregando a resposta. As 5 têm tamanho e formato parecidos.
6. Dificuldade inflada: aplicação direta de um passo é `facil`; `dificil` pede 3 passos ou comparação.
7. Situação irreal (10% ao mês em investimento seguro).
8. Mesma questão com números trocados dentro do lote, ou repetida das que já existem (seção 10).
9. Enunciado, figura e alternativas que não contam a mesma história.
10. Frase que só funciona no singular ou no plural ("2 casas para cada zero").

**Dificuldades:** `facil` = um conceito, um passo, números redondos. `media` = 2 passos. `dificil` = 3 ou mais passos, comparar opções ou evitar uma armadilha.

**Antes de entregar**, faça esta conferência e só então gere o arquivo: 50 objetos; códigos na ordem; `correta`, `parte` e `dificuldade` iguais à tabela; contas refeitas; 4 motivos por questão; 2 a 6 passos; nenhum item proibido.

## 8. Os assuntos deste lote (5 questões cada)

| Assunto | Parte | O que cobrir |
| :--- | :--- | :--- |
| Porcentagem de um valor | basica | calcular a parte; achar o total a partir da parte |
| Desconto e aumento | basica | preço final; preço antes do desconto; serviço de 10% |
| Variação percentual | basica | de quantos por cento subiu ou caiu; comparar variações |
| Aumentos e descontos seguidos | basica | dois percentuais em sequência; não se somam |
| Juros simples | fixa | juros, montante, taxa e prazo, com meses ou anos coerentes |
| Juros compostos | fixa | 2 ou 3 períodos, calculados um a um; diferença para os juros simples |
| Juros de dívida | fixa | fatura paga em parte, atraso com multa e juros, dívida que cresce; taxas sempre dadas no enunciado |
| Inflação e poder de compra | fixa | quanto o dinheiro passa a comprar; preço corrigido pela inflação |
| Ganho real | fixa | dividir (1 + rendimento) por (1 + inflação), com o valor aproximado; rendimento abaixo da inflação |
| Imposto e taxa sobre o rendimento | fixa | imposto só sobre o ganho; taxa de administração; valor líquido; alíquota dada no enunciado |

Figuras que combinam com este tema: tabela, gráfico de linhas ou gráfico de setores.

## 9. As 50 questões (siga a tabela linha por linha)

Dificuldade: 25 fáceis, 15 médias e 20 difíceis. Letra certa: A 10, B 10, C 10, D 20, E 10. Com figura: 20.

| `id` | Assunto | `parte` | `dificuldade` | `correta` | Figura |
| :--- | :--- | :--- | :--- | :-: | :-: |
| `olitef_q151` | Porcentagem de um valor | basica | facil | A | não |
| `olitef_q152` | Porcentagem de um valor | basica | facil | B | sim |
| `olitef_q153` | Porcentagem de um valor | basica | facil | C | não |
| `olitef_q154` | Porcentagem de um valor | basica | media | D | sim |
| `olitef_q155` | Porcentagem de um valor | basica | dificil | E | não |
| `olitef_q156` | Desconto e aumento | basica | facil | C | não |
| `olitef_q157` | Desconto e aumento | basica | facil | D | sim |
| `olitef_q158` | Desconto e aumento | basica | media | E | não |
| `olitef_q159` | Desconto e aumento | basica | media | A | sim |
| `olitef_q160` | Desconto e aumento | basica | dificil | B | não |
| `olitef_q161` | Variação percentual | basica | facil | E | não |
| `olitef_q162` | Variação percentual | basica | facil | A | sim |
| `olitef_q163` | Variação percentual | basica | facil | B | não |
| `olitef_q164` | Variação percentual | basica | media | C | sim |
| `olitef_q165` | Variação percentual | basica | dificil | D | não |
| `olitef_q166` | Aumentos e descontos seguidos | basica | facil | B | não |
| `olitef_q167` | Aumentos e descontos seguidos | basica | facil | C | sim |
| `olitef_q168` | Aumentos e descontos seguidos | basica | media | D | não |
| `olitef_q169` | Aumentos e descontos seguidos | basica | media | E | sim |
| `olitef_q170` | Aumentos e descontos seguidos | basica | dificil | A | não |
| `olitef_q171` | Juros simples | fixa | facil | D | não |
| `olitef_q172` | Juros simples | fixa | facil | E | sim |
| `olitef_q173` | Juros simples | fixa | facil | A | não |
| `olitef_q174` | Juros simples | fixa | media | B | sim |
| `olitef_q175` | Juros simples | fixa | dificil | C | não |
| `olitef_q176` | Juros compostos | fixa | facil | A | não |
| `olitef_q177` | Juros compostos | fixa | facil | B | sim |
| `olitef_q178` | Juros compostos | fixa | media | C | não |
| `olitef_q179` | Juros compostos | fixa | media | D | sim |
| `olitef_q180` | Juros compostos | fixa | dificil | E | não |
| `olitef_q181` | Juros de dívida | fixa | facil | C | não |
| `olitef_q182` | Juros de dívida | fixa | facil | D | sim |
| `olitef_q183` | Juros de dívida | fixa | facil | E | não |
| `olitef_q184` | Juros de dívida | fixa | media | A | sim |
| `olitef_q185` | Juros de dívida | fixa | dificil | B | não |
| `olitef_q186` | Inflação e poder de compra | fixa | facil | E | não |
| `olitef_q187` | Inflação e poder de compra | fixa | facil | A | sim |
| `olitef_q188` | Inflação e poder de compra | fixa | media | B | não |
| `olitef_q189` | Inflação e poder de compra | fixa | media | C | sim |
| `olitef_q190` | Inflação e poder de compra | fixa | dificil | D | não |
| `olitef_q191` | Ganho real | fixa | facil | B | não |
| `olitef_q192` | Ganho real | fixa | facil | C | sim |
| `olitef_q193` | Ganho real | fixa | facil | D | não |
| `olitef_q194` | Ganho real | fixa | media | E | sim |
| `olitef_q195` | Ganho real | fixa | dificil | A | não |
| `olitef_q196` | Imposto e taxa sobre o rendimento | fixa | facil | D | não |
| `olitef_q197` | Imposto e taxa sobre o rendimento | fixa | facil | E | sim |
| `olitef_q198` | Imposto e taxa sobre o rendimento | fixa | media | A | não |
| `olitef_q199` | Imposto e taxa sobre o rendimento | fixa | media | B | sim |
| `olitef_q200` | Imposto e taxa sobre o rendimento | fixa | dificil | C | não |

## 10. Questões deste tema que já existem (não repita a situação, os números nem a pergunta)

- Uma camiseta de R$ 80,00 está com 15% de desconto. Quanto se paga por ela?
- Um celular custava R$ 500,00. O preço subiu 20% e, no mês seguinte, teve desconto de 20%. Quanto ele passou a custar?
- Uma pessoa aplicou R$ 800,00 a juros simples de 2% ao mês. Quanto ela recebe só de juros depois de 5 meses?
- Um investimento de R$ 1.000,00 rende 10% ao ano a juros compostos, isto é, os juros de cada ano também rendem no ano seguinte. Qual é o valor total depois de 3 anos?
- A conta de uma pizzaria deu R$ 90,00, mais 10% de serviço. Três amigos dividiram o total igualmente. Quanto cada um pagou?
- A fatura do cartão de Léo veio R$ 400,00. Ele pagou só R$ 150,00. Sobre o que ficou devendo, são cobrados juros de 12% ao mês. Quanto ele deve depois de um mês?
- Uma aplicação de R$ 2.500,00 rendeu 8% em um ano. Sobre o rendimento, foi descontado imposto de 15%. Com quanto a pessoa ficou no total?
- Com R$ 1.000,00, Nina podia comprar 100 caixas de leite de R$ 10,00. Ela aplicou esse dinheiro e, um ano depois, tinha R$ 1.210,00. Nesse ano, a caixa subiu para R$ 11,00. Em quantos por cento aumentou o número de caixas que ela pode comprar?
- Uma conta de luz subiu de R$ 200,00 para R$ 230,00. Qual foi o aumento percentual?
- Um título de renda fixa rendeu 12% em 1 ano, enquanto a inflação foi de 4%. Qual é o valor mais próximo do ganho real nesse ano?
