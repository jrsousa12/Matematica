# Plano: app em todos os tipos de tela (29/12/2026)

Prévia: https://claude.ai/artifact/TErFFjGRtw9JuuWzmL7yLo (cópia em `materiais/pranchas-telas/previa.html`). CSS que valeu: `css/telas-tipos.css`.
Completa o plano V5 (`plano-visual-telas-grandes.md`), que continua valendo: barra embaixo no computador, alternativas uma embaixo da outra.

## Medição (37 telas, 12 tamanhos, de 280 a 2560 px de largura)

| Tela | Hoje | Com o rascunho |
| :--- | :--- | :--- |
| Celular em pé (320 a 430) e tablet em pé | sem vazamento lateral | quase não mudam |
| Celular deitado (844x390) | barras fixas ocupam 32% da altura; múltipla escolha com 2,5 telas de rolagem | 13%; cabe em 1 tela |
| Notebook (1366x650), questão com figura | 1,5 tela (múltipla), 1,8 (digitar) | 1,1 |
| Monitor (1920) | conteúdo em 54% da largura | 75% |
| Celular mini (280) | Perfil e Tabelas vazam para o lado | nenhum vazamento |

## Decisões do professor (29/12/2026)

1. Visual dos quatro casos: **aprovado**.
2. App instalado pode girar: **sim** (`orientation: any` no `manifest.webmanifest`).

## Situação: feito no app 3.3.0 (`teste`)

- `css/telas-tipos.css`, o último CSS a carregar. Além da prévia: "Conferir" ao lado da resposta e, na lição, Voltar e Continuar mais baixos no celular deitado.
- Conferidos: tema escuro, Arquipélago, letra muito grande, os 7 tipos de questão, lição, correção e folha da trilha.
- Teste: `tests/e2e-tipos-de-tela.mjs` (9 tamanhos, 10 telas e 7 tipos de questão em cada um).
- Falta: professor olhar num celular de verdade. No `main` desde 29/12/2026 (app 3.3.24).
