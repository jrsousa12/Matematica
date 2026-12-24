# Diretriz do Usuário para o Claude Code — 50 questões por habilidade

> **Registro explícito solicitado pelo usuário (Júnior Sousa)** em 19/12/2026 para leitura e aplicação pelo Claude Code no repositório `jrsousa12/Matematica` (incluindo geradores de pedidos em `ferramentas/gerar-pedido-ia.mjs`, `ferramentas/ia/pedido.mjs` e arquivos em `materiais/pedidos-gemini/`).

## 1. Nova meta de volume por habilidade
- Subir a meta de **20 questões** para **50 questões por habilidade** (`9N1.1`, `9N1.2`, `9N1.4`, `9N1.5`, `9N1.7`, `9N1.8`, `9N1.9`, `9N1.11`, `9N2.1`, `9N2.3`, `9N2.4` e demais habilidades futuras).
- **Proporção oficial corrigida pelo usuário**: **50% fáceis · 30% médias · 20% difíceis** (substituindo o `6 / 9 / 5` antigo que aparecia nos `.md` da cópia local da `main`).

### Distribuição exata por habilidade (50 questões)

| Dificuldade | Proporção oficial | Em 20 questões (ref.) | Em 50 questões (**meta**) |
|---|---:|---:|---:|
| `facil` | **50%** | 10 | **25** |
| `media` | **30%** | 6 | **15** |
| `dificil` | **20%** | 4 | **10** |
| **Total** | **100%** | **20** | **50** |

> Padrão obrigatório para travar no gerador: **`25 fáceis · 15 médias · 10 difíceis`**.

## 2. Uso de recursos visuais (imagens, moldes e tabelas)
- **Meta mínima global**: nem todas as questões precisam de recurso visual, mas **pelo menos 50%** das questões de cada habilidade (**≥ 25 de 50**) devem usar algum apoio visual (imagem/molde SVG, tabela, quadro comparativo, esquema, gráfico simples ou malha/mapa).
- **Priorização por dificuldade (da maior para a menor ênfase)**:
  1. **Difíceis (`dificil`)** — maior ênfase em recursos visuais.
  2. **Médias (`media`)** — ênfase intermediária em recursos visuais.
  3. **Fáceis (`facil`)** — menor ênfase: o apelo visual não costuma ser tão determinante para resolver uma questão fácil, **exceto quando a própria questão depende dele** (ex.: verificação de localização, identificação visual de uma figura, leitura direta de mapa/tabela/reta e casos semelhantes).
- **Reaproveitar moldes SVG existentes**: quando a questão exigir imagem ou apoio visual, usar prioritariamente os **moldes SVG já disponíveis no projeto** (figuras geométricas, retas numéricas, planos/malhas, exportador SVG).
- **Criar novos moldes quando necessário**: se os moldes existentes não atenderem bem ao cenário da questão, **criar novos moldes SVG reutilizáveis** seguindo o padrão visual do projeto (limpo, sem `<text>` quebrado, leve e responsivo) em vez de simplificar ou omitir a figura.
- **Tabelas e outros elementos visuais**: usar ativamente **tabelas**, quadros comparativos, esquemas, gráficos simples e representações visuais variadas sempre que agregarem clareza e realismo ao enunciado.

## 3. Variedade de contextos (ênfase em mapas e coordenadas)
- Produzir questões **bem variadas**, evitando repetir o mesmo template numérico com apenas troca de valores.
- Dar atenção especial à variedade em questões de **localização em mapas**, **rotas**, **pontos de referência** e **uso de coordenadas** (malhas quadriculadas, planos cartesianos, plantas baixas simples, croquis de bairro/escola/parque, eixos com escalas diferentes, leitura e interpretação de pares ordenados).

## 4. Próximos passos sugeridos para o Claude Code
1. Atualizar os scripts de geração de pedidos (`ferramentas/ia/pedido.mjs` e `ferramentas/gerar-pedido-ia.mjs`) para a meta de **50 questões por habilidade** com distribuição exata **`25 facil / 15 media / 10 dificil`** (**50% / 30% / 20%**).
2. Incluir nos pedidos a regra de **≥ 50% das questões com recurso visual (≥ 25 de 50)**, priorizando **`dificil` → `media` → `facil`** (em `facil`, usar apenas quando a questão depender do visual, como localização ou identificação visual de figura).
3. Regenerar/atualizar os arquivos de `materiais/pedidos-gemini/*.md` refletindo a nova meta, a proporção corrigida, a política de **reuso/criação de moldes SVG**, **uso de tabelas/recursos visuais** e **variedade em mapas/coordenadas**.
4. Manter controle de lotes (ex.: lotes de 10 ou 20 questões por habilidade até fechar 50) para facilitar revisão, importação e controle de qualidade.
5. Registrar esta diretriz no `CLAUDE.md` / documentação interna do projeto.
