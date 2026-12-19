# Pedido ao Gemini: os dois mascotes do app (tatu-bola e astronauta)

Anexe a este pedido a imagem `mascotes-rascunho.png` (mesma pasta). Ela é só um **rascunho de lugar**: mostra o tamanho e o clima, não o desenho a copiar. Faça melhor.

## 1. O app e o público

App de Matemática para alunos do **9º ano (14 e 15 anos)**, escola pública brasileira, usado no celular (muitos aparelhos simples). O visual se chama **Constelação**: céu noturno roxo-azulado com estrelas (ou céu azul de dia), cartões claros por cima, botões amarelos. O aluno escolhe **um** mascote; quem passa no desafio do bimestre ganha **os dois juntos** (o adolescente astronauta com o tatu-bola de bichinho, como um dono e seu pet).

## 2. Os personagens

**Tatu-bola** (o bichinho). Brasileiro, esperto, de humor tranquilo, meio "na dele". Casco em faixas cor de areia e caramelo, focinho comprido, orelhas pequenas, um **lenço ciano** no pescoço (marca do app). Ele **vira bolinha e rola**: é a graça dele. Visto de lado em três quartos, olhando para a direita.

**Astronauta** (o adolescente). Tem 14 ou 15 anos, **rosto visível dentro do visor**, traje branco com o emblema de uma estrela amarela num quadrado ciano no peito, antena com bolinha coral no capacete. Confiante e amigável, nunca infantil. Visto de frente, levemente virado.

## 3. Estilo (o que queremos e o que evitar)

- Desenho plano com **um tom de sombra e um tom de luz** por cor; contorno escuro de **2,5 a 3 px** (`#0a0e33` no astronauta, `#3a220f` no tatu), cantos arredondados.
- Proporção de adolescente: cabeça grande, mas **não** "bebê". Expressões vivas pelos olhos, sobrancelhas e boca.
- **Evitar:** cara de Duolingo (corpo-bola verde com olhos enormes), coruja, pássaro, verde como cor principal, emojis, texto dentro do desenho, aparência de criança pequena.
- Tem de ler bem **pequeno** (cerca de 100 px de altura no celular) e sobre **fundo escuro e fundo azul-claro**.

**Paleta** (pode criar tons de sombra e luz dessas cores):

| Uso | Cor |
| :--- | :--- |
| Contorno do astronauta | #0a0e33 |
| Traje | #f2f4ff |
| Visor | #1b2a6b |
| Ciano (emblema, lenço) | #1fb8e8 |
| Estrela | #ffd23f |
| Coral (antena) | #ff7a6b |
| Casco do tatu | #c98b55, faixas #8a5530 |
| Cara e patas do tatu | #e2ad78 |
| Contorno do tatu | #3a220f |

## 4. Regras técnicas do SVG (obrigatórias: o app anima as partes)

1. **Somente SVG**, um arquivo por pose. Sem imagem dentro (PNG ou JPG), sem `<text>`, sem `filter`, sem `blur`, sem `mask`, sem fontes. Degradê só `linearGradient` simples, se precisar.
2. `viewBox="0 0 200 200"` em todos. Personagem **centrado em x = 100**, **pés (ou base da bola) em y = 190**. Assim todas as poses ficam no mesmo lugar e a troca não "pula".
3. **Partes em grupos `<g>` com `id` fixo**, exatamente estes nomes (o app procura por eles):

| Astronauta | Tatu-bola |
| :--- | :--- |
| `sombra` (elipse no chão) | `sombra` |
| `corpo` (traje e pernas) | `corpo` (casco e barriga) |
| `braco-esq`, `braco-dir` | `pata-frente`, `pata-tras` |
| `capacete` (vidro, antena) | `cauda` |
| `rosto` (pele, cabelo) | `cabeca` (focinho, orelha) |
| `olho-esq`, `olho-dir` | `olho` |
| `sobrancelhas` | `sobrancelha` |
| `boca` | `boca` |
| `acessorio` (grupo vazio, ver item 6) | `lenco`, `acessorio` (grupo vazio) |

4. Cada braço/pata gira em torno do ombro/quadril: desenhe de modo que o **ombro fique no ponto mais alto do grupo** do braço.
5. No astronauta, **pele e cabelo com `class`**: `class="pele"` e `class="cabelo"` nas formas, com a cor padrão no `fill` (pele `#a8683f`, cabelo `#1a0f05`). O app troca essas cores para o aluno escolher a aparência do astronauta.
6. `acessorio` fica **vazio** nas poses; os acessórios vêm em arquivos separados (item 5.3), desenhados no **mesmo viewBox**, já na posição certa sobre a cabeça da pose **neutro**.
7. Cada arquivo com **até 15 KB**. Números com no máximo 1 casa decimal.

## 5. O que entregar

### 5.1 Tatu-bola (pasta `tatu/`)

| Arquivo | Pose |
| :--- | :--- |
| `neutro.svg` | em pé, olhar tranquilo (é a base de tudo) |
| `feliz.svg` | sorriso, cauda levantada |
| `comemorando.svg` | pulinho, patas da frente no ar, olhos fechados de alegria |
| `consolando.svg` | cabeça um pouco baixa, sorriso pequeno de "vamos de novo" (sem tristeza exagerada) |
| `pensando.svg` | olhando para cima, uma pata no queixo |
| `dormindo.svg` | enrolado pela metade, olhos fechados |
| `bola.svg` | **todo enrolado em bola** (só casco e um pedacinho do lenço); a bola deve ser um círculo, para o app girar |

### 5.2 Astronauta (pasta `astronauta/`)

| Arquivo | Pose |
| :--- | :--- |
| `neutro.svg` | em pé, braços ao lado do corpo |
| `feliz.svg` | sorriso aberto |
| `comemorando.svg` | os dois braços para o alto |
| `consolando.svg` | uma mão estendida, sorriso calmo |
| `pensando.svg` | mão no capacete, olhando para cima |
| `acenando.svg` | braço direito levantado acenando |
| `flutuando.svg` | inclinado, pernas soltas, como sem gravidade |

### 5.3 Acessórios (pasta `acessorios/`)

Para o tatu: `tatu-bone.svg` (boné virado), `tatu-oculos.svg` (óculos escuros), `tatu-fone.svg` (fone de ouvido), `tatu-capacete.svg` (capacetinho de astronauta).
Para o astronauta: `astro-adesivo-planeta.svg`, `astro-adesivo-raio.svg` (adesivos no capacete), `astro-capacete-dourado.svg` (só o contorno do capacete em dourado), `astro-mochila-jato.svg` (mochila a jato atrás do corpo).

### 5.4 O par (raiz da entrega)

`par.svg`: astronauta (pose feliz) e tatu-bola (pose feliz) **lado a lado**, o tatu à direita na altura do joelho, com `viewBox="0 0 300 200"`. Mantenha os mesmos `id` dentro de dois grupos: `<g id="astronauta">` e `<g id="tatu">`.

### 5.5 Formato da entrega

Um arquivo **`mascotes.zip`** com as pastas `tatu/`, `astronauta/`, `acessorios/` e o `par.svg` na raiz. Nada mais dentro.

## 6. Antes de entregar, confira

- [ ] 7 poses do tatu, 7 do astronauta, 8 acessórios e o par (23 arquivos SVG).
- [ ] Todos com `viewBox="0 0 200 200"` (o par com 300 × 200), centrados em x = 100 e com a base em y = 190.
- [ ] Todos os `id` da tabela do item 4 presentes em cada pose (mesmo que algum grupo fique quase vazio).
- [ ] Nenhum `<text>`, `filter`, `mask`, imagem embutida ou fonte.
- [ ] Pele e cabelo do astronauta com `class="pele"` e `class="cabelo"`.
- [ ] Nenhum arquivo acima de 15 KB.
- [ ] Os dois leem bem a 100 px de altura, no fundo escuro e no fundo azul-claro.
- [ ] Nada parecido com a coruja do Duolingo; nada infantil.

## 7. O que acontece depois (Claude Code faz)

Confere cada arquivo (tamanho, `viewBox`, `id`, proibidos), monta uma prancha com todas as poses animadas para o professor aprovar e só então coloca os mascotes no app (parte P4 do calendário, até 29/01/2027).
