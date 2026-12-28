# Plano: beleza uniforme do app (pedido do professor, 27/12/2026)

**Situação:** prévia feita: https://claude.ai/artifact/TceBD4E4bCUSMh3KCtDBct (cópia em `materiais/pranchas-uniforme/`), **decisões tomadas em 27/12/2026. U1 (app 2.62.0), U3 (app 2.63.0), U4 (app 2.64.0) e U5 (app 2.65.0) feitas, no teste; U2 aprovada. Plano concluído.**

**Pedido:** partes do app estão feias e outras muito bonitas; uniformizar pela mais bonita. Os ícones estão simples demais.

## Diagnóstico (telas do app 2.61.0 fotografadas em 390 x 800, tema claro)

- **A régua (já bonito):** miniaturas dos Jogos e dos Laboratórios, brasão, astronauta, troféus, conquistas, símbolos da Loja.
- **Ícones:** três famílias convivendo: traço fino em quadrado de cor (`js/ui/blocos-aba.js`), traço fino nos stories (`js/ui/stories-icones.js`) e colorido chapado (`js/ui/icones-ceu.js`, barra e botões). O relâmpago tem três versões.
- **Telas que precisam subir:** Lições, Colinhas, Treino relâmpago, Materiais extras, Glossário, Tabelas, Configurações, Simulado, "Seus caminhos" da habilidade, stories da Início, Cartas e Álbum bloqueados.

## Decisões

| Nº | Pergunta | Opções | Recomendada | Decisão |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Onde ficam os ícones em Praticar e Estudar | A solto; B azulejo de céu; C cartão ilustrado | C | **B** (azulejo de céu) |
| 2 | Símbolo em cada habilidade (59) | A listas e trilha; B só listas; C não | A | **A** |
| 3 | Cartas e figurinhas bloqueadas | A sombra do desenho; B cadeado melhor | A | **A** |
| 4 | Ordem | A a da tabela abaixo; B outra | A | **A** |

## Etapas (depois das decisões; uma por conversa)

| Parte | O que entra | Modelo |
| :-: | :--- | :-: |
| U1 ✅ 27/12 | Família única de ícones: 17 desenhos do app e 7 só dos stories; barra, stories, Praticar e Estudar | Opus |
| U2 ✅ 27/12, aprovada | Os 59 símbolos das habilidades (prévia com todos antes do código) | Opus |
| U3 ✅ 27/12 | Símbolos nas listas: Lições, Colinhas, Treino relâmpago e trilha | Sonnet |
| U4 ✅ 28/12 (app 2.64.0) | Extras, Glossário, Tabelas, Simulado e "Seus caminhos" | Sonnet |
| U5 ✅ 28/12 (app 2.65.0) | Cartas e figurinhas bloqueadas, Configurações e ícones pequenos | Opus |

**U2 (prévia):** https://claude.ai/artifact/KAcS11iS6MKf9wR2yr9u16, cópia em `materiais/pranchas-simbolos/` (`simbolos.js` tem os 59 desenhos, já só com as cores do app). Na trilha, a situação vira selo no canto: estrela (dominada), certo (missão feita), cadeado (fechada); a de agora fica maior, com borda verde. Aprovados, os desenhos entram no app na U3. Na U3, a habilidade em prática ganhou um selo próprio (círculo meio cheio), que a prévia não mostrava: sem ele, ficaria igual à aberta.

**U4 (prévia):** https://claude.ai/artifact/Vus5giGj7BWMTKDUmDtsXn, cópia em `materiais/pranchas-listas/` (`desenhos.js` tem os desenhos novos). No código: Extras com barra de abas e desenho por atividade; Glossário com o símbolo da habilidade de cada um dos 39 termos (campo novo no `glossario.json`, lista para o professor conferir); Tabelas escolhidas por cartão; Simulado com cena e bilhete; Habilidade com o símbolo no anel, caminhos 2 x 2 e meta em barra.

**U5 (prévia):** https://claude.ai/artifact/2ZA4zRhkFXacXpvRtEfkdA, cópia em `materiais/pranchas-trancados/`. `sombra.js` tira a sombra do próprio desenho de `js/ui/colecao/` (filtro no SVG; serve às 19 cartas e às 59 figurinhas sem desenho novo); `miudos.js` tem os 17 ícones pequenos e os 6 desenhos dos grupos de Configurações. No app: `js/ui/colecao/sombra.js`, `js/ui/icones-ceu.js` (refeito) e `js/ui/ajuste-peca.js` (grupos, linhas, barra e chave de Configurações). Defeito corrigido: cada peça dos ícones pequenos tinha dois atributos `style`, o navegador ignorava o segundo e o contorno sumia; há teste contra isso. "Muito grande" vira "Maior" no tamanho da letra. Cartas ganha a próxima carta no alto, com barra.

**Depois do plano (28/12, app 2.69.0):** linhas finas e escuras em todos os desenhos (`js/ui/traco-fino.js`).

Cuidados: cores só por token; conferir claro e escuro, contraste, 320 px e modo leve; no visual Arquipélago, que só existe no teste, os ícones dele continuam.
