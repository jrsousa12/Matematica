# Revisão dos jogos e textos curtos do app (Fase 2 do plano de revisão, 17/12/2026)

Auditados item por item, com as contas refeitas: `glossario.json` (39 termos), `curiosidades.json` (22),
`cartas.json` (15) e os 6 `jogos-*.json` (classifique 46 itens, decida 44, memória 32 pares, mitos 50, pistas 14,
reta 11 itens). Na reta, as 11 ordens foram conferidas pelos valores: nenhuma tem empate.

**Nada foi mudado nos arquivos do app.** As notas "aguardando revisão" continuam até o "de acordo" do professor.
Cada achado tem um número; basta responder "aprovo 1, 2, 4..." para eu aplicar. Severidade: **alta** (erro de
matemática ou resposta injusta), **média** (texto que pode ensinar errado ou confundir), **baixa** (ajuste de redação).

## 1. Achados

| Nº | Arquivo e item | Sev. | Problema | Antes → depois (sugestão) |
| :-: | :--- | :-: | :--- | :--- |
| 1 | glossário, "oposto" | média | "o que tem o mesmo valor sem o sinal" está errado: o oposto troca o sinal (o de −5 é 5, que tem sinal). | "O oposto de um número é o que tem o mesmo valor sem o sinal, do outro lado do zero na reta. Somando os dois, dá zero." → "O oposto de um número fica à mesma distância do zero, do outro lado da reta: é o número com o sinal trocado. Somando os dois, dá zero. O oposto de 0 é o próprio 0." |
| 2 | glossário, "variável" | média | A definição é de variável, mas o exemplo fala de incógnita (outro termo). | Exemplo "Em 2x + 1 = 9, a letra x é a incógnita." → "Em y = 2x + 1, x e y são variáveis: quando x muda, y também muda." |
| 3 | glossário, "número inteiro" | baixa | "os negativos" inclui −1/2, que não é inteiro. | "os naturais, o zero e os negativos" → "os naturais (0, 1, 2, ...) e os seus opostos (−1, −2, −3, ...)" |
| 4 | glossário, "raiz quadrada" | baixa | "de um número positivo" deixa de fora o zero (√0 = 0). | "de um número positivo é o número positivo" → "de um número positivo ou zero é o número não negativo" |
| 5 | Pitágoras em 3 lugares | média | Letras trocadas entre as telas: lição 9G2.4 e glossário usam **a² = b² + c²** (a é a hipotenusa); o jogo "Qual é?" (item "retangulo") e a carta de Pitágoras usam **a² + b² = c²** (c é a hipotenusa). O aluno pode achar que são fórmulas diferentes. | Padronizar como na lição: pistas "Comigo vale o teorema de Pitágoras: a² + b² = c²." → "Comigo vale o teorema de Pitágoras: a² = b² + c², com a na hipotenusa."; carta "a relação a² + b² = c²" → "a relação a² = b² + c² (a é a hipotenusa)". |
| 6 | curiosidades, c08 | média | O exemplo da dívida explica **subtrair** um negativo, não **multiplicar** dois negativos. | "Pense assim: tirar uma dívida de alguém (negativo) é um ganho (positivo) para ele." → "Veja a sequência: (−3) × 2 = −6, (−3) × 1 = −3, (−3) × 0 = 0. A cada passo o resultado sobe 3; o próximo é (−3) × (−1) = 3." |
| 7 | curiosidades, c18 | baixa | As cordas com nós 3, 4 e 5 no Egito são uma tradição sem prova nos documentos antigos. | "Os egípcios usavam cordas com nós..." → "Conta-se que os egípcios usavam cordas com nós..." |
| 8 | curiosidades, c17 | baixa | Quem leva o nome de Descartes é o plano, não os pontos. | "Os pontos do plano cartesiano levam o nome de René Descartes" → "O plano cartesiano leva o nome de René Descartes" |
| 9 | jogo da reta, r03 (dica) | baixa | Na ordem pedida, os três do meio são √10, 22/7 e π; o √10 (3,16) não está "bem pertinho" do π. | "Os três do meio são bem pertinho do π (3,1416)." → "π, 22/7 e 3,14 estão bem pertinho uns dos outros: compare a 3ª casa decimal." |
| 10 | Mito ou verdade, "6 ÷ 0 = 0" | baixa | "Não existe divisão por zero" soa como regra solta. | → "A divisão por zero não é definida: nenhum número vezes 0 dá 6." |
| 11 | glossário, "porcentagem" e outros | baixa | Frações escritas como 25/100 no texto corrido; nas lições elas aparecem desenhadas. | Só conferir na tela se o glossário mostra a fração legível (não é erro de conta). |

Fora dos JSON: o título de `materiais/guia-visual-constelacao.md` ainda dizia "aguardando aprovação do professor",
mas o `HANDOFF.md` registra o guia V6.1 como aprovado. **Corrigido nesta fase** (só o título do documento).

## 2. Conferidos e sem problema

- **Decida rápido** (44): racional/irracional, é função e semelhantes, todos certos e sem ambiguidade
  (ex.: losango de 90° é quadrado e continua "não semelhante" ao de 60°; isósceles 40° e 100° dão bases de 70° e 40°).
- **Mito ou verdade** (50): produtos notáveis, equação do 1º grau, potências e operações, todas as respostas certas.
- **Classifique** (46): triângulos existem (desigualdade triangular) e os ângulos somam 180° em todos os itens.
- **Jogo da memória** (32 pares): valores certos e sem repetição dentro de cada tabuleiro (áreas de trapézio e losango refeitas).
- **Qual é?** (14): a certa é única em todos; diagonais n(n − 3)/2 e soma dos ângulos (n − 2) · 180° conferidas.
- **Cartas** (15): datas e fatos conferidos (Kovalevskaya 1874, Elza Gomide 1950 na USP, Malba Tahan e o 6 de maio,
  Mirzakhani e Avila na Medalha Fields de 2014, Euler e a escrita f(x)).
- **Curiosidades** (outras 19) e **glossário** (outros 35 termos): certos.

## 3. Sugestões para depois (não feitas; o plano pede expandir aos poucos)

- **Jogo da reta:** 8 dos 11 itens são de 9N1.4; incluir mais 9N1.6 (raízes aproximadas) e 9N1.9 (porcentagens e frações).
- **Temas sem jogo:** Estatística e probabilidade (9E) e Grandezas e medidas (9M2, só o jogo da memória de áreas).
  Candidatos: "Classifique" por medida de tendência central (média, mediana, moda) e "Decida rápido" com
  "evento certo, provável ou impossível". Cada conjunto novo passa pela mesma revisão antes de entrar.
