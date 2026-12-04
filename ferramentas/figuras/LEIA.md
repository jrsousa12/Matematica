# Motor de figuras e explicações

Desenha as figuras das questões e das lições a partir de **dados**, guarda cada padrão como um **molde** e reaproveita
o molde sempre que aparece uma questão com o mesmo padrão. Inspirado no motor do projeto de Física (`build/novas.py`),
com melhorias para a Matemática (ver o fim deste arquivo).

## Onde fica cada parte

| Parte | Arquivo |
| :--- | :--- |
| Ponto de entrada (`desenhar`, `validar`, `calcular`, `MOLDES`) | `app-matematica-9ano/js/figuras/figuras.js` |
| Peças (kit): texto, seta, ângulo, setor, cota, encaixe, animação | `app-matematica-9ano/js/figuras/pecas.js` |
| Regras de conferência dos dados | `app-matematica-9ano/js/figuras/regras.js` |
| Moldes, por assunto | `app-matematica-9ano/js/figuras/moldes-*.js` |
| Catálogo gerado (não editar) | `ferramentas/figuras/FIGURAS.md` |
| Comandos | `ferramentas/figuras/figura.mjs` |
| Conferidor (roda no `verificar.mjs`) | `ferramentas/conferir-figuras.mjs` |
| Testes | `app-matematica-9ano/tests/figuras.test.mjs` |

O mesmo código desenha no celular do aluno e nas ferramentas do computador: o que o professor revisa é exatamente o
que o aluno vê.

## Como uma figura entra numa questão ou lição

A questão guarda só os dados (o campo exato entra no formato novo, Fase 1):

```json
"figura": { "molde": "fracao_pizza", "dados": { "partes": 8, "pintadas": 3 } }
```

Opcionais: `"descricao"` (texto lido em voz alta; sem ele, o molde escreve um sozinho) e `"animar": true`
(os elementos aparecem um a um). Para explicação animada, use os moldes `passos` ou `resolucao`, que aceitam uma
figura dentro.

## Ordem de decisão (da mais barata para a mais cara)

1. **Molde que já existe:** `figura.mjs buscar <palavra>` (ex.: `buscar fração`, `buscar 9G2.4`). Só preencher os dados.
2. **Molde parecido com campo a mais:** acrescentar o campo no molde (com teste), em vez de criar outro.
3. **Molde novo:** quando o padrão é realmente novo (ver abaixo). Feito uma vez, serve para todas as questões daquele tipo.
4. **Desenho à mão:** nunca dentro da questão. Se não cabe em molde, o molde novo é o caminho.

## Comandos (na raiz do repositório)

- `node ferramentas/figuras/figura.mjs listar`: todos os moldes.
- `node ferramentas/figuras/figura.mjs buscar <palavra>`: por nome, assunto, habilidade ou campo.
- `node ferramentas/figuras/figura.mjs ver <molde> ['<json dos dados>'] [--animado]`: grava
  `ferramentas/saida/figuras/<molde>.html` (claro e escuro lado a lado), mostra a descrição, os erros e as **contas**
  (área, vértices, comprimento, equação) para conferir o gabarito.
- `node ferramentas/figuras/figura.mjs folha [--animado]`: folha de revisão visual com todos os moldes.
- `node ferramentas/figuras/figura.mjs conteudo`: figuras usadas nas lições e questões, com erros.
- `node ferramentas/figuras/figura.mjs catalogo`: refaz `FIGURAS.md` (obrigatório depois de mudar um molde).
- `node ferramentas/conferir-figuras.mjs [--detalhe]`: conferidor (já roda no `verificar.mjs`).

## O que o conferidor barra

- Molde incompleto, exemplo que não desenha, SVG mal formado, `NaN` no desenho.
- **Texto saindo da figura** (sem abrir navegador) e, como aviso, texto em cima de texto.
- Dados vazios aceitos, campo desconhecido, molde inexistente.
- **Matemática impossível nos dados:** triângulo com lados que não fecham, ângulo reto que não é reto, ângulo escrito
  diferente do desenhado, paralelas com ângulo trocado, Tales e semelhança fora da proporção, ângulo central que não é o
  dobro do inscrito, hipotenusa errada, balança "equilibrada" com pesos diferentes, porcentagem de pictograma quebrada.
- Catálogo desatualizado: cada molde tem uma **impressão digital** do desenho do exemplo; mudou o desenho, o catálogo
  precisa ser refeito (assim nenhuma mudança visual passa sem querer).

## Como criar um molde novo (padrão inédito)

1. Escolher o arquivo do assunto (`moldes-*.js`); se passar de ~200 linhas, criar outro e registrá-lo em `GRUPOS` (`figuras.js`).
2. Escrever o molde com os 7 itens: `resumo`, `habilidades` (códigos da matriz), `campos` (cada um explicado), `exemplo`,
   `conferir(d)` (lista de erros em português, incluindo a matemática), `descrever(d)` (texto para leitura em voz alta,
   **sem entregar a resposta**) e `desenhar(d)` (devolve `{ larg, alt, corpo }`). Opcional: `calcular(d)` (contas para o
   professor conferir o gabarito).
3. Montar o desenho com as peças de `pecas.js`; peça útil em 2+ moldes vai para `pecas.js`. Usar `passo(i, ...)` nos
   elementos que devem surgir em ordem quando animado. Cores só pelas variáveis `COR` e `SERIES` (modo escuro).
4. Acrescentar pelo menos um teste em `tests/figuras.test.mjs` (de preferência um que barre dado impossível).
5. Arquivo novo entra na lista `ARQUIVOS` do `sw.js` do app.
6. Rodar `figura.mjs ver <molde>` (olhar claro e escuro), `figura.mjs catalogo` e `node ferramentas/verificar.mjs`.

## Fluxo de uma lista em PDF ou Docs (futuro, ainda não feito)

Um conversor separa o texto (enunciado, alternativas, gabarito) sem passar pelo Claude. Para cada figura, o Claude olha
a imagem e escolhe: molde existente (só os dados) ou molde novo (passos acima). Tudo passa por este conferidor e pela
revisão do professor. Depende do formato novo do conteúdo (Fase 1).

## O que este motor tem a mais que o da Física

- **Um código só** para o celular e para as ferramentas (na Física, Python gera os dados e o JavaScript desenha).
- **Descrição automática** de cada figura para a leitura em voz alta (acessibilidade do planejamento 2027).
- **Texto fora da figura conferido sem navegador** (na Física, `revisao.py` precisa de servidor e navegador).
- **Conferência matemática dos dados** e **contas para o gabarito** (`calcular`).
- **Modo escuro e movimento reduzido** respeitados automaticamente; nada de imagem pesada (só SVG em texto).
