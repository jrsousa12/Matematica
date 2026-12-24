# Revisão das fichas do 1º bimestre (`pacote-2026-12-20`)

- **Base analisada:** branch `ccr-ab0b94ca-7p89bs` / `teste`, commit `7b31015f34` (`app 2.26.1`, 24/12/2026)
- **Escopo:** 5 fichas do 1º bimestre em `materiais/lotes/*-pacote-2026-12-20.md` (90 questões no banco; `9N2.4_q089` e `9N2.4_q095` já ficaram de fora na aprovação de 20/12)
- **Resultado geral:** nenhuma questão está fora da habilidade e nenhum gabarito ou conta está errado. Os itens abaixo são correções de texto, ajustes no estilo SAEB e polimento leve.

## Resumo por ficha

| Habilidade | No banco | Alinhamento e gabarito | Veredito |
| :--- | :---: | :--- | :--- |
| `9N1.7` | 12 | Corretos | Aprovar (polimento leve opcional) |
| `9N1.8` | 18 | Corretos | Aprovar (polimento leve opcional) |
| `9N1.9` | 23 | Corretos | Aprovar com ajustes |
| `9N1.11` | 9 | Corretos | Aprovar com ajustes |
| `9N2.4` | 28 | Corretos (sem equações) | Aprovar com ajustes |

## 1. Correções obrigatórias (texto quebrado ou incoerente)

### `9N2.4_q088` (ID definitivo: `9N2.4_q088`)
- **Campo:** `explicacao_erro`
- **Atual:** `9 × 2 = 18 (20).`
- **Sugerido:** `9 × 2 = 18 (menor que 20) e 9 × 3 = 27 (maior que 20).`

### `9N2.4_q077` (ID definitivo: `9N2.4_q077`)
- **Campo:** `explicacao_alternativas` (A, B e D)
- **Atual:**
  - `A`: `3 não confere: 12 ÷ 3 = 4.`
  - `B`: `4 não confere: 12 ÷ 4 = 3.`
  - `D`: `6 não confere: 12 ÷ 6 = 2.`
- **Sugerido:**
  - `A`: `3 é divisor de 12 (12 ÷ 3 = 4).`
  - `B`: `4 é divisor de 12 (12 ÷ 4 = 3).`
  - `D`: `6 é divisor de 12 (12 ÷ 6 = 2).`

### `9N2.4_q086` (ID definitivo: `9N2.4_q086`)
- **Campo:** `explicacao_alternativas` (A, C e D)
- **Atual:**
  - `A`: `3 não confere: 18 ÷ 3 = 6.`
  - `C`: `6 não confere: 18 ÷ 6 = 3.`
  - `D`: `9 não confere: 18 ÷ 9 = 2.`
- **Sugerido:**
  - `A`: `3 divide 18 igualmente (18 ÷ 3 = 6 cadernos por aluno).`
  - `C`: `6 divide 18 igualmente (18 ÷ 6 = 3 cadernos por aluno).`
  - `D`: `9 divide 18 igualmente (18 ÷ 9 = 2 cadernos por aluno).`

### `9N1.9_q090` (ID definitivo: `9N1.9_q088`)
- **Campo:** `enunciado` (questão de múltipla escolha usando verbo de numérica)
- **Atual:** `Na malha (5 × 4), o espaço destacado R representa uma quadra. Escreva a área ocupada pela quadra como número decimal em relação à malha toda.`
- **Sugerido:** `Na malha (5 × 4), o espaço destacado R representa uma quadra. Qual número decimal representa a área ocupada pela quadra em relação à malha toda?`

### `9N2.4_q093` (ID definitivo: `9N2.4_q092`)
- **Campo:** `enunciado` (padronização de questão numérica)
- **Atual:** `A tabela mostra dois comprimentos de fita (em cm). Eles serão cortados em pedaços iguais de maior tamanho possível, sem sobras. Qual será o comprimento de cada pedaço (em cm)?`
- **Sugerido:** acrescentar `Escreva apenas o número.` ao final.

## 2. Ajustes no estilo SAEB / padrão de gosto

### Remover dica de método entre parênteses (`(MMC)` / `(MDC)`)
O aluno deve decidir sozinho se o problema pede MMC ou MDC:

- **`9N2.4_q071` (`9N2.4_q071`):** `...Qual é o intervalo de tempo (MMC) até eles saírem juntos novamente?` → remover `(MMC)`.
- **`9N2.4_q073` (`9N2.4_q073`):** `...Qual é o MAIOR número de cestas possíveis (MDC)?` → remover `(MDC)`.
- **`9N2.4_q097` (`9N2.4_q095`):** `...com o maior número possível de peças por pacote (MDC). Quantos PACOTES serão formados ao todo?` → remover `(MDC)`.
- **`9N2.4_q100` (`9N2.4_q098`):** `...com a MAIOR capacidade inteira possível (MDC), quantos litros terá cada garrafa?` → remover `(MDC)`.

### Remover o valor numérico das alternativas que já vêm da figura
Para garantir que o aluno leia a tabela, o gráfico ou a reta numérica:

- **`9N1.11_q093` (`9N1.11_q093`):** trocar `A (14)`, `B (20)`, `C (24)`, `D (32)` por `A`, `B`, `C`, `D`.
- **`9N1.11_q094` (`9N1.11_q094`):** trocar `C1 (7)`, `C2 (8)`, `C3 (10)`, `C4 (12)` por `C1`, `C2`, `C3`, `C4`.
- **`9N1.11_q096` (`9N1.11_q096`):** trocar `A (9)`, `B (11)`, `C (12)`, `D (14)` por `A`, `B`, `C`, `D`.

### Melhorar explicações de erro genéricas
- **`9N2.4_q097` (`9N2.4_q095`):**
  - `B`: `"Esqueceu parte das peças ao dividir."` → `"Não somou os quocientes das três caixas corretamente (2 + 3 + 5 = 10)."`
  - `D`: `"Errou a soma dos quocientes."` → `"Dividiu as caixas por um divisor comum menor que 12 (como 8) ou somou errado os pacotes."`
- **`9N2.4_q098` (`9N2.4_q096`):**
  - `A`: `"Subestimou a cobertura."` → `"Contou menos lajotas do que o necessário para cobrir as 3 colunas por 2 linhas."`

### Suavizar a expressão robótica `"não confere:"`
- **`9N2.4_q073` (`B`):** `3 não confere: 3 não divide 8.` → `3 não divide 8 sem deixar resto.`
- **`9N2.4_q074` (`A`, `B`):** `2 não confere: 2 não divide 15.` → `2 não divide 15.` / `3 não confere: 3 não divide 10.` → `3 não divide 10.`
- **`9N2.4_q076` (`A`):** `8 min não confere: somou 3 + 5.` → `Somou 3 + 5 em vez de calcular o mínimo múltiplo comum.`
- **`9N2.4_q078` (`C`):** `4 não confere: 4 não divide 18.` → `4 divide 12, mas não divide 18.`
- **`9N2.4_q085` (`B`):** `5 não confere: 5 é o MDC.` → `5 é o MDC de 5 e 10, não o MMC.`
- **`9N2.4_q092` (`C`, `D`):** `3 m não confere: 3 não divide 4.` → `3 m não divide 4 m.` / `4 m não confere: 4 não divide 6.` → `4 m não divide 6 m.`
- **`9N1.11_q095` (`B`, `C`, `D`):** `Linha 2 não confere: 2² × 3 = 12.` → `2² × 3 = 12, não 18.` (e equivalente em `C` e `D`).
- **`9N1.11_q096` (`A`):** `A (9) não confere: 9 = 3 × 3.` → `9 é composto, pois 9 = 3 × 3.`

## 3. Decisão pendente (manter ou trocar)

- **`9N1.9_q094` (ID definitivo: `9N1.9_q092`):** pergunta *"Em qual linha há um ERRO?"* e o gabarito é `A: Nenhuma linha está errada`. Decidir se mantém esse formato ou se troca uma das linhas da tabela por um erro real.

## 4. Polimento leve (opcional)

- **Parênteses duplos em explicações** (`((3/4))`, `((6/8))`, etc.): revisar em:
  - `9N1.7`: `q092`, `q094`, `q095`
  - `9N1.8`: `q072`, `q073`, `q080`, `q091`
  - `9N1.9`: `q072`, `q080`
- **Observação sobre figuras:** as fichas `.md` não embutem os SVGs; esta revisão cobriu texto, contas, alternativas e coerência lógica.

## Resposta pronta para aplicar no repositório

> Aprovadas as 5 fichas do 1º bimestre (`9N1.7`, `9N1.8`, `9N1.9`, `9N1.11` e `9N2.4`) com as correções descritas em `revisao-1bim-pacote-2026-12-20.md`.
