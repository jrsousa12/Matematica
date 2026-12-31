// Monta o "pedido" em texto que o professor cola no Gemini (ou DeepSeek) para gerar questões de UMA habilidade.
// montarPedido({ habilidade, quantidade, existentes[], exemplos[] }) -> string. Funções puras (testadas em ia.test.mjs).
import { PROPORCAO } from '../conteudo/regras-conjunto.mjs';
import { tabelaCodigos } from './codigos.mjs';
import { TIPOS_NOVOS_PEDIDO, NOMES_NOVOS, FRACAO_DE_NOVOS, SO_NOVOS, MODELO_NOVOS, regrasNovos } from './pedido-tipos-novos.mjs';

// Reparte N em partes inteiras que somam N, seguindo as proporções (o que sobra vai para a maior parte).
export function repartir(n, pesos) {
  const total = Object.values(pesos).reduce((a, b) => a + b, 0);
  const r = Object.fromEntries(Object.entries(pesos).map(([k, p]) => [k, Math.floor((n * p) / total)]));
  let resto = n - Object.values(r).reduce((a, b) => a + b, 0);
  for (const k of Object.keys(pesos).sort((a, b) => pesos[b] - pesos[a])) { if (resto-- > 0) r[k] += 1; }
  return r;
}

// novos = true: cerca de 30% das questões são dos 6 tipos novos da Etapa 6 (repartidas entre eles); novos = SO_NOVOS: todas.
export function distribuicao(n, novos = false) {
  const nNovos = novos === SO_NOVOS ? n : novos ? Math.round(n * FRACAO_DE_NOVOS) : 0;
  const tipos = { ...repartir(n - nNovos, { multipla_escolha: 60, numerica: 25, verdadeiro_falso: 15 }),
    ...(novos ? repartir(nNovos, Object.fromEntries(TIPOS_NOVOS_PEDIDO.map((t) => [t, 1]))) : {}) };
  const dificuldades = repartir(n, PROPORCAO);
  const comLetra = tipos.multipla_escolha + (tipos.lacuna ?? 0) + (tipos.predicao ?? 0);
  const letras = repartir(comLetra, { A: 1, B: 1, C: 1, D: 1 });
  const verdadeiras = Math.round(tipos.verdadeiro_falso / 2);
  return { tipos, dificuldades, letras, verdadeiras, falsas: tipos.verdadeiro_falso - verdadeiras };
}

const FRAC = '<span class="frac"><span>3</span><span>4</span></span>';
const FRAC2 = '<span class="frac"><span>1</span><span>4</span></span>';
const MODELO = `[
  {
    "tipo": "multipla_escolha",
    "dificuldade": "facil",
    "contextualizada": false,
    "enunciado": "Quanto é ${FRAC} + ${FRAC2}?",
    "alternativas": ["texto A", "texto B", "texto C", "texto D"],
    "correta": "B",
    "explicacao_alternativas": { "A": "motivo do erro A", "C": "motivo do erro C", "D": "motivo do erro D" },
    "explicacao_acerto": "Correto! (conta resolvida em uma ou duas frases)",
    "explicacao_erro": "A resposta certa é ... (como chegar nela)",
    "conta": "3/4 + 1/4"
  },
  {
    "tipo": "numerica",
    "dificuldade": "media",
    "contextualizada": true,
    "enunciado": "... Escreva a resposta como fração irredutível.",
    "resposta": "-1/4",
    "forma": "fracao_irredutivel",
    "erros_previstos": [ { "resposta": "1/4", "motivo": "o que o aluno fez de errado" } ],
    "explicacao_acerto": "Correto! ...",
    "explicacao_erro": "...",
    "conta": "-3/4 + 1/2"
  },
  {
    "tipo": "verdadeiro_falso",
    "dificuldade": "dificil",
    "contextualizada": false,
    "enunciado": "Afirmação completa que pode ser julgada.",
    "correta": false,
    "explicacao_acerto": "Correto, é falso! ...",
    "explicacao_erro": "É falso. ..."
  }
]`;

const lista = (o, nomes = {}) => Object.entries(o).filter(([, v]) => v > 0).map(([k, v]) => `${nomes[k] ?? k}: ${v}`).join('; ');

// Parte do pedido com os códigos (decisão A, Fase 6): a tabela diz como cada questão deve ser e como entregar as imagens.
export function secaoCodigos(codigos) {
  const exemplo = codigos.find((c) => c.imagem)?.codigo ?? codigos[0].codigo;
  return `
## Códigos das questões (obrigatório)

Cada questão do JSON leva o campo \`"codigo"\` com o código da tabela, e **cada código deve ser como a linha dele diz** (tipo, dificuldade,
resposta certa e se leva imagem). Entregue exatamente estes ${codigos.length} códigos, sem trocar nem repetir nenhum.

${tabelaCodigos(codigos)}

### Imagens (só nas linhas "com imagem")

- Na questão, acrescente \`"imagem": { "descricao": "frase que diz o que a imagem mostra" }\` (pelo menos 15 letras). Nas questões sem imagem, não escreva esse campo.
- Entregue **um arquivo .zip** com o JSON das questões e, ao lado, uma imagem **SVG** por questão com imagem, com o nome do código (ex.: \`${exemplo}.svg\`).
- O SVG começa em \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="...">\` (o \`viewBox\` é obrigatório; a imagem se ajusta à tela do celular) e termina em \`</svg>\`.
- Fundo branco (#ffffff). Traço principal #1a1f36, de 2 a 3 px, linhas retas e limpas. Destaque #2a52be; preenchimento #9db4f0 ou #e3e9fb; grade #c9d1e3; alerta #c2410c. Em gráfico com várias séries, nesta ordem: #2a52be, #c2410c, #1e7a46, #6b3fc4, #8a6a00, #0e7490. Legível em preto e branco: diferencie as partes por rótulo ou hachura, não só por cor.\n- Só o desenho e os rótulos que o enunciado precisa: **sem título, sem legenda e sem frase que dê pista ou a resposta** (ex.: "observe os tamanhos" ou "5 colunas × 3 linhas").
- Texto com \`font-family="sans-serif"\` e \`font-size\` de pelo menos 14 num viewBox de uns 400 de largura; números e letras grandes e nítidos. Arquivo de até 80 KB.
- **Proibido** (o arquivo é recusado): \`<script>\`, \`<foreignObject>\`, \`<image>\`, atributos \`onclick\` e parecidos, \`javascript:\`, \`@import\` e qualquer link ou \`url()\` que aponte para fora do arquivo.
- A imagem pode ser figura geométrica, reta numérica, malha ou plano cartesiano (com os eixos numerados e a escala), mapa ou croqui,
  tabela, quadro comparativo, gráfico simples ou esquema: escolha o que deixa a questão mais clara e varie de uma questão para outra.
- Todo número e rótulo da imagem precisa bater com o enunciado e com a resposta certa. A imagem não pode mostrar a resposta pronta.
- O enunciado pode falar "na figura" (só vale nas questões com imagem); sem imagem, não mande olhar figura nenhuma.
`;
}

// Regras 2 e 3: numérica e V/F no pedido comum; os erros mais prováveis dos tipos novos no pedido só deles.
const REGRAS_2_3 = `2. Numérica: "resposta" em texto, como "-3/4", "0,5" ou "12"; "forma" é "fracao_irredutivel" ou "decimal" e o enunciado diz qual forma
   escrever; "erros_previstos" traz de 1 a 3 respostas erradas comuns, cada uma com "motivo", e nenhuma com o mesmo valor da certa
   (se a certa é 1/4, nada de "2/8": o app já pede para simplificar sozinho).
3. Verdadeiro ou falso: "correta" é true ou false (sem aspas). O enunciado é uma afirmação, não uma pergunta.`;
const REGRAS_2_3_SO = `2. Varie os tipos como a tabela manda e aproveite cada um: o tipo precisa fazer sentido para a habilidade, não ser uma múltipla escolha disfarçada.
3. Em ordenar, dois itens nunca têm o mesmo valor (1/2 e 0,5 juntos deixam a questão com duas respostas). Em ligar pares, cada item da
   esquerda combina com um só da direita, e cada um da direita com um só da esquerda.
   Em análise do erro, as linhas depois do erro continuam a partir dele, com a conta certa: só uma linha tem erro novo.`;

export function montarPedido({ habilidade, quantidade, existentes = [], exemplos = [], tiposNovos = false, codigos = [] }) {
  const d = distribuicao(quantidade, tiposNovos);
  const so = tiposNovos === SO_NOVOS;
  const nomesTipo = { multipla_escolha: 'múltipla escolha', numerica: 'numérica', verdadeiro_falso: 'verdadeiro ou falso', ...NOMES_NOVOS };
  const nomesDif = { facil: 'fáceis', media: 'médias', dificil: 'difíceis' };
  const ex = exemplos.length
    ? `\n## Exemplos já aprovados desta habilidade (copie o estilo, não o conteúdo)\n\n\`\`\`json\n${JSON.stringify(exemplos, null, 2)}\n\`\`\`\n` : '';
  const jaTem = existentes.length
    ? `\n## Enunciados que já existem (NÃO repita nem faça variação trivial deles)\n\n${existentes.map((e) => `- ${e}`).join('\n')}\n` : '';
  return `# Pedido: ${quantidade} questões da habilidade ${habilidade.codigo}

Você é professor de Matemática do 9º ano do Ensino Fundamental (Brasil) e vai escrever questões de prática para um aplicativo,
no estilo do SAEB. Escreva em português do Brasil, linguagem simples para alunos de 14 anos, sem emojis.

## Habilidade (matriz SAEB, 9º ano) ${habilidade.codigo}

${habilidade.texto}

## O que entregar

Responda **somente com um JSON** (se houver questões com imagem, envie um .zip com o JSON e as imagens: veja Imagens): uma lista com exatamente ${quantidade} questões, sem texto antes ou depois e sem comentários.
Se puder, envie dentro de um bloco de código. Cada questão segue um dos modelos abaixo${tiposNovos && !so ? ' (mais os tipos novos, mostrados depois das regras)' : ''}:

\`\`\`json
${so ? MODELO_NOVOS : MODELO}
\`\`\`

## Distribuição obrigatória

- Tipos: ${lista(d.tipos, nomesTipo)}.
- Dificuldade: ${lista(d.dificuldades, nomesDif)}.
- Letra da alternativa certa nas questões de ${so ? 'lacuna e predição' : `múltipla escolha${tiposNovos ? ', lacuna e predição' : ''}`}: ${lista(d.letras)} (a certa **não pode** ficar quase sempre em A).${so ? '' : `
- Verdadeiro ou falso: ${d.verdadeiras} verdadeiras e ${d.falsas} falsas.`}
- Cerca de um terço das questões contextualizadas (situação do dia a dia, com "contextualizada": true).${codigos.length ? `
- Apoio visual: ${codigos.filter((c) => c.imagem).length} das ${quantidade} questões com imagem (as linhas "com imagem" da tabela de códigos), mais nas difíceis e médias; nas fáceis, só quando a questão depende da imagem (localizar, identificar uma figura, ler um mapa, uma tabela ou uma reta).` : ''}

## Regras

1. ${so ? 'Lacuna e predição' : 'Múltipla escolha'}: 4 alternativas diferentes entre si; "correta" é A, B, C ou D; "explicacao_alternativas" tem um motivo para **cada
   alternativa errada** (as três letras que não são a certa) e **nenhum** para a certa. As erradas devem vir de erros reais de aluno
   (esquecer o sinal, somar denominadores, trocar operação...), nunca números aleatórios.
${so ? REGRAS_2_3_SO : REGRAS_2_3}
4. "conta": para toda questão de cálculo (${so ? 'lacuna, predição e cálculo guiado' : 'múltipla escolha e numérica'}), escreva a conta que resolve o problema usando só números e
   + - × ÷ ( ) e frações com /, por exemplo "3/4 + 1/2". Ela será conferida por programa: se não bater com a resposta certa, a questão é recusada.
   Decimal com vírgula, nunca com ponto: "(4 + 2) × 0,1" (o programa lê "1.012" como mil e doze).
   Omita "conta" em ${so ? 'ordenar, ligar pares e análise do erro' : 'V/F'}, sem cálculo e sempre que a alternativa certa não for só um número (frase, "Caixa B", "Linha 3", lista de nomes,
   par de coordenadas, expressão como "1 + 0,4").
5. Frações no texto (enunciado, alternativas, explicações): use exatamente \`<span class="frac"><span>3</span><span>4</span></span>\`.
   Potência: \`10<sup>2</sup>\`. Sinal de menos: "−" (U+2212). Multiplicação: "×". Divisão: "÷". Dinheiro: "R$ 12,50".
   Não use LaTeX, Markdown nem outras tags HTML.
6. Cada questão tem uma só resposta certa e dá para resolver sem calculadora. Números pequenos e conferidos duas vezes.
7. "explicacao_acerto" começa com "Correto!"${so ? '' : ' (em V/F falsa: "Correto, é falso!")'} e mostra a conta em 1 ou 2 frases.
   "explicacao_erro" mostra o caminho certo, sem repetir o enunciado.
8. Não escreva os campos "id", "habilidade", "uso", "ativa" nem "fonte": o programa preenche.${codigos.length ? ' O campo "codigo" é o único que você acrescenta.' : ''}
9. Enunciados diferentes entre si: varie números, contextos e o que é pedido. Nada de repetir o mesmo modelo trocando só os números.
   Enunciado, figura e alternativas contam a mesma coisa (4 caixas na tabela = "quatro caixas" no texto; opções listadas no enunciado
   = as mesmas das alternativas). Num mapa plano, y é norte e sul, não altura.
10. Varie bem as situações de **localização**: mapas e croquis de bairro, escola ou parque, rotas, pontos de referência, plantas baixas
   simples, malhas quadriculadas e planos cartesianos com escalas diferentes nos eixos, leitura e interpretação de pares ordenados.
${ex}${jaTem}${codigos.length ? secaoCodigos(codigos) : ''}
${tiposNovos ? regrasNovos(so) : ''}
Antes de responder, refaça cada conta e confirme a letra certa.
`;
}
