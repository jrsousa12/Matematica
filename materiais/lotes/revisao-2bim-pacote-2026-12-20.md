# Revisao de texto — 2o bimestre (15 habilidades · 522 questoes)

Consolidacao da revisao de texto das 15 fichas `materiais/lotes/*-pacote-2026-12-20.md` do 2o bimestre, conferidas contra `origin/main` (commit `8e7b4c4`, app 3.1.0).

Orientacao para aplicacao no banco:
- Os arquivos-fonte das questoes ativas ficam em `conteudo-2027/questoes/<habilidade>.json` (usar o **ID definitivo**; o ID da ficha aparece entre parenteses para referencia cruzada).
- Nao ha erro de gabarito no 2o bimestre. Os ajustes cobrem: um denominador incorreto em explicacao de alternativas (`9E1.2_q072`), um enunciado com detalhe de precisao (`9E2.1_q083`), concordancia de genero (`"A afirmacao e verdadeiro/falso"`), um texto corrompido (`9N1.3_q071`), contradicao redacional (`9A1.2_q084`), preposicao duplicada (`9E1.2_q054`), dizimas sem reticencias (`9N1.10` e `9E1.2_q063`), feedbacks genericos (`"erro."`, `"erro de conta."`, `"erro de soma."`, etc.) e a remocao padronizada do prefixo `"<opcao> nao confere: "` em `explicacao_alternativas`.
- Observacoes verificadas diretamente no JSON:
  - Em `9A1.3.json` e `9A1.4.json`, as questoes que citam tabela ou grafico possuem o campo `figura` preenchido; manter essas referencias no enunciado.
  - Em `9A1.2.json`, o texto de `9A1.2_q081` (`explicacao_acerto`) ja esta integro (`'Correto! 1000 − 20t < 400 ⇒ t > 30 min.'`); apenas a ficha markdown havia omitido `< 400 ⇒ t >`.
  - Em `9E1.5.json`, a codificacao de `9E1.5_q081` esta integra (`'Não está na lista.'`).

Total de questoes no banco por habilidade:
- Lote 2A: `9N1.3` (35), `9N1.10` (33; `q041` e `q050` fora), `9N1.6` (35)
- Lote 2B: `9M2.1` (35), `9A2.2` (33; `q019` e `q040` fora), `9A1.4` (35)
- Lote 2C: `9A1.3` (35), `9A1.1` (35), `9A1.2` (35)
- Lote 2D: `9A2.3` (34; `q040` fora), `9N2.2` (35), `9E1.2` (35)
- Lote 2E: `9E2.1` (35), `9E1.5` (35), `9E1.4` (35)
- Total: **522 questoes**.

---

## Lote 2A

### 9N1.3 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9N1.3_q057` (`q022`) | Enunciado | `entre 1 e 4` | `de 1 a 4` | A resposta correta e `1` (precisa incluir o extremo). |
| `9N1.3_q071` (`q036`) | Alt. A `_erro:` | `2² = 4 2.` | `2² = 4 < 5, então √5 > 2.` | Texto corrompido. |
| `9N1.3_q085` (`q050`) | Enunciado | `(como ilustrado por √2 e √8 na tabela)` | *(remover)* | Entrega o contraexemplo no proprio enunciado. |

Prefixo `"<opção> não confere: "` em `_erro:` (limpeza padronizada): `q055` (`q020`), `q061` (`q026`), `q064` (`q029`), `q070` (`q035`), `q071` (`q036`), `q073` (`q038`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`) e `q083` (`q048`).

### 9N1.10 (`q051`–`q083`, 33 questoes; `q041` e `q050` fora)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9N1.10_q062` (`q027`) | Alt. A `_erro:` | `Correta, mas não simplificada.` | `Equivalente, mas não está simplificada.` | Evitar dizer "Correta" no feedback de uma alternativa errada. |

Dizimas sem reticencias `...` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q061` (`q026`), `q064` (`q029`), `q070` (`q035`), `q075` (`q040`) e `q082` (`q048`).

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q070` (`q035`), `q071` (`q036`), `q075` (`q040`), `q076` (`q042`) e `q082` (`q048`).

### 9N1.6 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9N1.6_q055` (`q020`) | Alt. B `_erro:` | `Dividiu o denominador por 2 ao contrário (multiplicou).` | `Multiplicou o denominador por 2 em vez de extrair a raiz quadrada.` | Redacao confusa. |
| `9N1.6_q060` (`q025`) | Alts. A e D `_erro:` | `8% = 2³.` / `32% = 2⁵.` | `8 = 2³ (2⁴ = 16).` / `32 = 2⁵ (2⁴ = 16).` | Simbolo `%` indevido. |
| `9N1.6_q072` (`q037`) | Alts. A, C e D `_erro:` | `2/3/5 não confere: errado.` | `√121 − √49 = 11 − 7 = 4.` | Feedback generico (`"errado."`). |
| `9N1.6_q079` (`q044`) | Alt. D `_erro:` | `(1/2) não confere: errado.` | `(1/2)² = 1/4, e não 9/16.` | Feedback generico (`"errado."`). |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q060` (`q025`), `q061` (`q026`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q081` (`q046`) e `q083` (`q048`).

---

## Lote 2B

### 9M2.1 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9M2.1_q060` (`q025`) | Alt. C (`50 m`) `_erro:` | `Multiplicou errado.` | `Multiplicou 5 × 10 sem converter cm para m.` | Feedback generico. |
| `9M2.1_q072` (`q037`) | Alts. A, C e D `_erro:` | `soma incorreta.` | `A soma dos três dias é 1 200 + 1 500 + 1 300 = 4 000 m = 4 km.` | Feedback generico. |
| `9M2.1_q079` (`q044`) | Alt. A (`500 m²`) `_erro:` | `Errou o fator de conversão.` | `Multiplicou por 10 000 em vez de 1 000 000.` | Feedback generico. |
| `9M2.1_q081` (`q046`) | Alts. A (`28 km/h`) e B (`32 km/h`) `_erro:` | `Erro de multiplicação.` | `10 × 3,6 = 36 km/h.` | Feedback generico. |
| `9M2.1_q080` (`q045`) *(opcional)* | Alt. A (`0,72 L`) `_erro:` | `dividiu errado.` | `0,72 L equivale a apenas 360 s (6 min), não 1 hora.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q052` (`q017`), `q053` (`q018`), `q055` (`q020`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`) e `q083` (`q048`).

### 9A2.2 (`q051`–`q083`, 33 questoes; `q019` e `q040` fora)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A2.2_q053` (`q018`) | `_Erro:` | `A afirmação é verdadeiro (5·0 + 9 = 9).` | `A afirmação é verdadeira (5·0 + 9 = 9).` | Concordancia de genero. |
| `9A2.2_q060` (`q026`) | `_Erro:` | `A afirmação é verdadeiro (4·1 + 6 = 10).` | `A afirmação é verdadeira (4·1 + 6 = 10).` | Concordancia de genero. |
| `9A2.2_q051` (`q016`) *(opcional)* | Alt. C (`15`) `_erro:` | `Calculou 3 + 4 + 8.` | `O valor correto é 3·4 + 5 = 17, não 15.` | O numero `8` nao aparece no enunciado. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q054` (`q020`), `q056` (`q022`), `q059` (`q025`), `q062` (`q028`), `q065` (`q031`), `q067` (`q033`), `q069` (`q035`), `q077` (`q044`), `q079` (`q046`) e `q083` (`q050`).

### 9A1.4 (`q051`–`q085`, 35 questoes)

Nota: 25 questoes de `q051`–`q085` possuem o campo `figura` preenchido em `9A1.4.json`; manter as referencias a tabela/grafico nos enunciados.

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A1.4_q055` (`q020`) | Alt. D (`2x + 4y`) `_erro:` | `2x + 4y não confere: somou errado.` | `Somou o x com 3y em vez de juntar 2x + x = 3x.` | Feedback generico. |
| `9A1.4_q062` (`q027`) | Alt. C (`7`) `_erro:` | `Subtraiu m errado.` | `7m − 1m = 6m, não 7.` | Feedback generico. |
| `9A1.4_q072` (`q037`) | Alt. D (`2x`) `_erro:` | `2x não confere: erro.` | `(x + 2)(x − 2) = x² − 4; o termo +2x cancela com −2x.` | Feedback generico (`"erro."`). |
| `9A1.4_q075` (`q040`) | Alt. A (`2x + 1`) `_erro:` | `Erro no constante.` | `Erro no termo constante: 6 − 1 = 5, não 1.` | Concordancia de genero e explicacao incompleta. |
| `9A1.4_q076` (`q041`) | `_Erro:` | `A afirmação é verdadeiro (Diferença de quadrados: x² − 3² = (x + 3)(x − 3)).` | `A afirmação é verdadeira (diferença de quadrados: x² − 3² = (x + 3)(x − 3)).` | Concordancia de genero. |
| `9A1.4_q080` (`q045`) | Alts. A (`x² − 2`) e D (`2`) `_erro:` | `x² − 2 não confere: erro.` / `2 não confere: erro.` | `Fatorando o numerador: (x + 2)(x − 2)/(x − 2) = x + 2.` | Feedback generico (`"erro."`). |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

---

## Lote 2C

### 9A1.3 (`q051`–`q085`, 35 questoes)

Nota: as questoes que citam tabela/grafico possuem o campo `figura` preenchido em `9A1.3.json`; manter essas referencias.

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A1.3_q053` (`q018`) | Alts. B (`16`) e D (`20`) `_erro:` | `16 não confere: erro.` / `20 não confere: erro.` | `O 4º termo é o dobro de 12: 12 × 2 = 24.` | Feedback generico (`"erro."`). |
| `9A1.3_q060` (`q025`) | Alts. C (`30`) e D (`28`) `_erro:` | `30 não confere: erro.` / `28 não confere: erro.` | `A sequência dobra a cada termo: 16 × 2 = 32.` | Feedback generico (`"erro."`). |
| `9A1.3_q062` (`q027`) | Alts. A (`25`), B (`32`) e C (`35`) `_erro:` | `25 não confere: erro.` / `32 não confere: erro.` / `35 não confere: erro.` | `A sequência soma 10 a cada termo: 20 + 10 = 30.` | Feedback generico (`"erro."`). |
| `9A1.3_q069` (`q034`) | `_Erro:` | `A afirmação é falso (Cada termo é a soma dos dois anteriores: 3 + 5 = 8).` | `A afirmação é falsa (cada termo é a soma dos dois anteriores: 3 + 5 = 8).` | Concordancia de genero. |
| `9A1.3_q072` (`q037`) | Alt. C (`42`) `_erro:` | `42 não confere: erro.` | `7² = 7 × 7 = 49, não 42 (6 × 7).` | Feedback generico (`"erro."`). |
| `9A1.3_q080` (`q045`) | Alts. A (`32`) e D (`44`) `_erro:` | `32 não confere: erro.` / `44 não confere: erro.` | `A borda tem 4·10 − 4 = 36 quadradinhos.` | Feedback generico (`"erro."`). |
| `9A1.3_q081` (`q046`) | Alts. A (`35`), B (`50`) e C (`45`) `_erro:` | `35 não confere: erro de soma.` / `50 não confere: erro de soma.` / `45 não confere: erro de soma.` | `A soma é 2 + 5 + 8 + 11 + 14 = 40.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:` (todas as 21 de multipla escolha): `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

### 9A1.1 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A1.1_q055` (`q020`) | Alt. C (`10`) `_erro:` | `10 não confere: erro de tabuada.` | `10 ÷ 2 = 5, não 6 (6 × 2 = 12).` | Feedback generico. |
| `9A1.1_q061` (`q026`) | Alts. A (`10`) e B (`14`) `_erro:` | `10 não confere: erro de conta.` / `14 não confere: erro de conta.` | `10 + 8 = 18, não 20.` / `14 + 8 = 22, não 20.` | Feedback generico. |
| `9A1.1_q063` (`q028`) | Alt. B (`13`) `_erro:` | `13 não confere: erro de conta.` | `13 − 7 = 6, não 10.` | Feedback generico. |
| `9A1.1_q068` (`q033`) | `_Erro:` | `A afirmação é verdadeiro (0 ÷ 2 = 0).` | `A afirmação é verdadeira (0 ÷ 2 = 0).` | Concordancia de genero. |
| `9A1.1_q069` (`q034`) | `_Erro:` | `A afirmação é falso (x = −5 + 3 = −2 (não 2)).` | `A afirmação é falsa (x = −5 + 3 = −2, não 2).` | Concordancia de genero e parenteses aninhados. |
| `9A1.1_q070` (`q035`) | Alts. A (`8`) e B (`−8`) `_erro:` | `8 não confere: erro.` / `−8 não confere: erro.` | `−2·8 = −16 e −2·(−8) = 16; o correto é x = 10 ÷ (−2) = −5.` | Feedback generico (`"erro."`). |
| `9A1.1_q073` (`q038`) | Alts. A (`2`), B (`−2`) e D (`4`) `_erro:` | `2 não confere: erro de sinal.` / `−2 não confere: erro de sinal.` / `4 não confere: erro de sinal.` | `4x − 2x = −2 − 6 ⇒ 2x = −8 ⇒ x = −4.` | Feedback generico. |
| `9A1.1_q079` (`q044`) | Alts. C (`5`) e D (`7`) `_erro:` | `5 não confere: erro.` / `7 não confere: erro.` | `5/8 e 7/8 não equivalem a 3/4 (6/8 = 3/4).` | Feedback generico (`"erro."`). |

Prefixo `"<opção> não confere: "` em `_erro:` (todas as 21 de multipla escolha): `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

### 9A1.2 (`q051`–`q085`, 35 questoes)

Nota: em `9A1.2.json`, `9A1.2_q081` (`explicacao_acerto`) ja esta integro (`Correto! 1000 − 20t < 400 ⇒ t > 30 min.`).

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A1.2_q054` (`q019`) | Alt. A (`2x + y = 20 e x = 4`) `_erro:` | `Equações incorretas.` | `2x + y não representa a soma simples, e x = 4 não é a diferença entre x e y.` | Feedback generico. |
| `9A1.2_q071` (`q036`) | Alts. B, C e D `_erro:` | `Não bate com a tabela.` / `2c + 2l = 22 e c + l = 14 não confere: não bate.` / `c + l = 36 e c = l não confere: não bate.` | `Os coeficientes não correspondem às quantidades da compra 1 (2c + l = 22) e da compra 2 (c + 2l = 14).` | Feedback generico. |
| `9A1.2_q075` (`q040`) | Alt. A (`80 − 60 = 50`) `_erro:` | `80 − 60 = 50 não confere: incompleta.` | `Falta a variável x e a expressão não iguala os custos dos dois planos.` | Feedback pouco especifico. |
| `9A1.2_q084` (`q049`) | Enunciado | `Quantas vendas mínimas (x) ele precisa fazer para ganhar exatamente R$ 2 000?` | `Quantas vendas (x) ele precisa fazer para ganhar exatamente R$ 2 000?` | `"mínimas"` conflita com `"exatamente"` em uma equacao. |
| `9A1.2_q069` (`q034`) *(opcional)* | Enunciado | `tem apenas uma única solução real.` | `tem uma única solução real.` | Pleonasmo. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

---

## Lote 2D

### 9A2.3 (`q051`–`q084`, 34 questoes; `q040` fora)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9A2.3_q063` (`q028`) | Alt. C (`R$ 55`) `_erro:` | `Errou a multiplicação.` | `3·10 + 4·5 = 30 + 20 = R$ 50, não R$ 55.` | Feedback generico. |
| `9A2.3_q065` (`q030`) | `_Erro:` | `A afirmação é verdadeiro (2x = 15 → x = 7,5).` | `A afirmação é verdadeira (2x = 15 → x = 7,5).` | Concordancia de genero. |
| `9A2.3_q078` (`q044`) | Alt. B (`10`) `_erro:` | `10 não confere: soma incorreta.` | `x = 4 e y = 2; logo x + y = 6, não 10.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q058` (`q023`), `q060` (`q025`), `q063` (`q028`), `q066` (`q031`), `q068` (`q033`), `q072` (`q037`), `q076` (`q042`), `q078` (`q044`), `q080` (`q046`) e `q084` (`q050`).

### 9N2.2 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9N2.2_q051` (`q016`) | Alt. B (`8`) `_erro:` | `Erro de multiplicação.` | `4 × 3 = 12, não 8.` | Feedback generico. |
| `9N2.2_q052` (`q017`) | Alt. C (`10`) `_erro:` | `Erro de multiplicação.` | `4 × 3 = 12, não 10.` | Feedback generico. |
| `9N2.2_q053` (`q018`) | Alt. B (`8`) `_erro:` | `8 não confere: erro de cálculo.` | `2 × 3 = 6, não 8.` | Feedback generico. |
| `9N2.2_q054` (`q019`) | Alts. B (`10`) e C (`8`) `_erro:` | `10 não confere: erro de contagem.` / `8 não confere: erro de contagem.` | `3 × 2 = 6 quadradinhos.` | Feedback generico. |
| `9N2.2_q055` (`q020`) | Alts. B (`12`) e D (`18`) `_erro:` | `12 não confere: erro de tabuada.` / `18 não confere: erro de tabuada.` | `3 × 5 = 15 pizzas.` | Feedback generico. |
| `9N2.2_q063` (`q028`) | Alt. C (`12`) `_erro:` | `Erro de multiplicação.` | `5 × 2 = 10 formas, não 12.` | Feedback generico. |
| `9N2.2_q064` (`q029`) | Alt. C (`10`) `_erro:` | `10 não confere: erro de cálculo.` | `6 × 2 = 12 resultados, não 10.` | Feedback generico. |
| `9N2.2_q070` (`q035`) | Alt. C (`12`) `_erro:` | `12 não confere: erro de cálculo.` | `2 × 2 × 2 = 8 pratos, não 12.` | Feedback generico. |
| `9N2.2_q071` (`q036`) | Alt. B (`18`) `_erro:` | `Erro de multiplicação.` | `3 × 2 × 4 = 24 configurações, não 18.` | Feedback generico. |
| `9N2.2_q073` (`q038`) | Alt. B (`24`) `_erro:` | `24 não confere: erro de cálculo.` | `2 × 3 × 5 = 30 trios, não 24.` | Feedback generico. |
| `9N2.2_q075` (`q040`) | Alt. C (`18`) `_erro:` | `Erro de multiplicação.` | `3 × 2 × 4 = 24 rotas, não 18.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

### 9E1.2 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9E1.2_q052` (`q017`) | Alt. C (`25%`) `_erro:` | `Erro de subtração.` | `100% − 70% = 30%, não 25%.` | Feedback generico. |
| `9E1.2_q054` (`q019`) | Alts. A e C | `em um número negativo` / `no maior valor` | `um número negativo` / `o maior valor` | Preposicao duplicada com `"começar em:"`. |
| `9E1.2_q063` (`q028`) | Alt. C (`120°`) `_erro:` | `120° não confere: 33,3%.` | `120° corresponde a 33,3...% (1/3), não 25%.` | Dizima periodica sem reticencias. |
| `9E1.2_q065` (`q030`) | Alt. B (`15%`) `_erro:` | `15% não confere: erro de conta.` | `5 ÷ 25 = 0,20 = 20%, não 15%.` | Feedback generico. |
| `9E1.2_q072` (`q037`) | Alts. A (`20%`), C (`30%`) e D (`40%`) `_erro:` | `10/50` / `15/50` / `20/50` | `20% seria 8/40.` / `30% seria 12/40.` / `40% seria 16/40.` | Denominador incorreto: o total da questao e `40`, nao `50`. |
| `9E1.2_q073` (`q038`) | Alts. B (`25`) e D (`45`) `_erro:` | `25 não confere: erro de conta.` / `45 não confere: erro de conta.` | `15% de 200 = 0,15 × 200 = 30.` | Feedback generico. |
| `9E1.2_q076` (`q041`) | `_Erro:` | `A afirmação é verdadeiro (Maior (35) − menor (15) = 20).` | `A afirmação é verdadeira (maior: 35; menor: 15; diferença: 20).` | Concordancia de genero e parenteses aninhados. |
| `9E1.2_q080` (`q045`) | Alt. A (`20`) `_erro:` | `20 não confere: erro de fração.` | `25% = 1/4, e 120 ÷ 4 = 30, não 20.` | Feedback generico. |
| `9E1.2_q083` (`q048`) | Alts. B (`65%`) e D (`80%`) `_erro:` | `65% não confere: erro de soma.` / `80% não confere: erro de soma.` | `20% + 30% + 25% = 75%.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q052` (`q017`), `q053` (`q018`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

---

## Lote 2E

### 9E2.1 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9E2.1_q083` (`q048`) | Enunciado | `A partir de quantos folhetos a Gráfica B fica mais barata que a A?` | `A partir de quantos folhetos a Gráfica B empata com a A (e passa a ficar mais barata acima disso)?` | Em `100` folhetos ha empate (`R$ 200`); B fica mais barata a partir de `101`. |
| `9E2.1_q060` (`q025`) | `_Erro:` | `A resposta correta é Luz (Água = R$ 80 e Luz = R$ 160 (exatamente o dobro)).` | `A resposta correta é Luz (Água = R$ 80 e Luz = R$ 160, exatamente o dobro).` | Parenteses aninhados. |
| `9E2.1_q052` (`q017`) | Alts. A, C e D `_erro:` | `erro de soma.` / `Erro de multiplicação.` | `2 × R$ 10 + R$ 4 = R$ 24.` | Feedback generico. |
| `9E2.1_q053` (`q018`) | Alts. A, B e D `_erro:` | `erro de leitura.` | `O setor Natação representa 20% de 100 = 20 alunos.` | Feedback generico. |
| `9E2.1_q054` (`q019`) | Alts. B (`50`) e C (`70`) `_erro:` | `erro de soma.` | `O total é 15 + 15 + 12 + 18 = 60 alunos.` | Feedback generico. |
| `9E2.1_q055` (`q020`) | Alts. B, C e D `_erro:` | `Erro de subtração.` | `45 − 30 = 15 unidades.` | Feedback generico. |
| `9E2.1_q061` (`q026`) | Alts. A (`15`) e B (`35`) `_erro:` | `Erro de subtração.` | `120 − 95 = 25 itens.` | Feedback generico. |
| `9E2.1_q064` (`q029`) | Alt. D (`Queda de 10 por mês`) `_erro:` | `Queda de 10 por mês não confere: falso.` | `Os valores sobem de 10 para 15 e 20 (+5 por mês).` | Feedback generico (`"falso."`). |
| `9E2.1_q065` (`q030`) | Alt. B (`R$ 100`) `_erro:` | `R$ 100 não confere: erro de soma.` | `40 + 2 × 20 = R$ 80, não R$ 100.` | Feedback generico. |
| `9E2.1_q070` (`q035`) | Alts. B (`55%`) e C (`65%`) `_erro:` | `erro de conta.` | `18 ÷ 30 = 0,60 = 60%.` | Feedback generico. |
| `9E2.1_q072` (`q037`) | Alts. C (`30%`) e D (`50%`) `_erro:` | `erro de fração.` / `erro de cálculo.` | `Aumento de 10 sobre 40: 10 ÷ 40 = 25%.` | Feedback generico. |
| `9E2.1_q075` (`q040`) | Alts. B e C `_erro:` | `erro de soma.` | `R$ 1 000 + R$ 600 = R$ 1 600.` | Feedback generico. |
| `9E2.1_q077` (`q042`) | Alts. B (`R$ 20`) e C (`R$ 16`) `_erro:` | `Erro de multiplicação.` / `erro de soma.` | `30 kWh × R$ 0,80 = R$ 24.` | Feedback generico. |
| `9E2.1_q079` (`q044`) | Alts. C (`R$ 27`) e D (`R$ 32`) `_erro:` | `erro de soma.` / `erro de conta.` | `5 + 3 × 8 = 5 + 24 = R$ 29.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q060` (`q025`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

### 9E1.5 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9E1.5_q060` (`q025`) | Alt. A (`30`) `_erro:` | `30 não confere: falta dividir.` | `30 é apenas o último mês (ou 10 + 20); a soma dos três é 60.` | O enunciado pede a soma, nao a divisao. |
| `9E1.5_q060` (`q025`) | Alts. C (`50`) e D (`90`) `_erro:` | `erro de soma.` | `10 + 20 + 30 = 60.` | Feedback generico. |
| `9E1.5_q051` (`q016`) | Alts. B (`6`) e C (`8`) `_erro:` | `erro de divisão.` / `erro de soma.` | `(6 + 7 + 8) ÷ 3 = 21 ÷ 3 = 7.` | Feedback generico. |
| `9E1.5_q052` (`q017`) | Alts. A (`8`), C (`9`) e D (`11`) `_erro:` | `erro de soma.` / `erro de divisão.` | `(8 + 12 + 6 + 14) ÷ 4 = 40 ÷ 4 = 10.` | Feedback generico. |
| `9E1.5_q055` (`q020`) | Alts. B (`20 °C`) e C (`22 °C`) `_erro:` | `erro de soma.` / `erro de divisão.` | `(18 + 24) ÷ 2 = 42 ÷ 2 = 21 °C.` | Feedback generico. |
| `9E1.5_q061` (`q026`) | Alts. A (`5`) e B (`7`) `_erro:` | `erro de soma.` / `erro de divisão.` | `(4 + 6 + 8) ÷ 3 = 18 ÷ 3 = 6.` | Feedback generico. |
| `9E1.5_q064` (`q029`) | Alts. A (`6`), C (`6,5`) e D (`7,5`) `_erro:` | `erro de soma.` / `erro de divisão.` | `(5 + 9) ÷ 2 = 14 ÷ 2 = 7.` | Feedback generico. |
| `9E1.5_q065` (`q030`) | Alts. A (`20`), B (`30`) e D (`35`) `_erro:` | `erro de soma.` / `erro de divisão.` | `(10 + 20 + 30 + 40) ÷ 4 = 100 ÷ 4 = 25.` | Feedback generico. |
| `9E1.5_q071` (`q036`) | Alt. B (`6,8`) `_erro:` | `6,8 não confere: erro de conta.` | `(6×2 + 8×3) ÷ 5 = 36 ÷ 5 = 7,2.` | Feedback generico. |
| `9E1.5_q075` (`q040`) | Alts. B (`R$ 3 000`) e C (`R$ 2 800`) `_erro:` | `erro de divisão.` / `erro de soma.` | `12 000 ÷ 5 = R$ 2 400.` | Feedback generico. |
| `9E1.5_q077` (`q042`) | Alts. B (`1,2`), C (`1,8`) e D (`2,0`) `_erro:` | `erro de soma.` / `erro de divisão.` | `Soma = 15; média = 15 ÷ 10 = 1,5.` | Feedback generico. |
| `9E1.5_q080` (`q045`) | Alts. A (`6,5`), B (`6,8`) e D (`7,4`) `_erro:` | `erro de peso.` / `erro de conta.` | `(5×1 + 7×2 + 8×2) ÷ 5 = 35 ÷ 5 = 7,0.` | Feedback generico. |
| `9E1.5_q083` (`q048`) | Alts. B (`16`), C (`20`) e D (`22`) `_erro:` | `Soma total errada.` | `Soma total = 60; 60 − (12 + 15 + 15) = 18.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:` (todas as 21 de multipla escolha): `q051` (`q016`), `q052` (`q017`), `q053` (`q018`), `q054` (`q019`), `q055` (`q020`), `q060` (`q025`), `q061` (`q026`), `q062` (`q027`), `q063` (`q028`), `q064` (`q029`), `q065` (`q030`), `q070` (`q035`), `q071` (`q036`), `q072` (`q037`), `q073` (`q038`), `q075` (`q040`), `q077` (`q042`), `q079` (`q044`), `q080` (`q045`), `q081` (`q046`) e `q083` (`q048`).

### 9E1.4 (`q051`–`q085`, 35 questoes)

| ID definitivo (ficha) | Parte | Texto atual | Texto proposto | Motivo |
|---|---|---|---|---|
| `9E1.4_q052` (`q017`) | Alts. A (`4 °C`), C (`8 °C`) e D (`10 °C`) `_erro:` | `Erro de subtração.` | `30 − 24 = 6 °C.` | Feedback generico. |
| `9E1.4_q079` (`q044`) | Alt. C (`Porque 10 é maior que 15`) `_erro:` | `Porque 10 é maior que 15 não confere: falso.` | `10 é menor que 15; o tempo alto (15 s) é que eleva a média.` | Feedback generico (`"falso."`). |
| `9E1.4_q081` (`q046`) | Alts. A (`4,5`), B (`6,5`) e C (`5,0`) `_erro:` | `erro de soma.` / `erro de divisão.` | `Nova soma: 28 + 2 = 30; nova média: 30 ÷ 5 = 6,0.` | Feedback generico. |

Prefixo `"<opção> não confere: "` em `_erro:`: `q053` (`q018`), `q054` (`q019`), `q061` (`q026`), `q070` (`q035`), `q077` (`q042`), `q079` (`q044`) e `q081` (`q046`).

---

## Prompt sugerido para o Claude Code

```text
Aplique as correções de texto listadas em revisao-2bim.md nos arquivos JSON em
conteudo-2027/questoes/<habilidade>.json (usando os IDs definitivos de cada tabela).
Inclua também a limpeza padronizada do prefixo "<opção> não confere: " em
explicacao_alternativas nas questões listadas (capitalizando a primeira letra do
texto restante quando necessário) e mantenha as referências a tabela/gráfico onde o
campo figura existe. Depois, rode a validação do repositório e me mostre o resumo
das alterações feitas.
```
