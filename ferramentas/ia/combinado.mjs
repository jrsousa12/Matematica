// Pedido combinado (21/12/2026): um só texto para o Gemini cobrir várias habilidades, e uma só resposta de volta.
// Serve para fechar as 5 questões do 2º bimestre e subir o apoio visual das habilidades antigas (apoio visual de 50%
// depois de acrescentar as questões novas, todas com imagem: k >= n - 2v). Funções puras, testadas em combinado.test.mjs.

// habilidade e quantas questões novas (todas com imagem). Conta feita com contar-questoes.mjs (n = total, v = com figura).
export const PLANO_COMBINADO = [
  { habilidade: '9N1.11', quantidade: 32 },   // n 50, v 9
  { habilidade: '9N1.8', quantidade: 12 },    // n 52, v 20
  { habilidade: '9N1.7', quantidade: 4 },     // n 50, v 23
  { habilidade: '9N1.9', quantidade: 4 },     // n 52, v 24
  { habilidade: '9N1.10', quantidade: 2 },    // n 48, v 23 (faltam 2 para a meta)
  { habilidade: '9A2.2', quantidade: 2 },     // n 48, v 23 (faltam 2 para a meta)
  { habilidade: '9A2.3', quantidade: 1 },     // n 49, v 24 (falta 1 para a meta)
  { habilidade: '9G1.9', quantidade: 3 },     // n 53, v 25
  { habilidade: '9G1.1', quantidade: 1 },     // n 53, v 26
  { habilidade: '9G1.2', quantidade: 1 },
  { habilidade: '9G1.5', quantidade: 1 },
  { habilidade: '9G1.6', quantidade: 1 },
  { habilidade: '9G1.7', quantidade: 1 },
  { habilidade: '9G2.1', quantidade: 1 },
  { habilidade: '9A1.5', quantidade: 1 },
  { habilidade: '9A1.6', quantidade: 1 },
];

// Número do lote nos códigos (9N1.11-L5-01...): um só para o pedido combinado.
export const NUMERO_COMBINADO = 5;

export const habilidadeDoCodigo = (codigo) => (typeof codigo === 'string' ? codigo.split('-L')[0] : undefined);

// Texto único: cabeçalho explicando que as partes formam uma só lista, e depois cada parte (o pedido da habilidade).
export function montarCombinado(partes) {
  const total = partes.reduce((s, p) => s + p.quantidade, 0);
  const cabecalho = [
    `# Pedido combinado: ${total} questões novas em ${partes.length} habilidades`,
    '',
    'Você vai responder a este pedido inteiro de uma vez. Ele tem uma parte por habilidade (cada uma com a sua tabela de códigos).',
    'Atenção: nas partes, a frase "uma lista com exatamente N questões" vale só para aquela parte. A resposta é UMA lista só, com todas as questões de todas as partes,',
    `somando ${total}, e UM arquivo .zip com o JSON e as imagens SVG (uma por questão, com o código da questão). Todas as questões levam imagem.`,
    '',
  ].join('\n');
  const blocos = partes.map((p, i) => `\n---\n\n## Parte ${i + 1} de ${partes.length}: ${p.habilidade} (${p.quantidade} questões)\n\n${p.texto}`);
  return cabecalho + blocos.join('\n');
}

// Separa a lista de volta por habilidade. Itens sem código vão à parte (para o professor ver).
// Devolve { porHabilidade: Map<habilidade, { lista[], arquivos: Map<código, {nome, buf}>}>, semCodigo: [] }.
export function dividirPorHabilidade(lista, arquivos) {
  const porHabilidade = new Map(), semCodigo = [];
  const pasta = (h) => {
    if (!porHabilidade.has(h)) porHabilidade.set(h, { lista: [], arquivos: new Map() });
    return porHabilidade.get(h);
  };
  for (const item of lista) {
    const h = habilidadeDoCodigo(item?.codigo);
    if (!h) { semCodigo.push(item); continue; }
    pasta(h).lista.push(item);
  }
  for (const [cod, arq] of arquivos) {
    const h = habilidadeDoCodigo(cod);
    if (h) pasta(h).arquivos.set(cod, arq);
  }
  return { porHabilidade, semCodigo };
}
