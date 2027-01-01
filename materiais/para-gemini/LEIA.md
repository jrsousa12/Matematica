# Para o Gemini: como produzir questões do app de Matemática do 9º ano

Este é o **único** arquivo de instruções. O pedido de cada habilidade (`materiais/pedidos-gemini/<habilidade>.md`) repete estas regras. Se algum dia divergirem, vale este arquivo, e o pedido é gerado de novo.

Versão: 30/12/2026. O histórico do que já foi feito está na seção 9.

---

## 1. Seu trabalho

- Escrever questões de prática de **uma habilidade por vez**, no lote pedido (**50 por padrão**).
- Antes de escrever, leia só: o pedido da habilidade e 3 questões parecidas em `conteudo-2027/questoes/<habilidade>.json`.
- Você **não** envia `id`, `habilidade`, `ativa` nem `fonte`: o Claude Code preenche.
- O professor aprova. Nada entra no app sem a aprovação dele.
- **Há também um pedido de revisão dos textos:** ler a seção 10.

## 2. Entrega

- **Sem imagem:** só o JSON, dentro de um bloco de código, sem texto antes ou depois.
- **Com imagem:** um arquivo `.zip` com o JSON e uma imagem `<código>.svg` por questão com imagem. Nada além disso (nada de `sw.js`, `js/`, `css/`).
- Nome do zip: `<habilidade>-lote-N.zip` (ex.: `9N1.7-lote-1.zip`).

## 3. Campos de cada questão

Todas as questões levam: `codigo` (o da tabela do pedido), `tipo`, `dificuldade`, `contextualizada` (true ou false), `enunciado`, `explicacao_acerto`, `explicacao_erro`.

| Tipo | Campos específicos |
| :-- | :-- |
| `multipla_escolha` | `alternativas` (4 textos diferentes), `correta` (A, B, C ou D), `explicacao_alternativas` (motivo de cada errada, uma chave por letra errada; nenhum motivo para a certa) |
| `numerica` | `resposta` (texto, ex.: `-3/4`, `0,5`), `forma` (`fracao_irredutivel` ou `decimal`), `erros_previstos` (de 1 a 3; cada um com `resposta` diferente da certa e `motivo`) |
| `verdadeiro_falso` | `correta` (`true` ou `false`, sem aspas). O enunciado é uma afirmação, não uma pergunta |

- **`conta`:** em toda questão de cálculo (múltipla escolha e numérica), a expressão que dá a resposta certa, só com números, `+ − × ÷ ( )` e frações com `/` (ex.: `3/4 + 1/2`). O programa confere: conta que não aparece entre as alternativas reprova a questão (foi o que aconteceu em 5 questões do piloto e em 5 do pacote de 19/12).
  - **Decimal com vírgula, nunca com ponto:** `(4 + 2) × 0,1`, e não `(4 + 2) * 0.1`. O programa lê o ponto como separador de milhar: `1.012` vira mil e doze, não um inteiro e doze milésimos (no pacote de 19/12, 33 contas vieram com ponto).
  - **Omita a `conta`** em V/F, em questão sem cálculo e sempre que a alternativa certa **não for só um número**: frase (`Seis décimos de quilômetro`), rótulo (`Caixa B`, `Linha 3`, `Item B`), lista de nomes em ordem, par de coordenadas, expressão (`1 + 0,4`). A conta só serve quando o número que ela dá está escrito, igual, na alternativa certa.
- **`imagem`:** `{"descricao": "..."}` com 15 letras ou mais, só nas questões com imagem (seção 5).
- **`uso`:** `"diagnostica"` só nas questões de diagnóstica (seção 7). Nas de prática, omita.

**Texto:** português do Brasil, linguagem simples para alunos de 14 anos, situações do dia a dia brasileiro, sem emojis e sem marcas.

**Formatação:** frações `<span class="frac"><span>3</span><span>4</span></span>`; potência `10<sup>2</sup>`; sinal de menos `−` (U+2212); `×` e `÷`; dinheiro `R$ 12,50`. Sem LaTeX, sem Markdown e sem outras tags HTML.

## 4. Regras de conteúdo (os erros que mais reprovaram)

1. **Dificuldade** só `facil`, `media` ou `dificil` (nunca `medio`). **50% fáceis, 30% médias e 20% difíceis** (diretriz de 19/12/2026): em 50, 25, 15 e 10; em 20, 10, 6 e 4. O pedido de cada habilidade traz a conta exata. Fácil é um passo só, com números pequenos.
2. **Letra certa** equilibrada entre A, B, C e D. Não deixe a B em 9 de 15. Evite "Ambas", "Nenhuma das anteriores" e similares; se usar, deixe sempre em D.
3. **Enunciado limpo:** uma pergunta só. Sem rascunho ("Não, pense bem"), sem resposta, sem dica. A dica vai em `explicacao_erro`.
4. **Erro previsto com valor diferente da certa:** `8/33` e `24/99` são o mesmo valor, então reprovam. Isso vale também para "não simplificou": se a resposta é `1/4`, **não** ponha `2/8` como erro previsto. O app já reconhece sozinho o valor certo escrito sem simplificar e pede para simplificar.
5. **Dados possíveis:** triângulo que existe, figura que fecha, medidas proporcionais. Confira antes de entregar.
6. **"Na figura"** só com imagem. Sem imagem, descreva tudo no texto.
7. **Nada repetido:** não repita enunciado, contexto nem números das questões que já existem (o pedido lista).
8. **Confira a conta duas vezes** e veja se a letra marcada tem o valor certo.
9. **Contexto:** cerca de um terço das questões contextualizadas (compras, mapas, esportes, receitas).
10. **Enunciado, figura e alternativas contam a mesma coisa:** se a tabela tem 4 caixas, o enunciado não pode falar em "três caixas"; se o enunciado lista as opções ("10, 100 ou 1000"), todas as alternativas precisam estar na lista (nada de 10000 fora dela). Releia o enunciado depois de montar a figura e as alternativas.
11. **Palavra certa para cada ideia:** num mapa plano, a coordenada y indica norte e sul ("mais ao norte"), não altura nem altitude; a coordenada x indica leste e oeste.
12. **Título de tabela curto** (até uns 25 caracteres): ele vai em cima da tabela, e título longo em tabela estreita fica apertado.

## 5. Imagens (somente SVG)

O arquivo é só desenho:

- Começa com `<svg` e termina com `</svg>`. Tem `xmlns` e `viewBox` (ex.: `0 0 400 300`).
- Fundo branco `#ffffff`. Traço principal `#1a1f36`, de 2 a 3 px, linhas retas e limpas.
- Destaque `#2a52be`; preenchimento `#9db4f0` ou `#e3e9fb`; grade `#c9d1e3`; alerta `#c2410c`.
- Gráfico com várias séries, nesta ordem: `#2a52be`, `#c2410c`, `#1e7a46`, `#6b3fc4`, `#8a6a00`, `#0e7490`.
- Partes pintadas com hachura ou rótulo, para ficar legível em preto e branco.
- Texto com `font-family="sans-serif"` e `font-size` de pelo menos 14 num viewBox de cerca de 400 de largura.
- **Só o desenho e os rótulos que o enunciado precisa.** Sem título, sem legenda e sem frase que dê pista ou a resposta (ex.: "observe os tamanhos", "5 colunas × 3 linhas").
- Números e letras batem exatamente com o enunciado. A imagem não mostra a resposta.
- **Proibido** (o arquivo é recusado): `<script>`, `<foreignObject>`, `<image>`, `onclick` e similares, `javascript:`, `@import`, `href` ou `url()` que apontem para fora do arquivo, vídeo e áudio.
- Até 80 KB por arquivo.
- **Quais levam imagem:** o pedido marca nas linhas "com imagem". Geometria e Medidas: metade das questões. Em Números, só quando o pedido marcar (ex.: piloto da 9N1.7). Varie os tipos de figura: barra, círculo, malha, reta numérica.

## 6. Lições (formato V6.5), quando o professor pedir

- ID `<habilidade>_lNN` com o próximo número livre (`_l02` se já existe `_l01`).
- Telas: `ideia` (até 40 palavras no texto), `exemplo`, `atencao`, `guiado` e a ficha-resumo.
- Modelo: `conteudo-2027/licoes/9N1.5.json` e `materiais/plano-v6.5.md`. Uma lição por vez.
- Confira antes de entregar: dados possíveis e texto de ideia com até 40 palavras.

## 7. O que falta produzir (fila, em ordem)

**Estado do banco (30/12/2026):** 3.290 questões; nenhuma habilidade abaixo de 50.

1. **Meta de 50 cumprida (23/12/2026):** todas as 59 habilidades têm 50 ou mais questões. Não há pedido de quantidade em aberto; o apoio visual (item 4) também está cumprido nas 59; o foco agora são os tipos novos (item 2).
   **Decisão de 01/01/2027:** os 14 pedidos do 4º bimestre são os últimos de questões comuns; depois deles, só questões da OLITEF e da OBMEP.
2. **Tipos novos, cerca de 30% de cada lote:** lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado. Hoje são 2.265 de 5.691 (40%). **RECEBIDOS em 31/12/2026: os 11 pedidos do 1º bimestre, só de tipos novos** (não refazer; todos os bimestres já têm pedido), 50 questões por habilidade (8 ou 9 de cada tipo, 25 com imagem), códigos `<habilidade>-L6-NN`: `9N1.1`, `9N1.2`, `9N1.4`, `9N1.5`, `9N1.7`, `9N1.8`, `9N1.9`, `9N1.11`, `9N2.1`, `9N2.3` e `9N2.4`, em `materiais/pedidos-gemini/<habilidade>.md`. **RECEBIDOS em 01/01/2027 (não refazer; no app de teste, versão 3.15.0, revisados com o Gemini): os 17 pedidos do 2º bimestre**, mesmo formato e mesma quantidade (850 questões): `9N1.3`, `9N1.10`, `9N1.6`, `9M2.1`, `9A2.2`, `9A1.4`, `9A1.3`, `9A1.1`, `9A1.2`, `9A2.3`, `9A2.1`, `9N2.2`, `9E2.4`, `9E1.2`, `9E2.1`, `9E1.5` e `9E1.4`. **RECEBIDOS em 01/01/2027 (não refazer; no app de teste, versão 3.16.0, falta revisar com o Gemini): os 17 pedidos do 3º bimestre**, mesmo formato e quantidade (850 questões): `9G1.9`, `9G1.10`, `9G1.5`, `9G1.6`, `9G1.4`, `9G2.3`, `9M2.2`, `9M2.3`, `9G1.7`, `9G2.5`, `9G2.6`, `9G2.4`, `9G1.8`, `9G2.7`, `9G1.2`, `9G1.3` e `9M2.4`. **A FAZER (gerados em 01/01/2027): os 14 pedidos do 4º bimestre** (700 questões): `9G2.8`, `9G1.1`, `9G2.1`, `9A1.5`, `9A1.8`, `9A2.5`, `9A1.6`, `9A1.7`, `9A2.4`, `9G2.2`, `9E1.1`, `9E1.3`, `9E2.3` e `9E2.2`. Um pedido por conversa; o zip se chama `<habilidade>-lote-6.zip`. Comando: `--so-tipos-novos` (o `--tipos-novos` mistura com os tipos comuns); formato em `materiais/modelo-questao-professor-tipos-novos.md`.
3. **Questões de diagnóstica: adiadas para fevereiro de 2027** (decisão do professor, 24/12/2026; não produzir antes) (`uso: "diagnostica"`): 2 por habilidade, sem repetir as de prática. Hoje são 0. **Ainda não há seção no pedido para isto:** fazer antes de pedir.
4. **Imagens: pelo menos metade de cada habilidade, em todas as unidades** (diretriz do professor, 19/12/2026, `materiais/diretriz-50-questoes.md`): cerca de 90% das difíceis, 70% das médias e as fáceis só quando dependem da imagem (localizar, identificar figura, ler mapa, tabela ou reta). Vale figura, malha ou plano com eixos e escala, mapa ou croqui, tabela, quadro, gráfico ou esquema, com as regras da seção 5; variar bem os contextos de localização e coordenadas. **Dificuldade: 50% fáceis, 30% médias e 20% difíceis** (25/15/10 em 50).
0. **Mascotes (pedido à parte, 19/12/2026): ENTREGUES (v20)**, guardados em `materiais/mascotes-v20/` para a P4 da repaginação. Tatu-bola e astronauta em SVG por partes. Tudo está em `materiais/pedidos-gemini/mascotes.md` (com a imagem `mascotes-rascunho.png`); as regras de questões não se aplicam a ele.
**OLITEF (30/12/2026): 5 pedidos de 50 questões**, `materiais/pedidos-gemini/olitef-lote-1.md` a `-5.md`. Formato próprio (5 alternativas, solução em passos, figura por dados e sem SVG): vale o que está no próprio pedido.
5. **Curiosidades: ENTREGUES** (60 no app desde 29/12/2026, versão 3.3.4). Não pedir mais.

## 8. O que acontece depois (Claude Code faz; você não precisa)

1. Recebe o lote com `receber-lote` (campos, contas, enunciados repetidos e imagens SVG).
2. Monta a ficha do lote para o professor, com cada imagem ao lado da questão, e confere cada número e letra das imagens.
3. Com o "aprovado" do professor, grava no banco e publica.

Se uma questão for recusada, o Claude Code informa o motivo ao professor, que decide se repassa a correção.

## 9. Histórico (já feito)

- **Até 11/12/2026:** banco antigo (150 questões e 10 lições) migrado para o formato 2027 (`conteudo-2027/`).
- **16/12/2026:** primeiro lote do Gemini: 720 questões e 48 lições. A conferência reprovou 116 por erros repetidos: dificuldade `medio`, letra certa B em excesso, resíduo no enunciado, conta ausente, erro previsto igual à certa, texto de ideia longo e dados impossíveis. As regras das seções 3 e 4 saíram desse lote.
- **17/12/2026:** glossário (39 termos), curiosidades (22) e os 6 jogos rápidos revisados e aprovados pelo professor; textos aplicados no app 1.44.5. O jogo de mitos ou verdades já tem 50 afirmações em 4 modos (a meta era 40), então saiu da fila. A lógica dos jogos já está no app (Etapas 8 e 9), então não é mais pedido ao Gemini.
- **17/12/2026:** revisão do 7º ano publicada: 159 questões (9A2.1, 9E2.4, 9N2.3) e 4 lições (app 1.44.6).
- **18/12/2026:** proporção 8/4/3 passa a valer para todo o banco (decisão do professor). Todas as 59 habilidades já têm questões difíceis.
- **18/12/2026:** imagens só em SVG, porque o Gemini entrega SVG. Motores prontos (6.1a a 6.1g): zip, código por questão, conferência do Claude, publicação, telas no app e no painel, e modo avião.
- **18/12/2026:** piloto 9N1.7 (Frações e figuras), lote 1: 15 questões, 8 com imagem. Recebido sem recusas; imagens conferidas uma a uma; as contas que o programa não confere foram refeitas à mão. **Aprovado pelo professor e publicado em 18/12/2026** (app 1.46.0): a 9N1.7 passou de 23 para 38 questões. As 5 questões com alternativas em frase perderam a `conta` (não aparecia entre as alternativas); a regra está na seção 3. As observações do piloto (sem título, legenda ou pista; variedade) estão na seção 5.
- **18/12/2026:** os pedidos de todas as habilidades foram gerados de novo com este mesmo texto (15 por lote; 9N1.7 com `--com-imagem`).
- **18/12/2026:** o professor subiu o lote para **50 questões** (o limite do comando passou de 40 para 50). Pedidos gerados de novo com 50; o da 9N1.7 virou o lote 2 (`9N1.7-L2-NN`), porque o lote 1 foi o piloto. Num lote de 50, Geometria e Medidas levam 25 imagens.
- **18/12/2026:** este arquivo substituiu `LEIA-AQUI-ANTES-DE-PRODUZIR-QUESTOES.md` e `FASE6-QUESTOES.md`, que tinham regras repetidas e em parte contraditórias.
- **19/12/2026:** pacote de lotes de 50 (9N1.1 +28, 9N1.2 +30, 9N1.4 +26), feito com IA e o molde da malha com eixos. Aprovado e publicado (app 1.53.0). A conferência achou: 33 contas com ponto decimal, 5 contas em questões de resposta em frase ou rótulo, 2 erros previstos iguais à certa sem simplificar, 3 enunciados que não batiam com a figura ou as alternativas e 11 títulos de tabela longos. As regras viraram a seção 3 (`conta`) e as regras 4, 10, 11 e 12 da seção 4.
- **20/12/2026:** pacote consolidado de 5 eixos (9A, 9E, 9G, 9M, 9N): 1.708 questões novas em 55 habilidades; **1.609 entraram no `teste` sem a revisão das fichas** (pedido do professor, para testar); ficaram de fora 6 recusadas, 15 com texto saindo da figura, 3 com rótulos sobrepostos e 75 verdadeiras a mais (`materiais/lotes/sobras-*-pacote-2026-12-20.json`).
- **21/12/2026:** conferido o banco (2.996 questões; 96 faltam para 50 em todas as habilidades); criado `ferramentas/contar-questoes.mjs`; pedidos de 4, 6 e 4 questões gerados para 9N1.8, 9N1.9 e 9N2.4 e enviados pelo professor ao Gemini (a resposta ainda não chegou à branch de desenvolvimento). A diretriz de proporção em vigor é **25/15/10** (50% fáceis, 30% médias, 20% difíceis); o "8/4/3" de 18/12 está superado.
- **23/12/2026:** as 20 questões de equação da 9N2.4 foram para 9A1.1, 9A1.2 e 9A2.3 (aprovado pelo professor) e a habilidade ficou com 32. Pedido do lote 4 gerado (22 questões).
- **23/12/2026:** lote 4 da 9N2.4 entregue, conferido (q119 redesenhada) e aprovado pelo professor; a 9N2.4 ficou com 54.

## 10. Revisão dos textos (pedido do professor, 23/12/2026)

O professor quer que você **revise os textos do app seguindo um modelo que ele vai discutir com você** na conversa.

1. Antes de revisar, converse com o professor sobre o modelo: como o texto deve soar, o tamanho e o que não pode mudar. Se ele ainda não definiu, pergunte e espere; não reescreva nada por conta própria.
2. Faça primeiro uma amostra (uma lição, por exemplo a `conteudo-2027/licoes/9N1.1.json`) e só continue depois do "aprovado".
3. Na revisão, não mude números, contas, gabaritos, IDs nem figuras. Valem os limites de palavras das lições e as regras da seção 4.
4. Entregue só o JSON revisado. O Claude Code confere e o professor aprova antes de entrar no app.
5. Depois de combinado, resuma o modelo aqui nesta seção para as próximas vezes.

## 11. Revisões do professor (27/12/2026)

Todas as revisões são do professor com você. A fila está em `materiais/planejamento-2027.md` ("Fila de revisão com o Gemini"). Devolva só a lista do que mudar (item, texto atual, texto proposto e o motivo); o Claude Code aplica e confere.

A ficha dos textos dos laboratórios (`materiais/lotes/textos-laboratorios.md`) já traz a mensagem no começo dela.

### Mensagem para revisar o passo a passo (F10.2, copiar e colar)

Ficha: `materiais/lotes/passos-piloto.md` (10 questões: 5 da 9N1.5 e 5 da 9A1.1). É a primeira da fila: sem ela, o botão "Ver passo a passo" não aparece no app.

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo `materiais/lotes/passos-piloto.md`. Em cada questão, confira se cada passo está certo, se a explicação é clara para o 9º ano e se falta ou sobra passo. Cada passo tem no máximo 30 palavras e uma conta curta. Não reescreva o que está bom. Devolva só uma tabela com: questão, passo, texto atual, texto proposto e motivo.

Depois, traga a tabela ao Claude Code (ou diga "aprovado"): ele aplica, publica os passos no app de teste e, aprovado o piloto, prepara o pedido para você escrever os passos das outras questões.

### Mensagem para revisar as atividades abertas (F10.4, copiar e colar)

Ficha: `materiais/lotes/abertas-piloto.md` (8 atividades do 1º bimestre). Sem ela, o caminho "Explicar" não aparece no app.

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo `materiais/lotes/abertas-piloto.md`. São perguntas para o aluno responder escrevendo. Em cada uma, confira se a pergunta é clara para o 9º ano, se pede uma explicação (e não só um número), se a resposta esperada está certa e se os itens de "o que observar" ajudam a corrigir. Não reescreva o que está bom. Devolva só uma tabela com: atividade, parte, texto atual, texto proposto e motivo.

### Mensagem para revisar os jogos (copiar e colar)

As fichas ficam no projeto, no ramo `teste`, e o Gemini lê direto de lá (professor, 27/12/2026): não precisa anexar. Troque o número do bimestre na mensagem.

Vale para `materiais/lotes/jogos-1bim.md` a `jogos-4bim.md`, **uma ficha por conversa**.

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo `materiais/lotes/jogos-1bim.md` e revise os jogos rápidos do meu app (Decida rápido, Classifique e Qual é?). Em cada item, confira: (1) o texto é claro para um aluno do 9º ano; (2) há uma única resposta certa, e é a marcada; (3) as contas e as afirmações estão corretas; (4) o porquê ensina; (5) no Qual é?, as pistas vão da mais vaga para a mais clara, sem entregar a resposta na primeira.
> Não reescreva o que está bom. Não use emojis.
> Devolva só uma tabela do que mudar, com as colunas: habilidade, item, texto atual, texto proposto e motivo. Se uma habilidade não precisar de nada, diga "sem mudanças".

Depois, envie a tabela ao Claude Code: ele aplica, confere e marca a ficha como revisada na fila.
