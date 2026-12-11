# Plano: visual do app do aluno em tablet e computador (parte V5)

Pedido do professor (11/12/2026). Situação: **aguardando validação**. Nada foi alterado no código.

## 1. Como está hoje

- O app foi feito só para celular: uma coluna de no máximo 560 px (`--largura-max` em `css/tokens.css`), centralizada.
- No tablet sobra uma faixa vazia de cada lado; no computador, a tela fica com 2/3 vazios e a barra de navegação
  se estica de ponta a ponta embaixo, longe do conteúdo.
- Não há nenhuma regra por tamanho de tela (`@media`) no CSS. Só existe a do tema escuro.
- A tela inicial já tem um gancho pronto para duas colunas (`grade-home` em `js/ui/home.js`), que nunca recebeu estilo.

## 2. Princípios

1. **No celular nada muda.** Todas as regras novas valem só a partir de 700 px de largura. Os testes de celular que
   já existem continuam valendo como estão.
2. **Só CSS sempre que possível.** A mesma navegação (`<nav>`) muda de lugar pelo CSS; nenhuma tela é reescrita.
3. **Medidas em `tokens.css`**, regras num arquivo novo `css/telas-grandes.css` (carregado por último, ~150 linhas,
   entra no `ARQUIVOS` do `sw.js`). Nenhum arquivo passa de 300 linhas.
4. **Leitura confortável:** texto de estudo (enunciado, lição) nunca passa de ~760 px de largura, mesmo no computador.
   Linha muito longa cansa e atrapalha a leitura do enunciado.
5. **Serve também para projetar em sala:** em tela grande a letra sobe um pouco, para ler de longe.

## 3. Os três tamanhos

| Tamanho | Largura | Navegação | Conteúdo |
| :--- | :--- | :--- | :--- |
| Celular | até 699 px | barra embaixo (como hoje) | 1 coluna, 560 px (como hoje) |
| Tablet | 700 a 1099 px | barra embaixo, mais alta e centralizada | até 720 px; cartões em 2 colunas |
| Computador | 1100 px ou mais | **coluna lateral fixa à esquerda** (ícone + nome) | até 1040 px; telas de estudo em 760 px |

Tablet deitado (1024 px ou mais, como o iPad) cai em "Computador": os botões da lateral são grandes o bastante para o dedo.

## 4. O que muda em cada tela

- **Início:** tablet: a lousa (nome, XP, missão do dia) fica em cima, ocupando a largura, e os cartões (desafio,
  mini-simulado, código, habilidade, medalhas) ficam em 2 colunas. Computador: lousa à esquerda, fixa ao rolar, e os
  cartões à direita.
- **Mapa do ano:** as habilidades de cada bimestre em 2 colunas; o campo do código de liberação fica com largura limitada.
- **Habilidade, Perfil e Resultado:** cartões em 2 colunas onde couber; listas e textos longos continuam em 1 coluna.
- **Questão (missão, desafio, simulado):** coluna de leitura de 760 px; figura maior (até ~520 px); alternativas
  **continuam uma embaixo da outra** (como na prova SAEB, e evita fração espremida); teclado numérico limitado a ~420 px
  e centralizado (no computador, teclas de 200 px de largura seriam estranhas).
- **Lição em telas e ficha-resumo:** mesma coluna de leitura; botões Voltar/Avançar com largura limitada.
- **Avisos (janelas):** no celular continuam subindo de baixo; em tela grande viram janela centralizada com os 4 cantos
  arredondados.
- **Mouse e teclado:** efeito ao passar o mouse em botões e cartões (só em aparelhos com mouse) e contorno visível
  ao navegar com Tab.
- **Letra:** a partir do tablet, o texto base passa de 18 px para 19–20 px; os títulos acompanham.

## 5. Partes (uma por vez, cada uma com fotos para o professor)

| Parte | O que entrega | Arquivos |
| :--- | :--- | :--- |
| V5a | Base: medidas novas, arquivo `telas-grandes.css`, largura do conteúdo, navegação lateral no computador, janelas centralizadas, mouse e Tab, letra maior. Teste automático novo `tests/e2e-telas-grandes.mjs` (3 larguras: sem rolagem para o lado, navegação no lugar certo) e fotos claro/escuro em celular, tablet e computador. | `tokens.css`, `telas-grandes.css` (novo), `index.html`, `sw.js`, teste novo |
| V5b | Telas de cartões: Início, Mapa, Habilidade, Perfil e Resultado. | `telas-grandes.css`; se preciso, 1 classe a mais em `mapa.js`/`perfil.js` |
| V5c | Telas de estudo: questão, teclado, figura, lição, ficha e simulado. | `telas-grandes.css` |
| V5d (opcional) | Teclado do computador: A, B, C, D (ou 1 a 4) para escolher a alternativa e Enter para confirmar. | `js/ui/questao-ui.js` (116 linhas) |

Em cada parte: `node ferramentas/verificar.mjs`, os testes de ponta a ponta do app (os de celular precisam continuar
passando sem mudança), subir `VERSAO` do `sw.js` e `content_version`, fotos para o professor e registro no `HANDOFF.md`.
Decisões novas vão para `REFERENCIA.md`.

## 6. Fora deste plano

- Painel do professor: já foi feito para computador.
- Mascote (V4): continua adiado.
- Configurações de acessibilidade do aluno (letra maior, alto contraste, previstas no planejamento 2027, seção 8):
  este plano não as substitui, mas as medidas em `tokens.css` deixam o caminho pronto.

## 7. Decisões do professor

1. Navegação no computador: **coluna lateral à esquerda** (recomendado) ou barra embaixo com conteúdo mais largo?
2. Alternativas no computador: **uma embaixo da outra** (recomendado) ou grade 2 × 2?
3. Fazer a V5d (teclado do computador) agora ou deixar para depois?
4. Letra um pouco maior em tablet e computador (ajuda a projetar em sala): **sim** (recomendado) ou manter igual?
