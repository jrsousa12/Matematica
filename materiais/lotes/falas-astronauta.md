# Falas do astronauta e do tatu-bola (24/12/2026)

**Situação:** 65 falas em 22 momentos, **aguardando a revisão do professor**; 9 têm sugestão de troca. Página para revisar: https://claude.ai/artifact/DyDgnRjdifaCUg5oPXj73V (fonte em `materiais/pranchas-falas/`).

**Onde ficam:** `app-matematica-9ano/js/data/falas.json` (até 70 letras; 3 a 5 por momento, ou 1 fixa); as de `desafio_*` em `js/ui/resultado-desafio.js` e as do `tour` em `js/motor/tour.js`. O código de cada fala é `momento-número`.

## Início: missão de hoje por fazer (`inicio_missao_pendente`)

A fala mais comum. Vem depois de "Bom dia, Nome!". Pose: acenando.

1. Bora? A missão de hoje já está pronta.
2. Falta só a missão de hoje. São uns 10 minutos.
3. Sua missão de hoje está esperando. Vamos juntos?
4. 8 questões e a estrela brilha mais. Bora?
   - Sugestão: Poucas questões e a estrela brilha mais. Bora? (Na trilha adaptada a missão tem 5 questões, então o "8" fica errado.)

## Início: missão de hoje feita (`inicio_missao_feita`)

O aluno já fez pelo menos uma missão no dia. Pose: feliz.

1. Missão de hoje feita. Quer praticar mais um pouco?
2. Mandou bem hoje! Amanhã tem missão nova.
3. Missão cumprida! Um jogo rápido para fechar o dia?
4. Hoje já foi. Sua estrela agradece!

## Início: sequência em risco (`inicio_sequencia`)

Tem dias seguidos e ainda não fez a missão. {dias} vira o número de dias. Pose: acenando.

1. Sua sequência de {dias} dias depende da missão de hoje.
2. São {dias} dias seguidos. Bora manter a chama acesa?
3. {dias} dias sem parar! Falta só a missão de hoje.

## Início: ficou uma sessão pela metade (`inicio_sessao_aberta`)

O aluno saiu antes de terminar. Pose: pensando.

1. Você deixou uma sessão aberta. Bora terminar?
2. Ficou uma sessão pela metade. Vamos fechar ela?
   - Sugestão: Ficou uma sessão pela metade. Vamos terminar? ("Fechar ela" foge da norma e pode parecer sair da sessão.)
3. Sua sessão está esperando você. Continua de onde parou?
   - Sugestão: Sua sessão está esperando. Quer continuar de onde parou? (A pergunta "Continua de onde parou?" fica ambígua.)

## Início: prova chegando (`inicio_prova_perto`)

Véspera ou dia da prova. Pose: pensando.

1. A prova está chegando. Que tal o plano da véspera?
2. Prova à vista! Uma revisão rápida ajuda muito.
3. Revise os seus erros hoje: é o melhor treino para a prova.

## Início: nada liberado ainda (`inicio_sem_liberacao`)

Antes de o professor abrir a primeira habilidade. Pose: neutro.

1. O professor ainda vai liberar as habilidades. Já já começa!
2. Ainda não tem habilidade aberta. Enquanto isso, explore o app.
3. Logo o céu acende. Fica de olho!

## Início: liberado, mas sem questões (`inicio_sem_questoes`)

Caso raro. Pose: pensando.

1. As questões chegam em breve. Dá uma olhada no Estudar.
2. Ainda sem questões para hoje. Que tal rever uma lição?
3. Enquanto as questões não chegam, o Estudar está aberto.

## Correção: acertou (`acerto`)

Muda a cada questão. No simulado ele não fala. Pose: vitoria, pulando.

1. Mandou bem, continua assim.
2. Isso aí! Raciocínio certeiro.
3. Certinho! Você está pegando o jeito.
4. Boa! Mais uma para a conta.
5. Acertou em cheio!

## Correção: errou (`erro`)

Aparece em qualquer erro, junto da explicação. Pose: dica, duvida.

1. Errar faz parte. Veja o porquê.
2. Quase! Leia a explicação com calma.
   - Sugestão: Ainda não. Leia a explicação com calma. (Aparece em qualquer erro, mesmo quando a resposta passou longe.)
3. Esse erro é comum. Entender ele já é aprender.
   - Sugestão: Esse erro é comum. Entender o porquê já é aprender. ("Entender ele" foge da norma.)
4. Tudo bem. Na próxima você pega.

## Resultado: 6 ou mais acertos em 8 (`resultado_otimo`)

Fim da sessão. Pose: comemorando.

1. Que sessão! Sua estrela está cada vez mais acesa.
2. Excelente! Amanhã tem mais.
3. Você está voando! Continua assim.

## Resultado: 3 a 5 acertos em 8 (`resultado_medio`)

Fim da sessão. Pose: pensando.

1. Bom caminho! Revise os erros para subir ainda mais.
2. Metade do caminho andado. Os erros mostram o que treinar.
3. Deu para aprender bastante. Bora rever os erros?

## Resultado: menos de 3 acertos em 8 (`resultado_baixo`)

Fim da sessão. Pose: consolando.

1. Hoje foi difícil, e tudo bem. Que tal rever a lição?
2. Todo mundo tem dia assim. A lição ajuda a destravar.
3. Não desanima! Cada erro mostra o que estudar.

## Missões de hoje: nenhuma feita (`missoes_inicio`)

Na folha das três missões do dia. Pose: apontando.

1. Três missões e o baú grande é seu. Vamos à primeira?

## Missões de hoje: uma ou duas feitas (`missoes_meio`)

Na mesma folha, com parte já cumprida. Pose: apontando.

1. Três missões e o baú grande é seu. Vamos à próxima?
   - Sugestão: O baú grande está mais perto. Vamos à próxima? (Quem já fez uma ou duas não precisa mais de três.)

## Dupla na Início: missão por fazer (`par_inicio_pendente`)

Só para quem venceu o desafio do bimestre e ganhou o tatu-bola. Pose: par.

1. A dupla está pronta. Vamos à missão de hoje?
2. O tatu-bola já está de prontidão. Bora?
3. Astronauta e tatu-bola esperando você.

## Dupla na Início: missão feita (`par_inicio_feita`)

Só com o tatu-bola ativo. Pose: par.

1. Missão feita! O tatu-bola rolou de alegria.
2. A dupla fechou o dia. Até amanhã!
3. Dois mascotes orgulhosos de você.
   - Sugestão: Astronauta e tatu-bola orgulhosos de você. ("Mascotes" é palavra nossa, de bastidor.)

## Dupla no Resultado: 6 ou mais em 8 (`par_resultado_otimo`)

Só com o tatu-bola ativo. Pose: par.

1. Dupla imbatível! Que resultado!
2. O tatu-bola gostou: isso foi nota alta!
3. Astronauta e tatu-bola aplaudem você.

## Desafio do bimestre: venceu (`desafio_venceu`)

Quem fala é o tatu-bola. DD/MM vira a data da prova. Pose: par.

1. Desafio vencido!
2. Agora somos dois! Eu fico com você até a prova, dia DD/MM.

## Desafio do bimestre: não chegou a 80% (`desafio_faltou`)

Ainda tem tentativa. A 1ª é o título; a 2ª, quando faltou 1 acerto; a 3ª, quando faltaram mais (N é o número). Pose: consolando.

1. Faltou pouco!
   - Sugestão: Ainda não foi desta vez! (O título aparece em qualquer nota abaixo de 80%, até com 2 acertos.)
2. Mais 1 acerto e o tatu-bola vinha. Revise os erros e tente de novo!
   - Sugestão: Só mais 1 acerto e o tatu-bola viria com você. Revise os erros e tente de novo! ("Vinha" soa solto; assim fica claro o que faltou.)
3. Faltaram N acertos para chegar aos 80%. Revise os erros e tente de novo!

## Desafio do bimestre: acabaram as tentativas (`desafio_fim`)

Ou acabou o prazo. N é o número de questões feitas. Pose: pensando.

1. Você treinou N questões! Isso ajuda muito na prova. O professor vê a sua melhor nota.

## Cadastro: escolher a aparência (`cadastro`)

Passo 3, quando o aluno escolhe pele e cabelo. Pose: acenando.

1. Esse sou eu! Me deixa com a sua cara?

## Tour da primeira vez (`tour`)

Três telas, logo depois do cadastro. Cada uma tem título e texto. Pose: acenando, flutuando, feliz.

1. Oi, Nome! Eu sou o seu guia.
2. O céu é o seu ano: cada estrela é uma habilidade de Matemática e acende quando você a domina.
3. Uma missão por dia
4. 8 questões, cerca de 10 minutos. Acertos dão XP e moedas, e a sua sequência de dias cresce.
5. A folha é o estudo
6. Lições curtas, exemplos passo a passo e uma ficha-resumo para revisar antes da prova. Vamos lá?
