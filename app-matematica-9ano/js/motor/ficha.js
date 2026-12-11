// Ficha-resumo (V6.5c): regras puras, sem tela. Junta os dados de uma lição (formato novo com `ficha`
// ou lição provisória, montada dos textos) e quebra texto em linhas para o desenho da imagem.

// HTML simples do conteúdo (frac, sup, sub, [[ ]]) em texto corrido, para desenhar na imagem.
export function textoPlano(html) {
  return String(html ?? '')
    .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2')
    .replace(/<sup>(.*?)<\/sup>/g, (_, x) => [...x].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? `^${c}`).join(''))
    .replace(/<sub>(.*?)<\/sub>/g, '_$1')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\[\[(.+?)\]\]/g, '$1')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const resposta = (passos = []) => (passos.find((p) => /^Resposta:/i.test(p)) || '').replace(/^Resposta:\s*/i, '');

// { titulo, topicos[], exemplos[{ enunciado, resposta }], cuidado } (HTML do autor; cuidado pode ser '')
export function dadosFicha(licao) {
  const f = licao.ficha;
  if (f?.topicos?.length) {
    return { titulo: licao.titulo, topicos: f.topicos, exemplos: f.exemplo ? [f.exemplo] : [], cuidado: f.cuidado || '' };
  }
  const telas = licao.telas || [];
  const atencao = telas.find((t) => t.tipo === 'atencao');
  return {
    titulo: licao.titulo,
    topicos: telas.filter((t) => t.tipo === 'texto' || t.tipo === 'ideia').map((t) => t.texto),
    exemplos: telas.filter((t) => t.tipo === 'exemplo').map((t) => ({ enunciado: t.enunciado, resposta: resposta(t.passos) })),
    cuidado: atencao ? atencao.certo : ''
  };
}

// Quebra o texto em linhas que cabem na largura; medir(texto) devolve a largura (no canvas, measureText).
export function quebrarLinhas(texto, largura, medir) {
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(' ').filter(Boolean)) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (atual && medir(tentativa) > largura) { linhas.push(atual); atual = palavra; } else atual = tentativa;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

export const nomeArquivoFicha = (codigo) => `ficha-${String(codigo).replace(/[^\w.-]/g, '')}.png`;
