# Plano: laboratório interativo e jogos rápidos

**Situação (27/12/2026):** **plano validado pelo professor ("tudo recomendado")**. Prévia https://claude.ai/artifact/LtrKHWzU2zbagYHB4gtvSb (cópia em `materiais/pranchas-laboratorio/`) seguida na **opção A (duas abas)**. **L0 a L6 feitas (app 2.56.0)**; **J2 aprovada (tudo A) e J3 feita em 27/12 (app 2.57.0, `teste`)**; prévia: https://claude.ai/artifact/2JQNpxFXL6kEhKs1crrfkp (cópia em `materiais/pranchas-jogos/`); **J1 feita em 27/12 (app 2.58.0, `teste`)**, falta a revisão com o Gemini (`materiais/lotes/jogos-1bim.md`); **J4 feita em 27/12 (app 2.59.0, `teste`)**, revisão em `materiais/lotes/jogos-2bim.md`; **J5 feita em 27/12 (app 2.60.0, `teste`)**, revisão em `materiais/lotes/jogos-3bim.md`; **J6 feita em 27/12 (app 2.61.0, `teste`)**, com a ferramenta `ferramentas/ficha-jogos.mjs`, revisão em `materiais/lotes/jogos-4bim.md`. J7 só se o professor pedir. São os itens 10 e 11 dos "Ajustes de usabilidade" (tabela no `HANDOFF.md`).
**Regras que valem aqui:** prévia (artefato) aprovada antes do código; uma parte por conversa; tudo no `teste` primeiro; textos e itens de jogo são do professor-autor; laboratórios e jogos continuam fora do domínio, da revisão e do caderno de erros.

## 1. Como estava antes da reforma (medido no código e no app 2.54.0)

### Laboratórios: 12, em `js/ui/labs-jogos.js`
| Laboratório | O que faz hoje | Falta |
| :--- | :--- | :--- |
| Pizza das frações | 2 controles deslizantes | Comparar duas frações |
| Loja da porcentagem | Digitar valor e taxa, 3 botões | Desenho do que muda; juros só de 2 meses |
| Mercadinho | Marcar 4 itens num orçamento fixo de R$ 30 | Outros orçamentos e desafios |
| Medidas | Digitar km e ler metros | Outras unidades; desenho |
| Plano cartesiano | 2 controles deslizantes | Tocar no plano; distância e ponto médio |
| Equação passo a passo | "Próximo passo" de uma equação só | O aluno escolher o passo; o 2º grau, que o subtítulo promete |
| Espaço amostral | Marcar 4 resultados de 2 moedas | Dizer se acertou; dados |
| Simulador de sorte | Lançar 1 ou 20 moedas | Gráfico chegando perto de 50%; dado |
| Gráfico de função | 3 controles deslizantes | Raízes e vértice à vista |
| Quem é este? | 1 recorte só | Outros recortes |
| Sequência e Compare | Revelar 4 etapas de Pitágoras | O aluno ordenar; o "Compare" não existe |
| Barras e reta numérica | Sortear 4 valores e ver a média | O aluno mexer nas barras; a reta não existe |

**Defeitos achados (corrigidos na L1; o 3º, achado durante a L1, era a curva do Gráfico de função e do "Quem é este?" que não aparecia):**
1. **O controle deslizante trava no meio do arrasto.** No Plano cartesiano, ao arrastar de um lado ao outro, o número anda uma casa e para, porque a tela é redesenhada a cada passo. O mesmo desenho está na Pizza e no Gráfico de função.
2. **O campo de digitar perde o lugar.** Em Medidas, digitar "789" depois de "150" deixa "1507": só o primeiro algarismo entra.

### Jogos rápidos: 6 prontos, com pouco conteúdo
| Jogo | Conteúdo | Habilidades |
| :--- | :--- | :--- |
| Decida rápido | 44 itens | 9N1.3, 9A1.8, 9G1.7 |
| Jogo da memória | 32 pares | 9N1.6, 9A1.1, 9M2.3, 9N1.9 |
| Mito ou verdade | 50 afirmações | 9A1.4, 9A1.1, 9N1.6, 9N1.5 |
| Classifique | 46 itens | 9N1.3, 9G1.6, 9A1.8, 9G1.4 |
| Qual é? | 14 itens | 9N1.3, 9G1.6, 9G1.4, 9A1.8, 9A1.4, 9A1.1 |
| Ordenar na reta | 11 itens | 9N1.4, 9N1.6, 9N1.9 |

**O ponto principal:** os jogos cobrem 12 das 59 habilidades: 3 de 11 no 1º bimestre, 4 de 17 no 2º, 4 de 17 no 3º e 1 de 14 no 4º. Como só abrem com a habilidade liberada, **no 1º bimestre Decida rápido, Classifique e Qual é? ficam fechados** para a turma.

## 2. Laboratórios: proposta

**Ideia:** cada laboratório passa de "mexer e olhar" para **explorar, prever e conferir**:
1. **Tela própria** por laboratório, com o desenho grande em cima e os controles embaixo, ao alcance do polegar.
2. **Explorar:** arrastar no próprio desenho quando fizer sentido (fatia, ponto, barra), sempre com botões − e + para quem usa teclado ou leitor de tela.
3. **Desafios:** 3 missões curtas por laboratório ("deixe a pizza em 75%"). O app confere e explica.
4. **"O que mudou?":** uma frase que acompanha o que o aluno fez, ligada à habilidade, com o caminho para a lição.

**Partes, uma por conversa:**
| Parte | O que entra | Habilidades | Modelo |
| :---: | :--- | :--- | :--- |
| L0 ✅ | Prévia: tela nova com 1 laboratório funcionando (Pizza), claro e escuro | | Opus |
| L1 ✅ 27/12 | Moldura comum, correção dos 2 defeitos, arquivo dividido por laboratório e Pizza | 9N1.7, 9N1.8, 9N1.9 | Opus |
| L2 ✅ 27/12 | Loja da porcentagem e Mercadinho | 9N2.3, 9N2.1 | Sonnet |
| L3 ✅ 27/12 | Equação (1º grau), Medidas | 9A1.1, 9M2.1 | Sonnet |
| L4 ✅ 27/12 | Espaço amostral, Simulador de sorte, Barras (média e mediana) | 9E2.4, 9E1.5 | Sonnet |
| L5 ✅ 27/12 | Pitágoras (ordenar a demonstração) e Quem é este? | 9G2.4, 9A1.8 | Sonnet |
| L6 ✅ 27/12 | Plano cartesiano, Gráfico de função e equação do 2º grau | 9G2.8, 9A1.5, 9A1.8, 9A1.7 | Sonnet |

**Como reformar um laboratório (receita da L1):** contas, frases e `DESAFIOS` em `js/motor/lab-<id>.js`; tela em `js/ui/labs/<id>.js` com `INICIO`, `estadoInicial()`, `comecar(estado, i)` e `montar(palco, extras, { estado, explorar, mexeu })`; em `LABS` (`js/ui/labs-jogos.js`), acrescentar `habilidade`, `licao` e `carregar`, e tirar dali a versão antiga. A resposta do aluno fica em `estado.p`. Abas, correção, moedas e lição são da moldura. Peças prontas (− e +, escolha, arrastar) em `js/ui/labs/pecas.js`; plano cartesiano em `js/ui/labs/plano.js`; testes com `tests/auxiliar-labs.mjs`.

A ordem segue os bimestres: L1 e L2 servem ao 1º, L3 e L4 ao 2º, L5 ao 3º e L6 ao 4º.

## 3. Jogos rápidos: proposta

Primeiro **conteúdo para o que já existe**, depois jogo novo: a moldura está pronta, e cada conjunto novo é só um arquivo de dados.
| Parte | O que entra | Quem faz | Modelo |
| :---: | :--- | :--- | :--- |
| J1 ✅ 27/12 | Conjuntos do **1º bimestre** nas 8 habilidades sem jogo (9N2.1, 9N1.1, 9N1.2, 9N1.7, 9N1.8, 9N2.3, 9N1.11, 9N2.4), abrindo os 3 jogos fechados | Claude propõe as fichas; professor aprova | Sonnet |
| J2 | Prévia de melhorias da partida: escolher a habilidade, ver no fim o que errou e por quê, abertura mais viva | ✅ 27/12, aprovada com tudo A | Opus |
| J3 ✅ 27/12 | Código da J2 (app 2.57.0) | Claude | Sonnet |
| J4, J5 e J6 ✅ 27/12 | Conjuntos do 2º, 3º e 4º bimestres; na J6, também a ferramenta da ficha do Gemini (`ferramentas/ficha-jogos.mjs`) | Claude propõe; professor aprova | Sonnet |
| J7 | Jogo novo, só se o professor quiser depois de ver a turma jogar | Plano próprio | Opus |

**Não propor de novo:** Relâmpago 60 s (F8.2) e Ligar pares (F8.4), recusados em 16/12/2026.

## 4. Decidido pelo professor (27/12/2026)

| Nº | Pergunta | Decisão |
| :---: | :--- | :--- |
| 1 | Por onde começar? | L0 e L1 (há defeito a corrigir), depois J1 (serve ao 1º bimestre) |
| 2 | Os 12 laboratórios ficam? | Sim, reformados aos poucos, na ordem dos bimestres |
| 3 | Desafio de laboratório dá moedas? | Sim, poucas: 2 por desafio, só na primeira vez, sem XP |
| 4 | Laboratório fica aberto o ano todo? | Sim, como hoje: é lugar de explorar |
| 5 | Jogos: conteúdo primeiro ou jogo novo primeiro? | Conteúdo primeiro |
| 6 | Mudam as moedas dos jogos (5 por partida, até 3 por dia)? | Não |

## 5. Pronto quando
- A prévia foi aprovada e o app ficou igual a ela, claro e escuro, em 320 px e no computador.
- Arrastar de ponta a ponta e digitar um número inteiro funcionam, com teste automatizado de cada um.
- Contas dos laboratórios em `js/motor/`, com teste unitário; tela em `e2e-colecao.mjs` ou `e2e-jogos.mjs`; 100% das linhas novas cobertas.
- Conjunto novo de jogo tem ficha em `materiais/lotes/`, revisada pelo professor com o Gemini antes do `main`.
- `verificar.mjs` sem FALHA e registros atualizados.
