# Selos de Conquista V2.4 — Limpeza Real das Molduras Base

Este pacote contém os **50 SVGs finais** (25 centros únicos + 25 molduras com fitas tingidas por área), além de `selos-v24.css`.

## O que foi corrigido da V2.2/V2.3 para a V2.4
- **75 estrelas brancas estáticas (`Q...Q...Q...Q...z fill="#fff"`) removidas de dentro das 25 molduras SVG originais**:
  - Prata (2): 1 estrela parada por moldura removida.
  - Ouro (3): 3 estrelas paradas por moldura removidas.
  - Cristal (4): 5 estrelas paradas por moldura removida.
  - Lendário (5): 6 estrelas paradas por moldura removida.
- **50 reflexos/arcos brancos especulares e faixas de brilho nas fitas removidos de Bronze (1), Prata (2) e Ouro (3)**, deixando esses 3 níveis realmente foscos e limpos.
- **Brilho, aura da área e estrelas cintilantes agora são 100% animados via CSS** (`selos-v24.css`) **exclusivamente em Cristal (4) e Lendário (5)**, respeitando `prefers-reduced-motion: reduce`.

## Arquivos
- `centro-<area>-<nivel>.svg` (25 arquivos)
- `moldura-<area>-<nivel>.svg` (25 arquivos)
- `selos-v24.css`
