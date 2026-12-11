# Plano: novo visual do app do aluno (V6), "estudar com cara de jornada"

Pedido do professor (11/12/2026): o visual atual ficou simples demais. O objetivo é um visual **refinado, chamativo e
imersivo**, que dê **resposta** a cada ação do aluno e que deixe claro que o app é **estudo de verdade**, não só
gamificação. Situação: **aguardando validação**. Nada foi alterado no código.

Este plano substitui a "identidade Conta Comigo em azul" (partes V1 a V3) como referência visual. O que foi feito no V5
(tablet, computador, ajuste da letra, teclado do computador) continua valendo e é reaproveitado.

---

## 1. Para quem é

- **Alunos do 9º ano, 14 e 15 anos.** Não são mais crianças pequenas: rejeitam rápido o que parece infantil (bichinhos,
  cores de berçário, linguagem fofa). Ao mesmo tempo, gostam de jogo, de coleção, de ver progresso e de ser
  reconhecidos. O visual precisa parecer **um app que eles baixariam por conta própria**, não um "material da escola".
- **Celular simples, às vezes compartilhado, às vezes sem internet.** Tudo tem de ser leve e funcionar offline.
- **Uso em sala**: o professor projeta o app no quadro (letra grande, contraste forte).

## 2. Diagnóstico: o que está fraco hoje

Fotos de todas as telas no celular foram tiradas em 11/12/2026 (folhas enviadas na conversa). Problemas, do mais grave
ao menos grave:

1. **Tudo é "cartão branco com texto".** Início, questão, lição, mapa, resultado e perfil usam o mesmo bloco. Não há
   ilustração, cena, personagem ou ambiente: nada diz "você está num lugar". Daí a sensação de simples.
2. **A lição é texto corrido numa caixa.** Para Matemática, é o ponto mais fraco: não há figura, destaque do número
   que importa nem passo que aparece aos poucos. A lição parece um PDF, não uma aula.
3. **O app não reage.** Acertar ou errar só troca a cor da caixa. Não há movimento, som nem o XP "voando" para a barra.
   Subir de nível, ganhar medalha ou dominar uma habilidade passa quase despercebido. A **resposta** que o professor
   pediu não existe hoje.
4. **O mapa do ano é uma lista.** Não parece um caminho, e o aluno não vê o "tamanho" do ano nem onde está nele.
5. **O resultado da missão é fraco.** Mostra números (+97 XP, +55 moedas) sem dizer **o que o aluno aprendeu**. É
   justamente o lugar onde o estudo deveria aparecer.
6. **Gamificação sem sentido.** As moedas acumulam e não servem para nada. Os níveis são só números (Nível 1 a 10),
   sem nome nem cara. As conquistas são caixas tracejadas com texto.
7. **Letra do sistema.** O app usa a letra que vem no celular (muda de aparelho para aparelho) e não tem personalidade.
8. **Informação miúda e amontoada.** No topo da questão, por exemplo: "Prática · Calcular as quatro operações com
   reais · Fácil" em cinza pequeno.
9. **O motor de figuras quase não aparece.** Existem 25 moldes, incluindo **explicações animadas em passos**, mas o app
   só mostra figura em poucas questões e nunca na correção nem na lição.

Observação: nas fotos de teste aparece a dica "No computador, você também pode apertar A, B, C ou D" porque o
navegador de teste se apresenta como computador. **No celular de verdade ela não aparece.**

## 3. A ideia central: dois mundos que conversam

> **O céu é a jornada. A folha é o estudo.**

- **O céu (jornada):** Início, Mapa do ano, Resultado, Conquistas e Perfil acontecem num **céu noturno azul**. Cada
  habilidade é uma **estrela**; cada bimestre é uma **constelação**. Treinar faz a estrela brilhar; dominar a
  habilidade **acende** a estrela de vez e liga a linha da constelação. No fim do ano, o aluno tem o "seu céu" aceso.
  É bonito, é refinado, combina com o azul que já é a marca do app e não é infantil.
- **A folha (estudo):** questão, correção, lição e ficha-resumo acontecem numa **folha clara e limpa**, com o
  quadriculado de caderno, letra grande, figuras e passos. Sem enfeite competindo com a Matemática. Quando o aluno
  entra para estudar, o céu "abre" e vira folha; quando termina, volta para o céu com a estrela mais forte.
- **A ponte entre os dois** é o que responde ao pedido de "não é só gamificação": **cada brilho no céu vem de uma
  coisa aprendida na folha**, e o app mostra isso por escrito (seção 7).

Esta é a **direção recomendada (A)**. A seção 4 traz duas alternativas para o professor comparar antes de decidir.

## 4. Três direções para escolher (a primeira parte do trabalho são pranchas com elas)

| | **A. Constelação** (recomendada) | **B. Caderno de campo** | **C. Arquipélago** |
| :--- | :--- | :--- | :--- |
| Ideia | Céu noturno; habilidade = estrela; bimestre = constelação; estudo em folha limpa | Tudo é um caderno vivo: traços à mão, marca-texto, post-it, carimbos como recompensa | Cada bimestre é uma ilha ilustrada; trilha com paradas; personagem guia |
| Sensação | Refinado, calmo, "uau" no domínio | Estudioso, artesanal, próximo do papel | Jogo de aventura, mais colorido |
| Estudo x jogo | Equilíbrio (céu = jogo, folha = estudo) | Mais estudo | Mais jogo |
| Risco | Escuro demais no modo claro (solução: céu de amanhecer no tema claro) | Pode parecer "coisa da escola" e empolgar menos | Pode ficar infantil; precisa de muita ilustração |
| Trabalho | Médio | Médio | Alto |

Cada prancha mostra **as mesmas 4 telas** (Início, Questão com correção, Mapa do ano, Resultado) no celular, nos temas
claro e escuro, para comparar lado a lado. Só depois da escolha o código do app é mexido.

## 5. O sistema visual (vale para qualquer direção escolhida)

### 5.1 Letra
- **Duas letras próprias, guardadas dentro do app** (sem internet, sem Google Fonts): uma para títulos e números
  grandes, com personalidade; outra para texto, feita para leitura fácil.
- Candidatas (todas gratuitas, licença livre): títulos **Nunito** (arredondada, firme) ou **Fredoka**; texto
  **Lexend** (criada para facilitar a leitura, boa para alunos com dificuldade) ou **Atkinson Hyperlegible** (letras
  que não se confundem: 1, l, I; 0 e O).
- **Números da Matemática** com cuidado próprio: algarismos de mesma largura nas contas, sinal de menos de verdade (−,
  não hífen), frações empilhadas bonitas, expoentes e raízes legíveis.
- Peso total das letras: até ~120 KB.

### 5.2 Cores
- **Azul continua sendo a marca** (céu e botões principais).
- **Uma cor de destaque por bimestre** (ex.: 1º ciano, 2º violeta, 3º âmbar, 4º coral). As constelações, a lição e a
  ficha daquele bimestre usam essa cor, e o aluno "sabe onde está" só pela cor.
- **Cores com significado fixo**, que nunca mudam: verde = acertou; coral (não vermelho agressivo) = errou, com
  tom de "vamos entender"; dourado = recompensa (XP, medalha); roxo = nível.
- Contraste mínimo AA em tudo (claro e escuro) e um **modo alto contraste** no Perfil (previsto no planejamento 2027).

### 5.3 Formas, sombras e profundidade
- Três níveis de profundidade, sempre iguais: fundo (céu ou folha), superfície (cartões) e destaque (o que está em
  foco). Sombras macias; vidro fosco leve nos cartões sobre o céu.
- Cantos arredondados mantidos (20 px), mas com variação: botões em pílula, cartões de estudo mais retos (folha).

### 5.4 Ícones e ilustrações
- **Um conjunto único de ícones** desenhado em SVG, com o mesmo traço e as mesmas pontas (hoje são de origens mistas).
- **Ilustrações próprias em SVG**, leves e animáveis: céu com estrelas, constelações dos 4 bimestres, cenas vazias
  ("nenhuma missão hoje"), selos das medalhas (bronze, prata e ouro desenhados de verdade) e brasões dos níveis.
- **Sem emojis** (regra do projeto) e sem imagens pesadas (nada de PNG grande).

### 5.5 Movimento (a "resposta" do app)
Catálogo fechado de animações, todas curtas e com propósito. Respeitam a opção "reduzir movimento" do celular e um
ajuste no Perfil (Animações: completas ou reduzidas).

| Momento | O que acontece | Duração |
| :--- | :--- | :--- |
| Trocar de tela | A tela nova desliza e aparece suave | 0,2 s |
| Tocar numa alternativa | O botão "afunda" como uma tecla | 0,1 s |
| Acertar | Brilho verde, um "ding" visual, a estrela de XP voa até a barra e o número sobe contando | 0,8 s |
| Errar | Balanço curto da alternativa (sem punir) e a explicação aparece em passos, com figura se houver | 0,3 s + passos |
| Sequência de acertos | Contador "3 seguidas!" que cresce a cada acerto | 0,4 s |
| Fim da missão | A folha fecha, volta ao céu e a estrela da habilidade ganha brilho | 1,2 s (pula com toque) |
| Subir de nível | Tela cheia curta com o brasão novo | 1,5 s (pula com toque) |
| Dominar uma habilidade | A estrela acende e a linha da constelação se liga | 2 s (pula com toque) |

Regra de ouro: **nenhuma animação atrasa o estudo**. Tudo pode ser pulado com um toque, e quem responde rápido não
espera.

### 5.6 Som e vibração
- Sons curtos (acerto, erro, nível, domínio) **gerados pelo próprio app** (sem arquivos de áudio, funciona offline).
- **Desligados por padrão** (sala de aula), com chave no Perfil. Vibração curtinha no acerto (só Android), também
  desligável.

## 6. Tela por tela

### 6.1 Abertura e cadastro
- Céu com as 4 constelações apagadas e o nome do app. Frase curta do que é: "Seu ano de Matemática, estrela por estrela".
- Cadastro em 2 passos com ilustração, sem cara de formulário. O aviso de privacidade (LGPD) continua, em texto claro.
- Primeira vez: um tour de 3 telas (o céu, a missão, a folha de estudo), pulável.

### 6.2 Início (céu)
- **Topo:** saudação, nível com brasão e nome do nível, sequência de dias com um ícone de chama ou estrela, e XP.
- **Centro: a missão do dia** como protagonista. Um cartão grande sobre o céu, com a habilidade, a cor do bimestre, o
  tamanho ("8 questões, uns 10 minutos") e um botão único e forte: "Começar".
- **Abaixo:** desafio diário, mini-simulado, simulado com código e a "sua habilidade agora" (com a estrela dela).
  O que não está disponível hoje fica mais apagado, mas visível ("abre depois da missão").
- **"Continuar de onde parei"** em destaque quando há sessão aberta.

### 6.3 Antes da missão (nova, curta)
- Uma tela de 2 segundos, pulável: "Hoje: frações equivalentes · 8 questões · revisão de 2 que você errou". Dá ao aluno
  a sensação de **plano de estudo**, não de sorteio.

### 6.4 Questão (folha)
- Folha clara, enunciado em letra grande, figura centralizada e números bem desenhados.
- Topo limpo: barra de progresso em "estrelinhas" (uma por questão) e, discreto, o nome da habilidade com a cor do
  bimestre. A dificuldade vira um ícone (1, 2 ou 3 traços), não texto.
- Alternativas uma embaixo da outra (decisão de 11/12), maiores, com a letra em destaque e "afundando" ao toque.
- Botão "Sair e continuar depois" discreto, no topo, como um X.

### 6.5 Correção (o momento mais importante)
- **Acertou:** a alternativa brilha verde, a estrela de XP voa até a barra e aparece uma frase curta ("Isso! O oposto
  de −6 é +6."). Botão "Próxima" pronto para o polegar.
- **Errou:** a alternativa escolhida balança e fica coral, a certa fica verde e a explicação aparece **em passos**,
  como no quadro: 1) o que você fez, 2) onde está o engano, 3) o caminho certo. Quando houver figura, ela aparece
  animada (o motor de figuras já faz isso). Botão "Entendi" em vez de "Próxima", para marcar que houve aprendizado.
- Errar não tira nada. O texto nunca culpa ("Quase. Veja o detalhe:").

### 6.6 Resultado da missão (volta ao céu)
- A folha fecha e o céu volta. A estrela da habilidade aparece **mais brilhante** que antes (comparação visível).
- **"O que você treinou hoje"**: 2 ou 3 frases geradas do conteúdo ("Somar e subtrair negativos", "Regra de sinais na
  multiplicação"), com acertos em cada uma. É o bloco que prova que foi estudo.
- **"Para revisar"**: as questões erradas viram itens da revisão, com data ("volta na quinta").
- Recompensas (XP, moedas, sequência, medalha, nível) chegam **uma por vez**, com animação curta, todas puláveis.

### 6.7 Mapa do ano (céu)
- O ano inteiro como **um céu com 4 constelações**, uma por bimestre, na ordem. Cada estrela é uma habilidade:
  apagada (fechada), contorno (aberta), brilhando (em prática), acesa com halo (dominada), com anel dourado (medalha
  de ouro).
- Tocar numa estrela abre um cartão com o nome, o domínio e os botões (Lição, Ficha, Treinar).
- Ao lado (ou abaixo, no celular): a **lista** das habilidades, para quem prefere ler e para leitores de tela.
- O código de liberação continua, num cartão discreto no fim.

### 6.8 Habilidade
- Cabeçalho com a estrela grande da habilidade, a cor do bimestre, o domínio em anel (de 0 a 100%) e a medalha.
- Três caminhos lado a lado e claros: **Aprender** (lição), **Lembrar** (ficha-resumo) e **Treinar** (prática).
- Histórico simples: "Últimas 10: 7 certas".

### 6.9 Lição em telas (folha), a maior mudança de estudo
- Cada tela da lição tem **um só foco**: uma ideia, uma figura ou um exemplo. Nada de parágrafo longo.
- Tipos de tela, cada um com desenho próprio: **Ideia** (frase curta + figura), **Exemplo resolvido** (passos que
  aparecem um a um, com o número que muda destacado na cor do bimestre), **Atenção** (o erro comum, em coral),
  **Agora é você** (exercício guiado, sem XP), **Resumo** (vira a ficha).
- Progresso da lição em "pontos de leitura" no topo; Voltar e Continuar grandes, embaixo, ao alcance do polegar.
- **Depende do conteúdo**: as 10 lições atuais são provisórias e em texto corrido. O visual novo vem com um **formato
  de lição por tipo de tela**, e as lições da Fase 7 já devem nascer nesse formato (ver seção 10).

### 6.10 Ficha-resumo
- Cara de **ficha de estudo** que dá vontade de printar: título, 3 a 5 tópicos, 1 exemplo, 1 "cuidado com".
  Botão "Salvar como imagem" (para revisar antes da prova).

### 6.11 Simulados (folha em "modo prova")
- Visual mais sóbrio de propósito: sem XP voando nem brilho durante a prova (como prova de verdade). Contador
  "Questão 7 de 10" e, ao fim, o resultado com acertos por habilidade em barras na cor de cada bimestre.

### 6.12 Perfil e conquistas
- **Seu céu**: miniatura do mapa com as estrelas acesas (dá orgulho mostrar).
- **Nível com nome e brasão**: 10 níveis com nomes do tema (ex.: Faísca, Cometa, Estrela, Constelação... nomes a
  aprovar).
- **Coleção de conquistas** como selos desenhados; as que faltam aparecem em silhueta com a dica de como ganhar.
- Ajustes: tamanho da letra (já existe), animações, som, vibração e alto contraste.

### 6.13 Estados especiais
- Carregando, sem internet, sem missão hoje, conteúdo novo chegando, erro: cada um com ilustração pequena e uma frase
  que orienta o que fazer. Nada de tela vazia.

## 7. "Não é só gamificação": como o estudo fica visível

1. **Cada recompensa tem um motivo escrito** ("+10 XP: regra de sinais").
2. **Resultado com "o que você treinou hoje"** e **"para revisar"** (6.6).
3. **Erro explicado em passos, com figura** (6.5), no lugar de um parágrafo.
4. **Domínio em porcentagem e anel** em cada habilidade, ligado às habilidades do SAEB (código visível para o
   professor, nome em português para o aluno).
5. **Lição com cara de aula** (6.9) e **ficha que dá vontade de guardar** (6.10).
6. **Simulado sóbrio** (6.11): mostra que ali é avaliação.
7. **Moedas com sentido** (decisão do professor, seção 12): hoje elas não servem para nada. Sugestões que não viram
   "loja de enfeite": trocar por uma dica numa questão difícil, por um tema de céu para o perfil ou por proteção extra
   da sequência.

## 8. Regras técnicas (não mudam com a direção)

- Continua sendo app de arquivos estáticos, **sem build e sem internet** depois de instalado. Letras, ilustrações e
  sons ficam dentro do app e entram na lista `ARQUIVOS` do `sw.js`.
- **Cores e medidas só em `css/tokens.css`**; arquivos de até 300 linhas; ilustrações em módulos SVG separados (como o
  motor de figuras).
- **Leve em celular simples**: animações só de posição e transparência; meta de peso extra do visual até ~400 KB;
  conferência em celular de entrada (emulado lento no teste).
- **Acessibilidade**: contraste AA, letra ajustável (já existe), reduzir movimento, alto contraste, tudo funcionando
  com leitor de tela (a lista do mapa existe ao lado do céu).
- **Claro e escuro**: no tema claro o céu vira "amanhecer" (azul claro com estrelas suaves); a folha é sempre clara.
- **Celular, tablet e computador** (V5) continuam valendo.

## 9. Partes (uma por vez, cada uma com fotos para o professor)

| Parte | O que entrega | Por que nessa ordem |
| :--- | :--- | :--- |
| **V6.0 Pranchas** (feita 11/12/2026) | 13 telas, cada uma nas 3 direções (A, B, C), numa página: Início, Antes da missão, Questão, Acertou, Errou, Resultado, Subiu de nível, Mapa, Lição, Simulado, Perfil, Loja, Abertura | Decidir o rumo antes de mexer no app |
| **V6.1 Guia visual** | Página viva com letras, cores, ícones, botões, cartões, estados e animações da direção escolhida | O professor aprova "as peças" antes das telas |
| **V6.2 Fundação** | Letras dentro do app, cores e medidas novas, conjunto de ícones, fundo de céu e de folha | Base de todas as telas |
| **V6.3 Questão, correção e resultado** | 6.4, 6.5 e 6.6, com o catálogo de movimento | É onde o aluno passa 80% do tempo |
| **V6.4 Início e "antes da missão"** | 6.2 e 6.3 | Primeira impressão de todo dia |
| **V6.5 Lição e ficha** | 6.9 e 6.10, com o formato de lição por tipo de tela | Precisa estar pronto antes de escrever as lições da Fase 7 |
| **V6.6 Mapa do céu e habilidade** | 6.7 e 6.8 | Ilustração mais trabalhosa |
| **V6.7 Níveis, conquistas, perfil e Loja** | 6.12, brasões, selos, nomes dos níveis e a Loja com os 3 usos das moedas | Depende dos nomes aprovados |
| **V6.8 Som, vibração e ajustes** | 5.6 e os ajustes do Perfil | Fecha a "resposta" do app |
| **V6.9 Abertura, cadastro e estados** | 6.1 e 6.13 | Acabamento |
| **V6.10 Simulados** | 6.11 | Pequena |
| **V6.11 Teste com alunos** | 3 a 5 alunos usam 10 minutos; roteiro de 5 perguntas; ajustes | Só aluno de verdade diz se ficou bom |

Em cada parte: testes de ponta a ponta do app (os atuais precisam continuar passando), `verificar.mjs`, fotos claro
e escuro em celular, tablet e computador, subir `VERSAO`/`content_version` e registrar no `HANDOFF.md`.

## 10. Prazo e relação com a Fase 7 (conteúdo do 1º bimestre)

- O ano começa em fevereiro (~10 semanas). O visual completo (V6.0 a V6.11) é grande; a Fase 7 também.
- **Proposta:** antes da turma, o essencial: V6.0 a V6.5 (decisão, fundação, questão, correção, resultado, início e
  lição). Durante o 1º bimestre, as partes V6.6 a V6.10 entram em atualizações (o app se atualiza sozinho).
- **A V6.5 define o formato das lições.** Escrever as lições do 1º bimestre (Fase 7) **depois** dela evita refazer
  as lições.

## 11. Como saber se ficou bom (critérios de aceite)

1. Um aluno olha o Início e diz em 5 segundos **o que tem de fazer hoje**.
2. Ao errar, o aluno consegue dizer **por que errou** depois de ler a correção.
3. No resultado, o aluno sabe dizer **o que treinou** (não só quanto XP ganhou).
4. Nenhuma animação atrasa quem responde rápido (todas puláveis).
5. Funciona em modo avião e num celular simples sem travar.
6. Os alunos do teste (V6.11) dão nota 4 ou 5 de 5 para "eu usaria por conta própria".

## 12. Decisões do professor (respondidas em 11/12/2026)

1. **Direção visual:** escolher olhando as pranchas da V6.0 (13 telas, cada uma nas 3 direções):
   https://claude.ai/artifact/Et4JzcjCzr2EVAAEMYu6xp (pode ser uma direção ou uma mistura).
2. **Referência:** a loja da Supercell (Brawl Store): cartões coloridos, faixa "NOVO", oferta do dia, botões de preço grandes.
3. **Mascote:** depois. O visual segue sem mascote.
4. **Som:** **ligado por padrão**, com chave no Perfil (e o modo prova do simulado sem som de acerto).
5. **Moedas:** ganham os três usos, numa **Loja** nova (4º botão da barra: Início, Mapa, Loja, Perfil):
   dica extra numa questão difícil (~30, não vale no simulado), proteção da sequência (~50) e temas do céu
   e do visual (~120 a 150, alguns só abrem em níveis mais altos). Moeda só se ganha estudando; nada é pago com dinheiro.
6. **Nomes dos níveis e cores dos bimestres:** proposta nas pranchas (Faísca, Cometa, Estrela, Constelação, Galáxia);
   aprovação final na V6.1.
7. **Prazo:** o essencial logo (V6.0 a V6.5 antes da turma). A Loja entra na V6.7 (junto de níveis e perfil).
