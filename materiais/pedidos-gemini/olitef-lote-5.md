# Pedido ao Gemini: OLITEF, lote 5 de 5 (Tesouro Direto, riscos e golpes), 50 questões

Gerado em 30/12/2026. Copie este arquivo inteiro para uma conversa nova do Gemini. **Um lote por conversa.** Arquivo de entrega: `olitef-lote-5.zip`.

## 1. Seu trabalho

Você vai escrever **50 questões** de educação financeira no estilo da OLITEF (Olimpíada do Tesouro Direto de Educação Financeira), nível 2 (8º e 9º anos), para um app usado por alunos de 14 anos, no Brasil. O professor revisa e aprova; nada entra no app sem isso.

- Escreva questões **próprias**. Não copie prova oficial, livro, site nem cursinho.
- Entregue **as 50 de uma vez**, na ordem da tabela da seção 9. Não entregue amostra, não resuma, não escreva "as demais seguem o mesmo padrão".
- Se não couber numa resposta só, pare numa questão **completa**, avise "continua" e siga quando eu pedir, sem repetir nem pular código.

## 2. Entrega

Um arquivo `olitef-lote-5.zip` com um único arquivo `olitef-lote-5.json`: uma **lista JSON** com 50 objetos. Sem comentários no JSON, sem vírgula sobrando, aspas retas (`"`). Sem imagens, sem SVG, sem outros arquivos. Se não puder gerar zip, entregue o JSON num bloco de código, sem texto antes ou depois.

## 3. Como o app aceita cada questão (exemplo completo)

```json
{
 "id": "olitef_q251",
 "prova": "olitef",
 "tema": "riscos",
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
| `prova`, `tema`, `caderno`, `tipo` | sempre `"olitef"`, `"riscos"`, `3` (número, sem aspas) e `"multipla_escolha"` |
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
| Título público | fixa | é emprestar dinheiro ao governo; quem pode investir; o que se recebe |
| Tesouro Selic | fixa | acompanha a Selic; oscila pouco; reserva de emergência |
| Tesouro Prefixado | fixa | taxa combinada na compra; valor no vencimento; cálculo de 2 anos |
| Tesouro IPCA+ | fixa | inflação mais uma taxa fixa; proteger o poder de compra; cálculo aproximado dado no enunciado |
| Vender antes do vencimento | fixa | o preço oscila; ganhar menos ou perder; casar prazo e objetivo |
| Objetivos longos | fixa | aposentadoria e estudos (Tesouro RendA+ e Educa+ em ideias gerais); prazo |
| Risco e retorno | variavel | mais retorno possível pede mais risco; desconfiar de garantia |
| Golpes de investimento | variavel | pirâmide, promessa de lucro certo, pressa, indicação de influenciador |
| Golpes no celular | variavel | falsa central, link falso, pedido de senha ou Pix; o que fazer |
| Perfil do investidor | variavel | quanto risco a pessoa aceita; prazo; situações de escolha |

Figuras que combinam com este tema: tabela de títulos com prazo e taxa, ou gráfico de linhas do preço de um título.

## 9. As 50 questões (siga a tabela linha por linha)

Dificuldade: 25 fáceis, 15 médias e 20 difíceis. Letra certa: A 10, B 10, C 10, D 20, E 10. Com figura: 20.

| `id` | Assunto | `parte` | `dificuldade` | `correta` | Figura |
| :--- | :--- | :--- | :--- | :-: | :-: |
| `olitef_q251` | Título público | fixa | facil | A | não |
| `olitef_q252` | Título público | fixa | facil | B | sim |
| `olitef_q253` | Título público | fixa | facil | C | não |
| `olitef_q254` | Título público | fixa | media | D | sim |
| `olitef_q255` | Título público | fixa | dificil | E | não |
| `olitef_q256` | Tesouro Selic | fixa | facil | C | não |
| `olitef_q257` | Tesouro Selic | fixa | facil | D | sim |
| `olitef_q258` | Tesouro Selic | fixa | media | E | não |
| `olitef_q259` | Tesouro Selic | fixa | media | A | sim |
| `olitef_q260` | Tesouro Selic | fixa | dificil | B | não |
| `olitef_q261` | Tesouro Prefixado | fixa | facil | E | não |
| `olitef_q262` | Tesouro Prefixado | fixa | facil | A | sim |
| `olitef_q263` | Tesouro Prefixado | fixa | facil | B | não |
| `olitef_q264` | Tesouro Prefixado | fixa | media | C | sim |
| `olitef_q265` | Tesouro Prefixado | fixa | dificil | D | não |
| `olitef_q266` | Tesouro IPCA+ | fixa | facil | B | não |
| `olitef_q267` | Tesouro IPCA+ | fixa | facil | C | sim |
| `olitef_q268` | Tesouro IPCA+ | fixa | media | D | não |
| `olitef_q269` | Tesouro IPCA+ | fixa | media | E | sim |
| `olitef_q270` | Tesouro IPCA+ | fixa | dificil | A | não |
| `olitef_q271` | Vender antes do vencimento | fixa | facil | D | não |
| `olitef_q272` | Vender antes do vencimento | fixa | facil | E | sim |
| `olitef_q273` | Vender antes do vencimento | fixa | facil | A | não |
| `olitef_q274` | Vender antes do vencimento | fixa | media | B | sim |
| `olitef_q275` | Vender antes do vencimento | fixa | dificil | C | não |
| `olitef_q276` | Objetivos longos | fixa | facil | A | não |
| `olitef_q277` | Objetivos longos | fixa | facil | B | sim |
| `olitef_q278` | Objetivos longos | fixa | media | C | não |
| `olitef_q279` | Objetivos longos | fixa | media | D | sim |
| `olitef_q280` | Objetivos longos | fixa | dificil | E | não |
| `olitef_q281` | Risco e retorno | variavel | facil | C | não |
| `olitef_q282` | Risco e retorno | variavel | facil | D | sim |
| `olitef_q283` | Risco e retorno | variavel | facil | E | não |
| `olitef_q284` | Risco e retorno | variavel | media | A | sim |
| `olitef_q285` | Risco e retorno | variavel | dificil | B | não |
| `olitef_q286` | Golpes de investimento | variavel | facil | E | não |
| `olitef_q287` | Golpes de investimento | variavel | facil | A | sim |
| `olitef_q288` | Golpes de investimento | variavel | media | B | não |
| `olitef_q289` | Golpes de investimento | variavel | media | C | sim |
| `olitef_q290` | Golpes de investimento | variavel | dificil | D | não |
| `olitef_q291` | Golpes no celular | variavel | facil | B | não |
| `olitef_q292` | Golpes no celular | variavel | facil | C | sim |
| `olitef_q293` | Golpes no celular | variavel | facil | D | não |
| `olitef_q294` | Golpes no celular | variavel | media | E | sim |
| `olitef_q295` | Golpes no celular | variavel | dificil | A | não |
| `olitef_q296` | Perfil do investidor | variavel | facil | D | não |
| `olitef_q297` | Perfil do investidor | variavel | facil | E | sim |
| `olitef_q298` | Perfil do investidor | variavel | media | A | não |
| `olitef_q299` | Perfil do investidor | variavel | media | B | sim |
| `olitef_q300` | Perfil do investidor | variavel | dificil | C | não |

## 10. Questões deste tema que já existem (não repita a situação, os números nem a pergunta)

- Quem compra um título no Tesouro Direto está fazendo o quê?
- Carla quer guardar dinheiro por muitos anos e ter certeza de que ele vai render mais do que o aumento dos preços, se ela esperar até o vencimento. Qual opção combina com esse objetivo?
- Um título comprado por R$ 1.000,00 paga R$ 1.254,40 depois de 2 anos. A taxa é a mesma nos dois anos, com juros compostos. Qual é a taxa de cada ano?
- Um vídeo na internet diz: “Compre esta ação, ela vai subir com certeza!”. O que é certo pensar sobre isso?
- Chega uma mensagem que parece ser do seu banco: “Sua conta será bloqueada! Responda com a sua senha”. O que fazer?
- Uma família quer guardar a reserva de emergência no Tesouro Direto. O dinheiro pode ser necessário a qualquer momento. Qual título combina mais com isso?
- Num golpe de pirâmide, 5 pessoas entram no 1º mês. A cada mês, cada pessoa que acabou de entrar precisa trazer outras 5. Se todos os que entram moram numa cidade de 10.000 habitantes, em que mês começa a faltar gente? (Considere que ninguém entra mais de uma vez.)
- Rui comprou 10 ações por R$ 20,00 cada uma. O preço caiu e ele vendeu todas por R$ 17,00 cada. Qual foi o prejuízo dele?
- O que significa diversificar os investimentos?
- Em geral, no mercado financeiro, qual é a relação esperada entre risco e retorno potencial?
