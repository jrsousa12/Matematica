# Pedido ao Gemini: OLITEF, lote 2 de 5 (Consumo e preços), 50 questões

Gerado em 30/12/2026. Copie este arquivo inteiro para uma conversa nova do Gemini. **Um lote por conversa.** Arquivo de entrega: `olitef-lote-2.zip`.

## 1. Seu trabalho

Você vai escrever **50 questões** de educação financeira no estilo da OLITEF (Olimpíada do Tesouro Direto de Educação Financeira), nível 2 (8º e 9º anos), para um app usado por alunos de 14 anos, no Brasil. O professor revisa e aprova; nada entra no app sem isso.

- Escreva questões **próprias**. Não copie prova oficial, livro, site nem cursinho.
- Entregue **as 50 de uma vez**, na ordem da tabela da seção 9. Não entregue amostra, não resuma, não escreva "as demais seguem o mesmo padrão".
- Se não couber numa resposta só, pare numa questão **completa**, avise "continua" e siga quando eu pedir, sem repetir nem pular código.

## 2. Entrega

Um arquivo `olitef-lote-2.zip` com um único arquivo `olitef-lote-2.json`: uma **lista JSON** com 50 objetos. Sem comentários no JSON, sem vírgula sobrando, aspas retas (`"`). Sem imagens, sem SVG, sem outros arquivos. Se não puder gerar zip, entregue o JSON num bloco de código, sem texto antes ou depois.

## 3. Como o app aceita cada questão (exemplo completo)

```json
{
 "id": "olitef_q101",
 "prova": "olitef",
 "tema": "consumo",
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
| `prova`, `tema`, `caderno`, `tipo` | sempre `"olitef"`, `"consumo"`, `3` (número, sem aspas) e `"multipla_escolha"` |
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
| Necessidade e desejo | basica | decidir com situações concretas; prioridade com dinheiro limitado |
| Preço por unidade | basica | preço por kg, litro ou unidade; escolher a embalagem mais barata |
| Promoções | basica | “leve 4, pague 3”, segunda unidade com desconto, combo; quando a promoção não compensa |
| À vista ou parcelado | basica | total das parcelas; diferença; entrada mais parcelas; desconto no Pix |
| Compras com várias coisas | basica | total, troco, o que cabe no dinheiro que se tem |
| Publicidade e impulso | basica | técnicas de anúncio (urgência, influenciador, frete grátis com mínimo) e a decisão consciente |
| Comparar lojas e ofertas | basica | frete, taxa de entrega, cupom; preço final em cada loja |
| Direitos do consumidor | basica | nota fiscal, garantia, troca com defeito, arrependimento de compra pela internet (7 dias), etiqueta de preço |
| Assinaturas e pequenos gastos | basica | mensalidade ao longo do ano; plano anual × mensal; assinatura esquecida |
| Consumo responsável | basica | economia de água e energia em reais; consertar, reaproveitar ou comprar de novo |

Figuras que combinam com este tema: tabela de preços, pictograma ou gráfico de colunas.

## 9. As 50 questões (siga a tabela linha por linha)

Dificuldade: 25 fáceis, 15 médias e 20 difíceis. Letra certa: A 10, B 10, C 10, D 20, E 10. Com figura: 20.

| `id` | Assunto | `parte` | `dificuldade` | `correta` | Figura |
| :--- | :--- | :--- | :--- | :-: | :-: |
| `olitef_q101` | Necessidade e desejo | basica | facil | A | não |
| `olitef_q102` | Necessidade e desejo | basica | facil | B | sim |
| `olitef_q103` | Necessidade e desejo | basica | facil | C | não |
| `olitef_q104` | Necessidade e desejo | basica | media | D | sim |
| `olitef_q105` | Necessidade e desejo | basica | dificil | E | não |
| `olitef_q106` | Preço por unidade | basica | facil | C | não |
| `olitef_q107` | Preço por unidade | basica | facil | D | sim |
| `olitef_q108` | Preço por unidade | basica | media | E | não |
| `olitef_q109` | Preço por unidade | basica | media | A | sim |
| `olitef_q110` | Preço por unidade | basica | dificil | B | não |
| `olitef_q111` | Promoções | basica | facil | E | não |
| `olitef_q112` | Promoções | basica | facil | A | sim |
| `olitef_q113` | Promoções | basica | facil | B | não |
| `olitef_q114` | Promoções | basica | media | C | sim |
| `olitef_q115` | Promoções | basica | dificil | D | não |
| `olitef_q116` | À vista ou parcelado | basica | facil | B | não |
| `olitef_q117` | À vista ou parcelado | basica | facil | C | sim |
| `olitef_q118` | À vista ou parcelado | basica | media | D | não |
| `olitef_q119` | À vista ou parcelado | basica | media | E | sim |
| `olitef_q120` | À vista ou parcelado | basica | dificil | A | não |
| `olitef_q121` | Compras com várias coisas | basica | facil | D | não |
| `olitef_q122` | Compras com várias coisas | basica | facil | E | sim |
| `olitef_q123` | Compras com várias coisas | basica | facil | A | não |
| `olitef_q124` | Compras com várias coisas | basica | media | B | sim |
| `olitef_q125` | Compras com várias coisas | basica | dificil | C | não |
| `olitef_q126` | Publicidade e impulso | basica | facil | A | não |
| `olitef_q127` | Publicidade e impulso | basica | facil | B | sim |
| `olitef_q128` | Publicidade e impulso | basica | media | C | não |
| `olitef_q129` | Publicidade e impulso | basica | media | D | sim |
| `olitef_q130` | Publicidade e impulso | basica | dificil | E | não |
| `olitef_q131` | Comparar lojas e ofertas | basica | facil | C | não |
| `olitef_q132` | Comparar lojas e ofertas | basica | facil | D | sim |
| `olitef_q133` | Comparar lojas e ofertas | basica | facil | E | não |
| `olitef_q134` | Comparar lojas e ofertas | basica | media | A | sim |
| `olitef_q135` | Comparar lojas e ofertas | basica | dificil | B | não |
| `olitef_q136` | Direitos do consumidor | basica | facil | E | não |
| `olitef_q137` | Direitos do consumidor | basica | facil | A | sim |
| `olitef_q138` | Direitos do consumidor | basica | media | B | não |
| `olitef_q139` | Direitos do consumidor | basica | media | C | sim |
| `olitef_q140` | Direitos do consumidor | basica | dificil | D | não |
| `olitef_q141` | Assinaturas e pequenos gastos | basica | facil | B | não |
| `olitef_q142` | Assinaturas e pequenos gastos | basica | facil | C | sim |
| `olitef_q143` | Assinaturas e pequenos gastos | basica | facil | D | não |
| `olitef_q144` | Assinaturas e pequenos gastos | basica | media | E | sim |
| `olitef_q145` | Assinaturas e pequenos gastos | basica | dificil | A | não |
| `olitef_q146` | Consumo responsável | basica | facil | D | não |
| `olitef_q147` | Consumo responsável | basica | facil | E | sim |
| `olitef_q148` | Consumo responsável | basica | media | A | não |
| `olitef_q149` | Consumo responsável | basica | media | B | sim |
| `olitef_q150` | Consumo responsável | basica | dificil | C | não |

## 10. Questões deste tema que já existem (não repita a situação, os números nem a pergunta)

- A tabela mostra o mesmo suco em cinco embalagens. Em qual delas o litro sai mais barato?
- Necessidade é o que não dá para deixar de comprar. Desejo é o que gostaríamos de ter. Qual destas compras é uma necessidade?
- Uma loja faz a promoção “leve 4 e pague 3”. Quem leva 4 unidades recebe um desconto de quantos por cento sobre o preço normal?
- Uma televisão custa R$ 1.200,00 à vista ou 12 parcelas de R$ 125,00. Quem compra parcelado paga quantos por cento a mais do que quem paga à vista?
- Caio comprou 3 cadernos de R$ 12,90 e 2 canetas de R$ 2,50. Pagou com uma nota de R$ 50,00. Quanto recebeu de troco?
- Bruna viu um anúncio: “Só hoje! Últimas unidades!”. Ela não precisava do produto, mas ficou com vontade de comprar. Qual é a melhor atitude?
- Um tênis de R$ 160,00 está em promoção por R$ 112,00. De quantos por cento é o desconto?
- Todo mês uma família compra 3 pacotes de arroz e 5 de feijão. A tabela mostra o preço de cada pacote. De quantos por cento foi o aumento do gasto com essa compra?
- Um produto custa R$ 12,00 no pacote de 400 g e R$ 27,00 no pacote de 1 kg da mesma marca. Qual opção tem menor preço por quilograma?
- Um celular custa R$ 1.200,00 à vista. A loja oferece 5% de desconto no Pix ou pagamento em 6 parcelas iguais de R$ 215,00. Qual é a diferença em reais entre pagar parcelado e pagar no Pix?
