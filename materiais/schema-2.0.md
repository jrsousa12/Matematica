# Schema 2.0 da exportação do aluno (Fase 2, parte 2a, 09/12/2026)

Base: `plano-fase2.md` (validado em 09/12/2026, as 5 recomendações aceitas). Exemplo completo e válido:
`painel-professor-9ano/tests/exemplo-2.0.json` (também serve de base para os testes da parte 2b).

**Para que serve o arquivo:** (1) o painel do professor lê o progresso do aluno; (2) na troca de celular, o aluno abre o
último arquivo exportado e o app volta de onde parou. Por isso o arquivo leva **tudo** o que o app precisa para continuar.

Convenções: datas com hora no formato `2027-04-20T19:32:10-03:00` (fuso do celular); só a data, `2027-04-20`.
Campo marcado com **obrigatório** faz o painel recusar o arquivo se faltar ou vier errado.

## 1. Cabeçalho e perfil

| Campo | O que é |
| :--- | :--- |
| `schema_version` | **Obrigatório.** `"2.0"`. O painel aceita `"1.0"` e `"2.0"`. |
| `exported_at` | **Obrigatório.** Quando o arquivo foi gerado. |
| `app_version`, `content_version` | Versão do app e do conteúdo no momento da exportação. |
| `turma_codigo` | **Obrigatório.** Ex.: `9A-2027`. Tem de bater com a turma do painel. |
| `perfil` | **Obrigatório.** `nome`, `ra` (obrigatório) e `criado_em`. |

## 2. Progresso

`progresso` (**obrigatório**): `xp_total`, `nivel` (1 a 10), `moedas`, `streak_atual`, `streak_recorde`,
`freezes_usados_semana` (números, nunca negativos), `semana_ref`, `ultima_missao_data` e **`habilidade_atual`**
(a habilidade liberada em que o aluno está praticando). Saem `bloco_atual` e `blocos_concluidos`.

## 3. Liberação e preferências

- `liberacao`: `origem` (`calendario` ou `codigo`), `calendario_versao` (data do último calendário baixado),
  `codigos` (os códigos digitados, ex.: `L-4K7P`) e `habilidades` (cada uma com `desde`, a data em que abriu).
  O painel usa isso para avisar quem está com a liberação atrasada.
- `preferencias`: `letra_grande`, `alto_contraste`, `leitura_voz` e `trilha_adaptada` (verdadeiro ou falso).
  A trilha adaptada liga e desliga com o código `T-XXXX` gerado no painel (app 2.19.0): missão de 5 questões, sem difíceis.
  Desde o app 1.43.0 (17/12/2026, parte D do visual V6) também `visual`: `ceu`, `caderno` ou `arquipelago`, o visual em
  uso ao exportar. Campo opcional, sem mudar o `schema_version` (2.1): arquivo sem ele é "não informado" no painel.
  A troca de celular devolve o visual.
- `desafios` (opcional, desde o app 2.12.0 e o painel 1.14.0; Desafio do bimestre): lista com um item por código `D-XXXX-XXXX`
  que o aluno abriu: `codigo`, `bimestre` (1 a 4) e `tentativas` (até 3, cada uma com `acertos`, `total` maior que 0 e `dia`).
  Sem mudar o `schema_version`: arquivo sem o campo vale e o painel mostra "Não fez". A troca de celular devolve os desafios.
- `abertas` (opcional, desde o app 2.67.0 e o painel 1.21.0; atividades abertas, F10.4): `[{ atividade, texto, enviada_em }]`, até 2 envios por
  atividade (`9N2.3_a01`), texto de até 1.000 letras. O rascunho e a correção não vão. Sem mudar o `schema_version`. A troca de celular devolve.
- `avisos` (opcional, desde o app 3.11.0 e o painel 1.25.0; "Avisar erro nesta questão"): `[{ questao_id, motivo, em }]`, um por questão, até 200.
- `olimpiadas` (opcional, desde o app 3.12.0 e o painel 2.0.0): `{ certas: [ids], temas: ["obmep:contagem"], simulados: [{ chave: "obmep:1", melhor, maximo?, dia? }] }`. O treino ou o simulado em andamento não vai.
  `motivo`: `gabarito`, `enunciado`, `figura` ou `escrita`. Sem mudar o `schema_version`; o painel antigo ignora. A troca de celular devolve.
- `contas` (opcional, desde o app 3.5.0 e o painel 1.23.0; "Contas do dia"): o treino do aluno: `comecou`, `degrau` (1 a 10), `completo`, `ultimoDia`,
  `bons` (`[{ dia, acertos }]`), `voltam` (contas erradas que voltam), `dias` (`{ "2027-03-01": degrau treinado }`) e `erros`
  (`{ "2027-03-01": { "soma:sem_vai_um": 2 } }`, só os 28 últimos dias). Sem mudar o `schema_version`; o que vier fora do formato é ignorado. A troca de celular devolve.
- `selos` (opcional, desde o app 2.24.0): por área (`N`, `A`, `G`, `M`, `E`), `perfeitas` (rodadas perfeitas) e `datas` (dia em que
  cada selo foi ganho, do Bronze ao Lendário). Serve só para a troca de celular; o painel ignora. Sem mudar o `schema_version`.
- `feitos` (opcional, desde o app 2.51.0): `{ "licoes": [ids lidos até o fim], "usados": [jogos e laboratórios], "dias": [dias com todas as missões], "caderno": [questões que saíram do caderno de erros, desde a 2.52.0], "labs": [desafios de laboratório feitos, como "pizza-1", desde a 2.55.0] }`, para as conquistas e para não pagar o mesmo desafio duas vezes. O painel ignora.
- `acabamentos` (opcional, desde o app 2.27.0): acabamento escolhido por figurinha ou carta, como `{ "9N1.5": "vitral", "c01": "vibrante" }`. O painel ignora.
- `bau` (opcional, desde o app 2.26.0): `cartas` (ids das cartas que saíram do baú) e `acessorios` (ids dos acessórios do astronauta).
  Serve só para a troca de celular; o painel ignora. Sem mudar o `schema_version`.
- `loja` (opcional, desde a versão 1.6.8 do app): `dicas`, `protecoes`, `temas` (comprados), `tema` (o do céu) e
  `compras` (`item`, `preco`, `em`). Serve só para a troca de celular; o painel ignora.

## 4. Sessões

`sessoes` (**obrigatório**, pode ser vazia): uma por missão, treino, simulado etc. já concluído.

| Campo | O que é |
| :--- | :--- |
| `id`, `data` | Identificador e quando terminou. |
| `tipo` | `missao`, `desafio`, `treino`, `mini_simulado`, `simulado_codigo`, `diagnostica`, `ferias`, `revisao` (desde 31/12/2026, leva `codigo` R-), `chefao` ou `desafio_bimestre` (os dois últimos aceitos pelo painel desde 20/12/2026; `desafio_bimestre` leva `codigo`). |
| `codigo` | Só em `simulado_codigo`: o código que o aluno digitou (ex.: `S-7QK2`). |
| `content_version` | Versão do conteúdo quando a sessão foi feita. **Garante o significado das letras gravadas** se o conteúdo mudar depois. |
| `habilidades` | Habilidades que apareceram na sessão. |
| `questoes_ids`, `xp_ganho`, `acertos`, `total` | Como no 1.0. |

## 5. Respostas

`respostas` (**obrigatório**, pode ser vazia): uma por questão respondida, nos bimestres ainda abertos.

| Campo | O que é |
| :--- | :--- |
| `id`, `sessao_id`, `questao_id`, `tempo_seg`, `respondida_em` | Como no 1.0. |
| `habilidade` | Código da matriz (`9N1.5`). Substitui `bloco_id`. |
| `tipo` | `multipla_escolha`, `numerica` ou `verdadeiro_falso`. No **2.1** também `lacuna`, `predicao`, `analise_erro`, `ordenar`, `ligar_pares` e `calculo_guiado` (seção 10). |
| `origem` | `missao`, `revisao`, `reforco`, `desafio`, `treino`, `simulado`, `diagnostica` ou `chefao`. |
| `resposta` | **O que o aluno respondeu:** letra (`"A"` a `"D"`), `"V"` ou `"F"`, ou o texto digitado exatamente como foi escrito (`"0,75"`, `"3/5"`, `"-2"`). `null` só em arquivo 1.0 convertido sem a letra ("não registrada"); desde a versão 1.3.4 o app de hoje já grava a letra no 1.0. |
| `correta` | Verdadeiro ou falso. |

## 6. Resumo das respostas antigas

`resumo_respostas`: quando um bimestre é encerrado, as respostas dele saem de `respostas` e viram uma linha **por questão**:
`questao_id`, `habilidade`, `bimestre`, `vezes`, `acertos` e `escolhas` (quantas vezes cada resposta foi dada, ex.:
`{ "B": 2, "C": 1 }`). Na numérica, `escolhas` guarda até 5 respostas diferentes mais frequentes e junta o resto em `"outras"`.
Assim o arquivo fica pequeno e a contagem de distratores continua inteira.

## 7. Domínio por habilidade e revisão espaçada

- `dominio_habilidade` (**obrigatório**, pode ser vazia; substitui `dominio_bloco`): por habilidade,
  `ultimas` (as últimas 10 respostas, da mais antiga para a mais nova, com `questao_id` e `correta`), `total` e
  `acertos_total` (de todo o ano), `situacao` (`reforco`, `pratica` ou `dominada`), `medalha` (`bronze`, `prata`, `ouro`
  ou `null`) e `medalha_em`. Cada item de `ultimas` traz também `peso` (1, ou 0,5 no verdadeiro ou falso); por isso `total` e `acertos_total` podem ter meio ponto.
- `revisao`: a fila da revisão espaçada. Cada item tem `tipo_item` (`questao`, para um erro, ou `habilidade`, para uma
  habilidade antiga), `item` (o ID da questão ou o código da habilidade), `habilidade`, `etapa` (1, 3, 7 ou 21 dias),
  `proxima` (data) e `tentativas`.

## 8. Badges e registro de exportações

`badges` (**obrigatório**, pode ser vazia) e `export_log`: iguais ao 1.0.

## 10. Schema 2.1 (Etapa 6, 13/12/2026)

Igual ao 2.0, só que as respostas podem vir dos 6 tipos novos de questão. O app grava `"schema_version": "2.1"`; o painel
importa 1.0, 2.0 e 2.1 (2.0 e 2.1 com as mesmas regras), e a troca de celular aceita 2.0 e 2.1.

| Tipo | `resposta` gravada |
| :--- | :--- |
| `lacuna`, `predicao` | Letra `"A"` a `"D"` (como a múltipla escolha; os distratores contam igual). |
| `analise_erro` | Número da linha escolhida, em texto (`"2"`). |
| `ordenar` | Os itens na ordem em que o aluno deixou, separados por `" | "` (`"-2 | 0 | 1/2 | 3"`). |
| `ligar_pares` | Cada par como `"esquerda = direita"`, separados por `" | "`, na ordem da coluna da esquerda. |
| `calculo_guiado` | O que o aluno digitou em cada passo, separado por `" | "` (`"3/4 | 2"`). |

## 9. Como o painel lê um arquivo 1.0

O arquivo 1.0 é convertido para o 2.0 ao entrar, sem mudar o arquivo original:

- `bloco_id` de cada resposta e sessão vira `habilidade`, pela habilidade da questão no `conteudo-2027/`
  (os IDs das 150 questões não mudaram); sem a questão, pelo encaixe do bloco.
- `resposta` fica `null`; `tipo` vira `multipla_escolha`; `origem` vem do tipo da sessão (`missao` ou `desafio`).
- `dominio_habilidade` é recalculado pelas respostas de cada habilidade (`total`, `acertos_total` e as `ultimas` 10);
  a `situacao` segue a regra do planejamento (abaixo de 50%, reforço; 80% ou mais com 20 respondidas, dominada); sem medalha.
  O `dominio_bloco` do 1.0 sai (um bloco antigo pode cobrir mais de uma habilidade).
- `liberacao`, `preferencias`, `revisao` e `resumo_respostas` ficam vazios; `habilidade_atual` vem do `bloco_atual`;
  o arquivo convertido ganha `convertido_de: "1.0"`. Código: `painel-professor-9ano/js/import/conversor-1-para-2.js`.

## 10. Regras que o validador confere (parte 2b, feita: `js/import/regras-2.js`)

Mantém os 4 níveis de hoje (JSON válido, estrutura, tipos e valores, turma). No nível 3 do 2.0 entram:
`resposta` coerente com o `tipo` (letra A a D, ou A a E na múltipla escolha de olimpíada, V ou F, ou texto não vazio), `habilidade` com formato de código da matriz,
`tipo`, `origem`, `situacao` e `medalha` dentro das listas acima, e `acertos` nunca maior que `total`.
