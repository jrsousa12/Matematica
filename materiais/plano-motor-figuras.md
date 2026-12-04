# Motor de figuras e explicações (proposta, 04/12/2026)

Ideia do professor: um motor que desenha as figuras das questões, guarda cada padrão e o reaproveita sempre que uma questão
nova tiver um padrão já conhecido. Padrão novo é analisado uma vez, vira modelo e entra no acervo. Inspirado no motor de
questões do projeto de Física (`Projeto-Plataforma-de-Fisica`, `build/novas.py`). **Feito em 04/12/2026** (25 moldes; guia em `ferramentas/figuras/LEIA.md`). Falta: usar no app (Fase 1) e o conversor de PDF/Docs (futuro).

## Como funciona no projeto de Física (o que vamos copiar)

- **Moldes:** a questão não traz desenho, traz só **dados**. Ex.: `"animacao": {"decisao": "molde", "molde": "dilatacao"}`
  mais as variáveis da conta. O motor monta sozinho a resolução animada: dados, fórmula, substituição e resultado.
  Há moldes de cálculo (8) e de conceito (`antes_depois`, `etapas`, `comparacao`, `grafico`).
- **Peças (kit):** seta, chama, mola, onda, cotas, texto, termômetro etc. Cena nova é montada com peças, não com desenho cru.
- **Catálogo:** `build/CENAS.md`, gerado por script, lista cada cena (chave e frase). Para achar uma cena parecida basta uma
  busca, sem abrir os arquivos de desenho.
- **Ordem de decisão (do mais barato ao mais caro):** molde, cena parecida já existente, cena nova com peças e, só em
  último caso, desenho à mão.
- **Conferência:** `novas.py verificar` barra conta errada, questão repetida, distrator igual à resposta e falta de animação;
  `aplicar` só grava se tudo passar. `revisao.py` gera folhas com o começo e o fim de cada animação para conferir o visual.
- **Fichas por área:** erros típicos ficam em arquivos de dados (`fichas/<area>.json`); calibrar o motor é acrescentar
  itens na ficha, sem programar.

## Como fica na Matemática

1. **A questão traz só dados:** `"figura": {"molde": "fracao_pizza", "dados": {"partes": 8, "pintadas": 3}}`.
   O app desenha a figura no celular (SVG): leve, nítida, funciona sem internet e respeita letra grande e alto contraste.
   Cada figura tem uma descrição em texto (para a leitura em voz alta).
2. **Três tipos de saída, como na Física:** figura estática (enunciado), explicação em passos (texto que aparece aos poucos)
   e explicação animada (ex.: o quadrado de cada lado crescendo no teorema de Pitágoras).
3. **Acervo que cresce:** `ferramentas/figuras/` com os moldes (desenho), as peças (eixo, grade, ângulo marcado, cota,
   rótulo) e um catálogo gerado (`FIGURAS.md`), no mesmo estilo do `CENAS.md`.
4. **Fluxo de uma lista que o professor manda (PDF ou Docs):**
   - um script separa o texto (enunciado, alternativas e gabarito), sem gastar leitura do Claude;
   - para cada figura, o Claude olha a imagem e escolhe: **molde que já existe** (só preenche os dados, gasto pequeno) ou
     **padrão novo** (cria o molde, com exemplo e teste, e registra no catálogo; gasto maior, uma vez só);
   - tudo passa pelos conferidores e pela folha de revisão visual antes da revisão do professor.

**Um esclarecimento importante:** quem "aprende" é o acervo, não a IA. O motor em si não enxerga imagens: ele aplica os
moldes guardados. Analisar uma figura inédita continua sendo trabalho do Claude, mas só na primeira vez; depois, todas as
figuras daquele tipo saem do motor, quase de graça. Com o tempo, a maior parte das figuras cai num molde já existente.

## Moldes previstos (pela ordem dos bimestres)

| Bimestre | Moldes |
| :--- | :--- |
| 1º | fração em pizza e em barra, reta numérica, gráfico de barras e colunas, tabela, gráfico de setores |
| 2º | gráfico de linhas, sequência de figuras, balança (equação), escala e mapa simples |
| 3º | paralelas e transversal, triângulo com ângulos e lados, polígonos, semelhança, Pitágoras, circunferência, sólidos e planificações |
| 4º | plano cartesiano (pontos, reta, parábola), transformações (reflexão, translação, rotação), malha e deslocamento |

## Onde entra no planejamento 2027

- **Fase 1 (formato do conteúdo):** o campo `figura` (molde, dados e descrição) entra no esquema novo.
- **Fase 6 (ferramentas de produção):** motor, catálogo, conversor de PDF/Docs e folha de revisão visual.
- **Teste sugerido antes:** uma lista curta do 1º bimestre (8 a 10 exercícios, 3 ou 4 figuras) para criar os primeiros
  moldes e medir o gasto real.

## Cuidados

- **Direitos de uso:** conferir os termos de cada site de listas; na dúvida, reescrever a questão com outros números e
  outro contexto e registrar a fonte de inspiração.
- **Sem npm e sem build:** o motor segue o padrão do projeto (Node puro, `.mjs`) e cada arquivo abaixo de 300 linhas.
