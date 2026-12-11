# Plano da Fase 4: simulados (validado em 11/12/2026)

**Validado pelo professor em 11/12/2026: as 8 recomendações da seção 3 foram aceitas.**

Base: `planejamento-2027.md` (seções 1, 2 e 4), `plano-fase3.md` e `schema-2.0.md` (sessões `mini_simulado` e `simulado_codigo`).

**O que a Fase 4 entrega:** dois jeitos de fazer simulado no app do aluno, sem servidor:

- **Mini-simulado da semana:** 10 questões misturando as habilidades já liberadas, uma vez por semana, opcional (depois da missão).
- **Simulado por código:** o professor gera um código curto (ex.: `S-7QK2-M9PA`); cada aluno digita e o app monta **a mesma prova para todos**.
  O **simulado bimestral** é um simulado por código com todas as habilidades do bimestre.

O SAEB completo continua para o futuro. A tela do painel que monta o código fica na Fase 5; até lá, um script gera o código.

## 1. O que já existe e será reaproveitado

- Missão pré-montada e retomada a cada resposta (`missao.js`, `sessao.js`, `sessao-fim.js`).
- Fluxo **sem correção na hora** da diagnóstica (`ui/pratica.js`): o simulado usa o mesmo caminho.
- Código curto da liberação (`liberacao.js`: alfabeto de 32 símbolos sem 0, 1, I e O, com conferência de digitação).
- Exportação 2.0: o tipo de sessão `mini_simulado` e `simulado_codigo` e o campo `codigo` já existem; o painel já os valida.

## 2. Partes (uma por vez, cada uma revisável)

| Parte | O que entrega | Como se confere |
| :--- | :--- | :--- |
| 4a | **Montar o mini-simulado** (função pura): 10 questões das habilidades liberadas, repartidas entre elas, fácil → difícil, preferindo as nunca vistas; uma vez por semana (segunda a domingo) | testes |
| 4b | **Código do simulado** (funções puras): criar e ler o código (bimestre, habilidades escolhidas, quantidade, semente, conferência); montar a prova igual em todo celular; script `ferramentas/gerar-codigo-simulado.mjs` para o professor até a Fase 5 | testes |
| 4c | **Telas:** cartões "Mini-simulado da semana" e "Simulado com código" na tela inicial; questões sem correção na hora; tela de resultado (acertos por habilidade e revisão das erradas com a explicação) | E2E + fotos claro/escuro |
| 4d | **Exportação e fechamento:** sessão com tipo e código no arquivo 2.0, restaurar em outro celular, E2E e modo avião refeitos, `verificar.mjs` verde, versão nova | E2E + offline + celular |

Cada parte que mexe no app sobe `content_version` e `VERSAO` do `sw.js`. O professor testa no celular ao fim de 4c e 4d.

## 3. Regras para o professor decidir (com recomendação)

1. **Correção:** no simulado o aluno **só vê o resultado no fim** (como numa prova), com a revisão das erradas e a explicação.
   Recomendo **sim**.
2. **Tempo:** **sem cronômetro**; o app só grava o tempo de cada questão (como hoje). Cronômetro fica para o SAEB completo.
   Recomendo **sim**.
3. **Conta para o domínio e a revisão espaçada?** **Sim:** as respostas do simulado entram no domínio da habilidade e as erradas
   voltam na revisão (origem `simulado`). Recomendo **sim** (é treino de verdade e mostra lacunas).
4. **Recompensa:** XP de cada acerto como na missão, mais **+20 XP e +10 moedas ao concluir**; **não vale o streak** (só a missão vale).
   Recomendo **sim**.
5. **Simulado bimestral = simulado por código** com o bimestre inteiro (sugestão: 20 questões), liberado quando o professor
   passar o código para a turma. Assim ele faz na data que quiser, todos ao mesmo tempo, e o arquivo 2.0 não muda.
   Recomendo **sim** (alternativa: abrir sozinho nas 2 últimas semanas do bimestre, o que depende do calendário 2027 que ainda não temos).
6. **O que o código guarda:** **um bimestre**, quais habilidades dele (qualquer combinação), quantidade (5 a 40, de 5 em 5) e
   uma semente; resultado: 8 símbolos, `S-XXXX-XXXX`. Misturar habilidades de bimestres diferentes no mesmo código fica de fora.
   Recomendo **sim** (código curto o bastante para escrever no quadro).
7. **Mesma prova para todos:** o código monta as questões só a partir do conteúdo, não do histórico do aluno. Se um celular estiver
   com conteúdo mais velho, a prova pode sair diferente; o app mostra o aviso "atualize o app com internet antes do simulado" quando
   faltar habilidade do código, e o arquivo guarda a versão do conteúdo. Questões da diagnóstica nunca entram. Recomendo **sim**.
8. **Refazer:** cada código vale **uma vez** por aluno (ao digitar de novo, mostra o resultado já feito). O mini-simulado, uma vez
   por semana. Simulado começado e não terminado continua de onde parou, como a missão (só uma sessão aberta por vez).
   Recomendo **sim**.

## 4. Fora desta fase

- Tela do painel para montar o código, ver resultados do simulado por aluno e por habilidade: **Fase 5**.
- Simulado SAEB completo (2 blocos de 13 itens, com tempo): organização futura.
