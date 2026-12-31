# Pedido ao Gemini: OLITEF, lote 1 de 5 (Orçamento), 50 questões

Gerado em 30/12/2026. Copie este arquivo inteiro para uma conversa nova do Gemini. **Um lote por conversa.** Arquivo de entrega: `olitef-lote-1.zip`.

## 1. Seu trabalho

Você vai escrever **50 questões** de educação financeira no estilo da OLITEF (Olimpíada do Tesouro Direto de Educação Financeira), nível 2 (8º e 9º anos), para um app usado por alunos de 14 anos, no Brasil. O professor revisa e aprova; nada entra no app sem isso.

- Escreva questões **próprias**. Não copie prova oficial, livro, site nem cursinho.
- Entregue **as 50 de uma vez**, na ordem da tabela da seção 9. Não entregue amostra, não resuma, não escreva "as demais seguem o mesmo padrão".
- Se não couber numa resposta só, pare numa questão **completa**, avise "continua" e siga quando eu pedir, sem repetir nem pular código.

## 2. Entrega

Um arquivo `olitef-lote-1.zip` com um único arquivo `olitef-lote-1.json`: uma **lista JSON** com 50 objetos. Sem comentários no JSON, sem vírgula sobrando, aspas retas (`"`). Sem imagens, sem SVG, sem outros arquivos. Se não puder gerar zip, entregue o JSON num bloco de código, sem texto antes ou depois.

## 3. Como o app aceita cada questão (exemplo completo)

```json
{
 "id": "olitef_q51",
 "prova": "olitef",
 "tema": "orcamento",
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
| `prova`, `tema`, `caderno`, `tipo` | sempre `"olitef"`, `"orcamento"`, `3` (número, sem aspas) e `"multipla_escolha"` |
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
| Receita e tipos de renda | basica | salário fixo, renda variável (bicos, vendas, comissão), renda extra; somar a renda da família |
| Despesas fixas, variáveis e eventuais | basica | classificar gastos; somar só um tipo; gasto anual dividido por 12 |
| Saldo do mês | basica | sobra ou falta (superávit ou déficit); saldo que se acumula em 2 ou 3 meses |
| Montar e ler o orçamento | basica | completar valor que falta numa tabela; achar o maior gasto; total por categoria |
| Divisão por porcentagem | basica | regra 50-30-20 e outras divisões dadas no enunciado; quanto vai para cada parte |
| Cortar gastos | basica | o que reduzir primeiro; economia em um mês e em um ano; efeito de pequenos gastos diários |
| Metas no orçamento | basica | quanto guardar por mês para uma meta; em quantos meses; meta de curto, médio e longo prazo |
| Imprevistos e prioridades | basica | o que pagar primeiro; como um gasto inesperado muda o saldo |
| Orçamento que muda | basica | renda e despesas sobem em porcentagens diferentes; comparar dois meses ou dois anos |
| Contas da casa | basica | ler conta de água, luz ou internet; consumo × preço; taxa fixa + valor por unidade |

Figuras que combinam com este tema: tabela de gastos, gráfico de colunas por mês ou gráfico de setores.

## 9. As 50 questões (siga a tabela linha por linha)

Dificuldade: 25 fáceis, 15 médias e 20 difíceis. Letra certa: A 10, B 10, C 10, D 20, E 10. Com figura: 20.

| `id` | Assunto | `parte` | `dificuldade` | `correta` | Figura |
| :--- | :--- | :--- | :--- | :-: | :-: |
| `olitef_q51` | Receita e tipos de renda | basica | facil | A | não |
| `olitef_q52` | Receita e tipos de renda | basica | facil | B | sim |
| `olitef_q53` | Receita e tipos de renda | basica | facil | C | não |
| `olitef_q54` | Receita e tipos de renda | basica | media | D | sim |
| `olitef_q55` | Receita e tipos de renda | basica | dificil | E | não |
| `olitef_q56` | Despesas fixas, variáveis e eventuais | basica | facil | C | não |
| `olitef_q57` | Despesas fixas, variáveis e eventuais | basica | facil | D | sim |
| `olitef_q58` | Despesas fixas, variáveis e eventuais | basica | media | E | não |
| `olitef_q59` | Despesas fixas, variáveis e eventuais | basica | media | A | sim |
| `olitef_q60` | Despesas fixas, variáveis e eventuais | basica | dificil | B | não |
| `olitef_q61` | Saldo do mês | basica | facil | E | não |
| `olitef_q62` | Saldo do mês | basica | facil | A | sim |
| `olitef_q63` | Saldo do mês | basica | facil | B | não |
| `olitef_q64` | Saldo do mês | basica | media | C | sim |
| `olitef_q65` | Saldo do mês | basica | dificil | D | não |
| `olitef_q66` | Montar e ler o orçamento | basica | facil | B | não |
| `olitef_q67` | Montar e ler o orçamento | basica | facil | C | sim |
| `olitef_q68` | Montar e ler o orçamento | basica | media | D | não |
| `olitef_q69` | Montar e ler o orçamento | basica | media | E | sim |
| `olitef_q70` | Montar e ler o orçamento | basica | dificil | A | não |
| `olitef_q71` | Divisão por porcentagem | basica | facil | D | não |
| `olitef_q72` | Divisão por porcentagem | basica | facil | E | sim |
| `olitef_q73` | Divisão por porcentagem | basica | facil | A | não |
| `olitef_q74` | Divisão por porcentagem | basica | media | B | sim |
| `olitef_q75` | Divisão por porcentagem | basica | dificil | C | não |
| `olitef_q76` | Cortar gastos | basica | facil | A | não |
| `olitef_q77` | Cortar gastos | basica | facil | B | sim |
| `olitef_q78` | Cortar gastos | basica | media | C | não |
| `olitef_q79` | Cortar gastos | basica | media | D | sim |
| `olitef_q80` | Cortar gastos | basica | dificil | E | não |
| `olitef_q81` | Metas no orçamento | basica | facil | C | não |
| `olitef_q82` | Metas no orçamento | basica | facil | D | sim |
| `olitef_q83` | Metas no orçamento | basica | facil | E | não |
| `olitef_q84` | Metas no orçamento | basica | media | A | sim |
| `olitef_q85` | Metas no orçamento | basica | dificil | B | não |
| `olitef_q86` | Imprevistos e prioridades | basica | facil | E | não |
| `olitef_q87` | Imprevistos e prioridades | basica | facil | A | sim |
| `olitef_q88` | Imprevistos e prioridades | basica | media | B | não |
| `olitef_q89` | Imprevistos e prioridades | basica | media | C | sim |
| `olitef_q90` | Imprevistos e prioridades | basica | dificil | D | não |
| `olitef_q91` | Orçamento que muda | basica | facil | B | não |
| `olitef_q92` | Orçamento que muda | basica | facil | C | sim |
| `olitef_q93` | Orçamento que muda | basica | facil | D | não |
| `olitef_q94` | Orçamento que muda | basica | media | E | sim |
| `olitef_q95` | Orçamento que muda | basica | dificil | A | não |
| `olitef_q96` | Contas da casa | basica | facil | D | não |
| `olitef_q97` | Contas da casa | basica | facil | E | sim |
| `olitef_q98` | Contas da casa | basica | media | A | não |
| `olitef_q99` | Contas da casa | basica | media | B | sim |
| `olitef_q100` | Contas da casa | basica | dificil | C | não |

## 10. Questões deste tema que já existem (não repita a situação, os números nem a pergunta)

- A família de Rita recebe R$ 3.200,00 por mês. A tabela mostra tudo o que ela gasta. Quanto sobra no fim do mês?
- Despesa fixa é a que se repete todo mês com o mesmo valor. Qual destes gastos é uma despesa fixa?
- Paulo recebe R$ 2.400,00 por mês e divide o dinheiro como mostra a tabela. O que não está na tabela ele guarda. Quanto ele guarda por mês?
- João quer comprar uma bicicleta de R$ 1.080,00. Ele já tem R$ 180,00 e guarda R$ 150,00 por mês. Se cortar R$ 30,00 por mês de lanches e guardar também esse valor, quantos meses antes ele compra a bicicleta?
- Marina recebeu R$ 120,00 de mesada. Gastou R$ 35,00 num livro, R$ 28,00 em lanches e R$ 22,00 em transporte. Quanto sobrou?
- Uma família quer organizar o orçamento pela primeira vez. O que ela deve fazer primeiro?
- Sílvia recebe R$ 1.000,00 por mês. O gráfico mostra quanto ela gastou em cada mês. Quando sobrou, ela guardou; quando faltou, usou o que tinha guardado. Quanto ela tinha guardado no fim de abril?
- A renda de uma família era de R$ 3.000,00 e os gastos, de R$ 2.500,00. Um ano depois, a renda subiu 10% e os gastos subiram 20%. O que aconteceu com o valor que sobra por mês?
- Uma família tem renda mensal de R$ 2.800,00. No mês passado gastou R$ 2.950,00. Qual foi o saldo do orçamento nesse mês?
- Rafa ganha R$ 1.800,00 por mês e quer aplicar a regra 50-30-20 (50% para essenciais, 30% para desejos e 20% para poupar). Quanto ele deve poupar por mês?
