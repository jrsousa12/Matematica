// Parte da ficha do lote que trata das imagens (plano materiais/plano-fase6-motores.md, passo 6.1f): linhas por questão, resumo no topo
// e atualização da ficha quando o Claude confere uma imagem (sem refazer a ficha toda). Funções puras. Testes em imagens.test.mjs.
// A conferência fica em conferencia.json: { "<id do rascunho>": { "estado": "ok" | "problema", "motivo": "..." } }.

export const MARCA_CONFERENCIA = '_Conferência da imagem:_';
export const MARCA_RESUMO = '- Imagens: ';

export function textoConferencia(c) {
  if (!c) return 'sem conferência';
  return c.estado === 'ok' ? 'rótulos conferidos' : `PROBLEMA: ${c.motivo}`;
}

// { conferidas, problemas, faltam: [ids] } para as questões que têm imagem.
export function resumoImagens(questoes, conferencia = {}) {
  const ids = questoes.filter((q) => q.imagem).map((q) => q.id);
  return {
    total: ids.length,
    conferidas: ids.filter((i) => conferencia[i]?.estado === 'ok').length,
    problemas: ids.filter((i) => conferencia[i]?.estado === 'problema').length,
    faltam: ids.filter((i) => !conferencia[i]),
  };
}

export const linhaResumo = (r) => `${MARCA_RESUMO}${r.conferidas} conferidas, ${r.problemas} com problema, ${r.faltam.length} sem conferência`;

const tamanho = (i) => (i ? `${i.largura} × ${i.altura} px, ${i.kb} KB${i.reduzida ? ' (reduzida)' : ''}` : 'tamanho não registrado');

// Linhas da questão com imagem. caminho = pasta das imagens do lote vista da ficha (link relativo, abre no GitHub e no app do Claude).
export function linhasImagem(q, info, conferencia, caminho) {
  return [`![${q.imagem.descricao}](${caminho}/${q.id}.webp)`, `_Imagem:_ ${q.imagem.descricao} ${tamanho(info)}`, `${MARCA_CONFERENCIA} ${textoConferencia(conferencia)}`];
}

// Troca, na ficha pronta, a linha de conferência de cada questão e o resumo do topo.
export function atualizarFicha(md, questoes, conferencia) {
  let atual = null;
  return md.split('\n').map((l) => {
    const t = /^### (\S+)/.exec(l);
    if (t) atual = t[1];
    if (l.startsWith(MARCA_CONFERENCIA)) return `${MARCA_CONFERENCIA} ${textoConferencia(conferencia[atual])}`;
    if (l.startsWith(MARCA_RESUMO)) return linhaResumo(resumoImagens(questoes, conferencia));
    return l;
  }).join('\n');
}
