# Histórico do Projeto — Avatares/Mascotes (v1 → v20) e Lotes de 50 Questões

> Registro complementar consolidado em **19/12/2026** para documentação no repositório `jrsousa12/Matematica` (leitura pelo Claude Code e histórico do projeto).

## 1. Evolução dos Avatares / Mascotes (`F7.9`)

> **Nota de fidelidade dos arquivos:** as iterações iniciais (`v1`–`v6`) foram sobrescritas no mesmo arquivo durante a prototipagem e **não possuem PNGs separados salvos em disco**. Todos os comparativos persistidos em disco estão incluídos neste pacote (`v7×v8` até `modelo×v19×v20`), além do pacote final `mascotes-pacote-completo-v20.zip` (83 arquivos).

### Marcos principais
- **Modelos oficiais de referência (4 vistas):** prancha turnaround com `01-frente`, `02-costas`, `03-perfil-esquerdo` e `04-perfil-direito` (`prancha-modelo-4-vistas-nativa.png`).
- **v7 → v8 / v8 → v9:** refinamento de proporções iniciais e alinhamento dos 8 acessórios.
- **v10:** luz de rebote no visor do astronauta, brilho vertical nos fones, sombra de dobra no punho e destaque no bico/sola da bota; no tatu (`dormindo.svg` e `bola.svg`), contorno dorsal contínuo e bandana ajustada; acessórios `tatu-capacete.svg`, `astro-capacete-dourado.svg` e `astro-mochila-jato.svg`.
- **v11:** luvas orgânicas integradas no astronauta (remoção do polegar circular solto) e patas dianteiras/traseiras contínuas em gota com 3 garras curvas no tatu.
- **v12:** correção das expressões `pensando.svg` (astronauta e tatu) de triste para curioso; relaxamento do braço direito em `consolando.svg`; ajuste da cotoveleira do tatu; opacidades normalizadas em `tatu-capacete.svg` (`QA: 0 issues`).
- **v13:** remoção do círculo de cotovelo e arco de dobra no astronauta em todas as 7 poses, `par.svg` e `poses-25-moldes.zip`.
- **v14:** técnica **outline-under-fill** nos cotovelos de **ambos** os mascotes (eliminando a linha escura interna de separação entre braço e antebraço).
- **v15:** joelheiras do astronauta rotacionadas conforme o ângulo da canela; base da antena aterrada; ajustes de fivela/costura; no tatu, garras curvas e orelha interna em `dormindo.svg` + anéis da cauda.
- **v16:** técnica **outline-under-fill** aplicada aos **joelhos** do astronauta em todas as poses.
- **v17:** alinhamento ao modelo `01-frente` — remoção do cinto preto/fivela amarela por costura branca/prata limpa + alças cinzas curvas, joelheiras ovais, olhos com esclera branca expressiva; no tatu, focinho coral-marrom e oval suave na barriga.
- **v18:** silhueta adolescente atlética no astronauta (tronco/pernas levemente mais altos/esguios mantendo capacete circular), íris maiores; curva de barriga mais arredondada no tatu.
- **v19 (Lote A — Astronauta, itens 1–10):** fones brancos limpos (sem barras ciano), faixa curva ciano no topo, antena coral mais fina, visor minimalista, franja orgânica, nariz marrom suave, remoção dos 2 LEDs laterais do peito, botas mais altas com punho ciano e sola ardósia, 3 separações sutis de dedos nas luvas abertas e topo da mochila mais arredondado.
- **v20 (Lote B — Tatu, itens 11–20):** orelhas em folha apontadas para fora, placa frontal estendida no focinho, 5 bandas curvas mais finas com bisel na carapaça, bandana mais encorpada com pontas arredondadas curtas e cauda cônica curva com 5 anéis finos (`QA v20: xml_err = 0`).
- **Entrega final consolidada dos mascotes:** `mascotes-pacote-completo-v20.zip` (`83 arquivos`: 23 SVGs oficiais, 25 poses do astronauta, 25 poses do tatu, modelos de referência e comparativos finais).

## 2. Nova Diretriz de Questões (19/12/2026)

- **Meta:** subir de 20 para **50 questões por habilidade**.
- **Proporção oficial corrigida pelo usuário:** **50% fáceis (25) · 30% médias (15) · 20% difíceis (10)** (substitui o `6/9/5` antigo da `main`).
- **Recursos visuais:** **pelo menos 50% (≥ 25 de 50)** com apoio visual, priorizando **`dificil` → `media` → `facil`** (nas fáceis, usar visual apenas quando a resolução depender dele, como localização ou identificação visual).
- **Moldes SVG:** reaproveitar os moldes oficiais do motor (`figuras.js`); atualizar/criar moldes novos quando necessário.
- **Atualização do molde `malha_quadriculada` (`app-matematica-9ano/js/figuras/moldes-plano.js`):** adicionados **eixos `x` e `y` com setas e unidade**, **valores dos intervalos nos eixos (`passo`)** e **guias tracejadas** dos pontos nomeados até os eixos (retrocompatível).

## 3. Lotes de Questões Entregues Hoje (3 habilidades fechadas em 50/50)

| Habilidade | Existentes | Novas | Total Final | F / M / D | Com figura (SVG) | Validação `figuras.js` |
|---|---:|---:|---:|---|---|---|
| **9N1.1** | 22 | +28 | **50** | 25 / 15 / 10 | 25 / 50 (50%) | 25/25 OK, 0 erros |
| **9N1.2** | 20 | +30 | **50** | 25 / 15 / 10 | 25 / 50 (50%) | 25/25 OK, 0 erros |
| **9N1.4** | 24 | +26 | **50** | 25 / 15 / 10 | 25 / 50 (50%) | 25/25 OK, 0 erros |
| **Subtotal** | **66** | **+84** | **150** | **75 / 45 / 30** | **75 / 150 (50%)** | **75/75 OK, 0 erros** |

### Próximas habilidades da fila (`pedidos-gemini`)
`9N1.7` (+27), `9N1.8` (+20), `9N1.9` (+27), `9N1.11` (+9), `9N2.3` (+12), `9N2.4` (+30). (`9N1.5` e `9N2.1` já passam de 50 questões no banco.)
