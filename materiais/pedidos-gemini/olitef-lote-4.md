# Pedido ao Gemini: OLITEF, lote 4 de 5 (Poupar e investir), 50 questões

Gerado em 30/12/2026. Copie este arquivo inteiro para uma conversa nova do Gemini. **Um lote por conversa.** Arquivo de entrega: `olitef-lote-4.zip`.

## 1. Seu trabalho

Você vai escrever **50 questões** de educação financeira no estilo da OLITEF (Olimpíada do Tesouro Direto de Educação Financeira), nível 2 (8º e 9º anos), para um app usado por alunos de 14 anos, no Brasil. O professor revisa e aprova; nada entra no app sem isso.

- Escreva questões **próprias**. Não copie prova oficial, livro, site nem cursinho.
- Entregue **as 50 de uma vez**, na ordem da tabela da seção 9. Não entregue amostra, não resuma, não escreva "as demais seguem o mesmo padrão".
- Se não couber numa resposta só, pare numa questão **completa**, avise "continua" e siga quando eu pedir, sem repetir nem pular código.

## 2. Entrega

Um arquivo `olitef-lote-4.zip` com um único arquivo `olitef-lote-4.json`: uma **lista JSON** com 50 objetos. Sem comentários no JSON, sem vírgula sobrando, aspas retas (`"`). Sem imagens, sem SVG, sem outros arquivos. Se não puder gerar zip, entregue o JSON num bloco de código, sem texto antes ou depois.

## 3. Como o app aceita cada questão (exemplo completo)

```json
{
 "id": "olitef_q201",
 "prova": "olitef",
 "tema": "poupar",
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
| `prova`, `tema`, `caderno`, `tipo` | sempre `"olitef"`, `"poupar"`, `3` (número, sem aspas) e `"multipla_escolha"` |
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
| Guardar todo mês | fixa | quanto junta em N meses; porcentagem da renda; pagar a si mesmo primeiro |
| Começar cedo | fixa | comparar quem começa antes e quem guarda mais depois; efeito do tempo |
| Reserva de emergência | fixa | para que serve; tamanho em meses de gasto; onde deixar |
| Metas e prazos | fixa | escolher o investimento pelo prazo da meta; quanto falta |
| Liquidez, risco e rentabilidade | fixa | os três critérios; comparar opções descritas numa tabela |
| Poupança e outros de renda fixa | fixa | CDB, poupança e FGC em ideias gerais, sem números de regra que mudam |
| Juros que rendem juros | fixa | montante em 2 ou 3 anos; gráfico que curva; reaplicar ou retirar |
| Ações: o que são | variavel | sócio de empresa, preço que sobe e desce, dividendos |
| Ganho e perda com ações | variavel | comprar e vender um número de ações; porcentagem de ganho ou perda |
| Diversificar | variavel | não concentrar; efeito na carteira quando um sobe e outro cai, com números |

Figuras que combinam com este tema: gráfico de linhas, tabela comparando investimentos ou gráfico de colunas.

## 9. As 50 questões (siga a tabela linha por linha)

Dificuldade: 25 fáceis, 15 médias e 20 difíceis. Letra certa: A 10, B 10, C 10, D 20, E 10. Com figura: 20.

| `id` | Assunto | `parte` | `dificuldade` | `correta` | Figura |
| :--- | :--- | :--- | :--- | :-: | :-: |
| `olitef_q201` | Guardar todo mês | fixa | facil | A | não |
| `olitef_q202` | Guardar todo mês | fixa | facil | B | sim |
| `olitef_q203` | Guardar todo mês | fixa | facil | C | não |
| `olitef_q204` | Guardar todo mês | fixa | media | D | sim |
| `olitef_q205` | Guardar todo mês | fixa | dificil | E | não |
| `olitef_q206` | Começar cedo | fixa | facil | C | não |
| `olitef_q207` | Começar cedo | fixa | facil | D | sim |
| `olitef_q208` | Começar cedo | fixa | media | E | não |
| `olitef_q209` | Começar cedo | fixa | media | A | sim |
| `olitef_q210` | Começar cedo | fixa | dificil | B | não |
| `olitef_q211` | Reserva de emergência | fixa | facil | E | não |
| `olitef_q212` | Reserva de emergência | fixa | facil | A | sim |
| `olitef_q213` | Reserva de emergência | fixa | facil | B | não |
| `olitef_q214` | Reserva de emergência | fixa | media | C | sim |
| `olitef_q215` | Reserva de emergência | fixa | dificil | D | não |
| `olitef_q216` | Metas e prazos | fixa | facil | B | não |
| `olitef_q217` | Metas e prazos | fixa | facil | C | sim |
| `olitef_q218` | Metas e prazos | fixa | media | D | não |
| `olitef_q219` | Metas e prazos | fixa | media | E | sim |
| `olitef_q220` | Metas e prazos | fixa | dificil | A | não |
| `olitef_q221` | Liquidez, risco e rentabilidade | fixa | facil | D | não |
| `olitef_q222` | Liquidez, risco e rentabilidade | fixa | facil | E | sim |
| `olitef_q223` | Liquidez, risco e rentabilidade | fixa | facil | A | não |
| `olitef_q224` | Liquidez, risco e rentabilidade | fixa | media | B | sim |
| `olitef_q225` | Liquidez, risco e rentabilidade | fixa | dificil | C | não |
| `olitef_q226` | Poupança e outros de renda fixa | fixa | facil | A | não |
| `olitef_q227` | Poupança e outros de renda fixa | fixa | facil | B | sim |
| `olitef_q228` | Poupança e outros de renda fixa | fixa | media | C | não |
| `olitef_q229` | Poupança e outros de renda fixa | fixa | media | D | sim |
| `olitef_q230` | Poupança e outros de renda fixa | fixa | dificil | E | não |
| `olitef_q231` | Juros que rendem juros | fixa | facil | C | não |
| `olitef_q232` | Juros que rendem juros | fixa | facil | D | sim |
| `olitef_q233` | Juros que rendem juros | fixa | facil | E | não |
| `olitef_q234` | Juros que rendem juros | fixa | media | A | sim |
| `olitef_q235` | Juros que rendem juros | fixa | dificil | B | não |
| `olitef_q236` | Ações: o que são | variavel | facil | E | não |
| `olitef_q237` | Ações: o que são | variavel | facil | A | sim |
| `olitef_q238` | Ações: o que são | variavel | media | B | não |
| `olitef_q239` | Ações: o que são | variavel | media | C | sim |
| `olitef_q240` | Ações: o que são | variavel | dificil | D | não |
| `olitef_q241` | Ganho e perda com ações | variavel | facil | B | não |
| `olitef_q242` | Ganho e perda com ações | variavel | facil | C | sim |
| `olitef_q243` | Ganho e perda com ações | variavel | facil | D | não |
| `olitef_q244` | Ganho e perda com ações | variavel | media | E | sim |
| `olitef_q245` | Ganho e perda com ações | variavel | dificil | A | não |
| `olitef_q246` | Diversificar | variavel | facil | D | não |
| `olitef_q247` | Diversificar | variavel | facil | E | sim |
| `olitef_q248` | Diversificar | variavel | media | A | não |
| `olitef_q249` | Diversificar | variavel | media | B | sim |
| `olitef_q250` | Diversificar | variavel | dificil | C | não |

## 10. Questões deste tema que já existem (não repita a situação, os números nem a pergunta)

- Para que serve, principalmente, uma reserva de emergência?
- Davi quer comprar um violão de R$ 540,00 e consegue guardar R$ 45,00 por mês. Em quantos meses ele junta o dinheiro?
- O gráfico mostra o valor de um investimento no fim de cada mês, sem novos depósitos. De janeiro a maio, de quantos por cento foi o rendimento?
- Uma pessoa decidiu comprar ações, que podem subir ou cair. Qual atitude reduz o risco de ela perder muito de uma vez?
- Dizem que um investimento tem “liquidez diária”. O que isso quer dizer?
- Helena recebe R$ 1.500,00 por mês e guarda 10% todo mês. Quanto ela junta em 6 meses, sem contar rendimento?
- Ana guarda R$ 100,00 por mês durante os 12 meses do ano. Bruno começa só em junho e guarda R$ 150,00 por mês até dezembro. No fim do ano, quem juntou mais, sem contar rendimento?
- O que uma pessoa passa a ter quando compra uma ação de uma empresa?
- No Tesouro Direto, qual característica descreve o Tesouro Selic em comparação com títulos de prazo mais longo e prefixados?
- Um capital de R$ 2.000,00 foi aplicado a juros compostos de 5% ao ano durante 2 anos. Qual será o montante final?
