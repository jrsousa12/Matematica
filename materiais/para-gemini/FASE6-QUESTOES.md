# Instruções ao Gemini: questões com imagem (Fase 6)

> **Você é o autor das questões e das imagens do app de Matemática do 9º ano.** O professor aprova; o Claude Code confere e encaixa.
> Anexe a esta conversa a **prancha de referência** (`materiais/para-gemini/prancha-de-referencia.webp`, só uma foto do padrão visual) e o pedido da habilidade.

## Questões

1. **Uma habilidade por vez.** Leia só: o pedido `materiais/pedidos-gemini/<habilidade>.md`, a lista
   `materiais/para-gemini/LEIA-AQUI-ANTES-DE-PRODUZIR-QUESTOES.md` e 3 questões parecidas em `conteudo-2027/questoes/`.
2. **Entregue o JSON** no formato do pedido, com o número de questões pedido (15 por padrão).
3. **Tipos:** cerca de 70% múltipla escolha, numérica e V/F, e 30% dos tipos novos (análise do erro e cálculo guiado primeiro).
4. **Dificuldade:** 8 fáceis, 4 médias e 3 difíceis a cada 15. **Letra certa** variando entre A, B, C e D.
5. **Cada alternativa errada tem o seu motivo** e a questão tem `conta` sempre que a resposta for um número.
6. **Português simples, para 14 anos, sem emojis**, situações do dia a dia brasileiro, sem marcas.

## Imagens (somente SVG)

7. **Geometria e medidas: pelo menos metade das questões com imagem**; estatística com gráfico: o gráfico vem na imagem.
8. **Cada questão tem o código dado no pedido** (ex.: `9G2.4-L1-07`) e segue o que a tabela do pedido diz para esse
   código (tipo, dificuldade, letra certa, com ou sem imagem). No JSON, o campo `"codigo"` e, nas questões com imagem,
   `"imagem": {"descricao": "uma frase de 15 letras ou mais que diz o que a imagem mostra"}`. A imagem é um arquivo
   com o nome do código: `9G2.4-L1-07.svg`.
9. **O arquivo é SVG de verdade e só desenho:** começa com `<svg`, termina com `</svg>`, tem `viewBox`, e **não tem**
   `<script>`, `<foreignObject>`, `<image>`, vídeo ou áudio, `onclick=` e parecidos, `javascript:`, `@import`, `href`
   nem `url()` para fora do arquivo. Isso é recusado (só a questão daquela imagem volta para você). Por volta de 80 KB
   ou menos (acima disso entra com aviso).
10. **Siga o padrão dos moldes do app** (prancha de referência): fundo branco liso (#ffffff); traço principal em tinta
    quase preta (#1a1f36), com 2 a 3 px, linhas retas e limpas, sem efeito de mão livre; destaque em azul (#2a52be),
    preenchimento em azul claro (#9db4f0) ou bem claro (#e3e9fb), linha de grade em cinza azulado (#c9d1e3) e alerta em
    laranja-escuro (#c2410c); em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00,
    #0e7490. Rótulos em letra simples sem serifa (`font-family="sans-serif"`), tamanho bem legível, na cor do traço;
    ângulo reto com o quadradinho; pontos marcados com bolinha cheia. Sem sombra, sem 3D (exceto sólidos), sem textura,
    sem marca d'água, sem texto além dos rótulos. Legível em preto e branco.
11. **Rótulos:** só os necessários (letras dos vértices, medidas, x), grandes e nítidos. **Confira cada número e letra
    da imagem antes de entregar**: precisa ser igual ao enunciado. Medidas proporcionais ou o enunciado diz "(figura sem escala)".
12. A imagem **não entrega a resposta** (não escreva o valor de x nela) e o enunciado não repete o que a imagem já mostra.
    Nunca escreva "na figura" sem imagem.
13. **Entrega:** um arquivo compactado (`<habilidade>-lote-N.zip`) com o JSON e as imagens `<código>.svg`.

## O que acontece depois (para você saber o que será conferido)

- O Claude Code roda `node ferramentas/receber-lote.mjs <habilidade>-lote-N.zip --habilidade <código> --lote <nome>`: liga cada
  imagem à questão pelo código, mede, recusa SVG fora das regras e avisa o que veio diferente do pedido.
- A ficha do lote (`materiais/lotes/<lote>.md`) mostra cada imagem ao lado da questão. O Claude confere **cada número e
  letra da imagem** contra o enunciado e registra (`node ferramentas/imagens/conferencia.mjs <lote> <id> ok|problema "motivo"`).
- Só depois do "aprovado" do professor e da conferência de todas as imagens o `aprovar-lote` grava no banco e publica.
