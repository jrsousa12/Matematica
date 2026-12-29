# Plano: app em todos os tipos de tela (29/12/2026)

Prévia: https://claude.ai/artifact/TErFFjGRtw9JuuWzmL7yLo (cópia em `materiais/pranchas-telas/previa.html`). Rascunho do CSS: `materiais/pranchas-telas/rascunho.css` (não está no app).
Completa o plano V5 (`plano-visual-telas-grandes.md`), que continua valendo: barra embaixo no computador, alternativas uma embaixo da outra.

## Medição (37 telas, 12 tamanhos, de 280 a 2560 px de largura)

| Tela | Hoje | Com o rascunho |
| :--- | :--- | :--- |
| Celular em pé (320 a 430) e tablet em pé | sem vazamento lateral | quase não mudam |
| Celular deitado (844x390) | barras fixas ocupam 32% da altura; múltipla escolha com 2,5 telas de rolagem | 13%; cabe em 1 tela |
| Notebook (1366x650), questão com figura | 1,5 tela (múltipla), 1,8 (digitar) | 1,1 |
| Monitor (1920) | conteúdo em 54% da largura | 75% |
| Celular mini (280) | Perfil e Tabelas vazam para o lado | nenhum vazamento |

## Decisões do professor (pendentes)

1. Visual dos quatro casos.
2. App instalado pode girar? Hoje o `manifest.webmanifest` trava em pé (`orientation: portrait`). Recomendação: `any`.

## Depois da aprovação

1. `css/telas-tipos.css` a partir do rascunho (juntar os blocos repetidos), por último no `index.html` e em `ARQUIVOS` do `sw.js`.
2. Acertar "Conferir" ao lado da resposta no celular deitado (hoje pede rolagem curta).
3. Conferir tema escuro, Arquipélago, letra muito grande, tipos novos de questão, lição, simulado (relógio no topo) e janelas.
4. Ampliar `tests/e2e-telas-grandes.mjs` com os 12 tamanhos: sem vazamento lateral, barra à esquerda no deitado, 2 colunas.
5. Versões, `verificar.mjs`, testes de ponta a ponta, envio ao `teste` e publicação.
