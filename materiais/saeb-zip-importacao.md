# Importação do zip de habilidades SAEB (9º ano) — 11/12/2026

Origem: `materiais/origem-saeb/habilidades_saeb_9ano_completo.zip` (11 arquivos, 20 questões cada, 220 no total).
Origem das questões não informada no arquivo: confirmar antes de aprovar (a fonte está marcada como "publica, a confirmar").

## 1. Comparação com o banco 2027

Comparado com `conteudo-2027/questoes/` e `rascunho/` pelo texto do enunciado (sem sinais e números perdidos).

- **Idênticas ao banco:** 0.
- **Parecidas (mesmo modelo, números diferentes):** 3, todas em 9N1.8 e 9N2.3. Não são repetições; ficam no lote.
- **Novas:** 217. Total: 3 parecidas + 217 novas = 220.

Habilidades que hoje não têm nenhuma questão no banco: 9N1.2, 9N2.4 (e 9N1.1 tem 1). Com o zip, passam a ter 20 cada.

## 2. Rascunhos (nada publicado)

Os lotes foram gravados como rascunho em `conteudo-2027/rascunho/saeb-<habilidade>.json` e fichas em `materiais/lotes/saeb-<habilidade>.md`. O app e o painel não leem o rascunho.

| Habilidade | Aceitas | Recusadas |
| :--- | :---: | :---: |
| 9N1.1 | 20 | 0 |
| 9N1.2 | 20 | 0 |
| 9N1.4 | 19 | 1 |
| 9N1.5 | 20 | 0 |
| 9N1.7 | 18 | 2 |
| 9N1.8 | 17 | 3 |
| 9N1.9 | 17 | 3 |
| 9N1.11 | 20 | 0 |
| 9N2.1 | 20 | 0 |
| 9N2.3 | 17 | 3 |
| 9N2.4 | 20 | 0 |
| **Total** | **209** | **11** |

## 3. As 11 recusadas e o que fazer

**A. Gabarito errado na fonte (corrigir a questão antes de aprovar):**
- 9N1.4, questão 13: pede o maior número "mais próximo de zero" entre −0,8; −34; −0,85 e −45. A resposta marcada (−0,75) não está na lista, e "−34" e "−45" parecem erro de digitação. Precisa ser refeita.

**B. Erro previsto com o mesmo valor da resposta (9 questões):**
Em todas, um dos "erros previstos" é a mesma fração sem simplificar (ex.: 15/20 para 3/4; 18/24 para 3/4; 20/100 para 1/5). O validador recusa porque o valor é igual ao da resposta. Pedagogicamente é um erro comum ("não simplificou"), então a regra pode ser a parte errada.
- 9N1.7: q13 (15/20), q19 (30/8)
- 9N1.8: q5 (15/25), q6 (18/24), q13 (6/10 e 21/35)
- 9N1.9: q6 (20/100), q12 (36/100 e 18/50), q19 (15/99)
- Ação necessária: decidir se a regra fica (e a questão é retirada ou o erro é trocado) ou se o validador aceita "não simplificou" como erro previsto.

**C. Falso positivo do validador (3 questões, respostas corretas):**
- 9N2.3, questões 3, 11 e 17 (porcentagens: 75%, 25%, 28%).
- O validador lê "75%" como fração de 100 (3/4), mas a conta `(30 ÷ 40) × 100` dá 75. Os valores batem; só a leitura do "%" está errada.
- Ação necessária: corrigir a comparação de porcentagens em `ferramentas/ia/receber.mjs` (função `conferirConta`) e reprocessar. Não foi alterado nesta rodada, porque o validador é compartilhado.

## 4. Outros pontos

- Tipos no zip: 132 múltipla escolha, 55 numéricas e 33 verdadeiro/falso. Todos são aceitos pelo formato 2027.
- Campo `conta` manteve-se nas questões em que existe (checagem por programa).
- Dificuldades: 66 fáceis, 99 médias, 55 difíceis.
- O conteúdo não foi alterado pelo conversor, exceto pelo mapeamento de campos (o formato original sem explicação por alternativa foi mantido como veio).
