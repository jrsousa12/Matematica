# Guia visual da Constelação (V6.1, 11/12/2026, aprovado pelo professor)

Pranchas "Guia A" 1 a 3 em https://claude.ai/artifact/Et4JzcjCzr2EVAAEMYu6xp (coluna da direita).
Este arquivo guarda os valores para a V6.2 (fundação). Ideia: "o céu é a jornada, a folha é o estudo".
O céu escuro fica em volta (Início, Mapa, Perfil, Loja); enunciados, contas e lições ficam numa folha clara.

## Cores (bloco `[data-visual="ceu"]` em `tokens.css`)

| Papel | Claro | Escuro | Observação |
| :--- | :--- | :--- | :--- |
| Céu 1, 2, 3 (degradê) | #0b1240, #1b1160, #341470 | iguais | o céu não muda no modo escuro |
| Folha | #f7f9ff, grade rgba(31,184,232,.09) a 18 px | #161c44 | |
| Tinta | #1a1f36 (15,4 na folha) | #e8ecff (13,9) | |
| Texto suave | #5a6390 (5,5) | #9aa6d9 (6,9) | |
| Texto no céu | #ffffff e #c9d2ff (10,9) | iguais | |
| Contorno e degrau | #0a0e33 | #0a0e33 | |
| Borda | #d5dbef | #2b3470 | |
| Botão principal | #ffe45c a #ffb800, texto #2a1a00 (9,7) | igual | um por tela |
| Letra da alternativa | #1fb8e8 com letra #0a0e33 (8,1) | igual | branco no ciano não passa (2,3) |
| Brilho e foco | #5ef0ff | igual | anel de foco de 4 px |
| XP | #8b5cff | igual | branco nele só em letra grande (4,1) |
| Moeda | #ffc21a | igual | |
| Sequência | #ff7a2f | igual | |
| Estrela | #ffd23f | igual | |
| Certo | #2fbf71, suave #e6f9ee, texto #1a7f42 (4,6) | texto #7dffb5 | sempre com ícone ✓ |
| Errado | coral #ff7a6b, suave #fdecea, texto #c0392b (4,8) | texto #ffa197 | sempre com ícone ×; coral, não vermelho |

**Bimestres** (selo, constelação do mapa e número em destaque na lição):

| Bimestre | Cor | Texto na folha clara | Texto na folha escura |
| :--- | :--- | :--- | :--- |
| 1º Números | #1fb8e8 | #0a6f8f (5,4) | #8ee3ff |
| 2º Álgebra e gráficos | #8b5cff | #6a3fe0 (5,9) | #c4b0ff |
| 3º Geometria | #14b88a | #087a5a (5,1) | #7be8c4 |
| 4º Funções e pesquisa | #ff8a3d | #b34a0a (5,1) | #ffb784 |

**Alto contraste:** céu preto sem degradê e sem estrelas piscando; folha branca sem quadriculado; contorno de 4 px.

## Letras (arquivos dentro do app, licença livre OFL, baixar de fonts.gstatic.com na V6.2)

- **Baloo 2 (peso 800, desde 19/12/2026, letras B da repaginação; antes Lilita One):** títulos, botões e números de prêmio (+10 XP).
- **Lexend** 400/500/600/700: enunciados, explicações e contas (feita para leitura fluente).
- Tamanhos (antes da escala de tela e do ajuste de letra): prêmio 44, título 28, botão 22, enunciado 17,
  texto 15, legenda 13 (nunca menor). Frações sempre empilhadas.

## Peças

- Toque mínimo de 48 px; 12 px entre botões. Cantos: 16 (botões e alternativas), 20 (cartões), 9 (quadrado da letra).
- "Degrau" (desde 28/12/2026): contorno de 1,5 px (`--linha`) e sombra sólida de 3 px embaixo (`--linha-pe`), em tudo o que se toca. Sem sombra borrada.
- Botões: principal (amarelo), secundário (branco), desativado (cinza azulado), preço da Loja (com moeda).
- Alternativas, 5 estados: normal, escolhida (contorno escuro, fundo #eaf8fe), certa (verde com brilho),
  errada (coral com tremida), apagada depois da resposta. Ao errar, a certa também acende.
- Cartões: folha, vidro do céu (branco 8% com borda azul clara), aviso (coral 12%), gaveta (sobe de baixo).
- Chave liga/desliga e campo de texto com contorno ciano no foco.
- 16 ícones SVG no mesmo estilo (traço grosso, cor e contorno escuro): Início, Mapa, Loja, Perfil, Ajustes, Moeda,
  Sequência, Estrela, XP, Fechado, Dica, Lição, Revisão, Som, Certo, Errado.

## Níveis

Os 10 níveis de hoje (`CURVA_NIVEIS`, 0 a 4.500 XP) ganham 5 nomes, 2 níveis cada, e um brasão que ganha detalhes:
Faísca (1 e 2), Cometa (3 e 4), Estrela (5 e 6), Constelação (7 e 8), Galáxia (9 e 10). A conta de XP não muda.

## Movimento (tudo desligável; respeita "menos movimento" do aparelho)

| Momento | Duração | O que acontece |
| :--- | :--- | :--- |
| Toque | 0,12 s | o botão afunda no degrau |
| Acertou | 0,4 s | brilho verde na alternativa |
| Estrela voa | 0,7 s | do acerto ao contador de XP, que sobe de 1 em 1 |
| Errou | 0,3 s | tremida leve; nunca piscar vermelho |
| Gaveta | 0,28 s | correção, prévias e cartão da habilidade sobem |
| Recompensas | 0,5 s cada | uma por vez; um toque pula |
| Subiu de nível | até 2 s | brasão gira e acende; pulável |
| Céu | contínuo | estrelas piscam devagar, só no céu |

## Som (ligado por padrão, volume baixo, feito no próprio aparelho, sem arquivos de áudio)

Acerto "plim" (sobe meio tom com 3 seguidas), erro em nota grave suave, moedinhas na recompensa,
fanfarra curta no nível, silêncio total no simulado.
