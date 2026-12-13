// Álbum de figurinhas (F7.5): uma figurinha exclusiva por habilidade, colada ao dominar.
// Funções puras: sem acesso ao DOM nem ao banco.

const EIXO_NOME = {
  N: 'Números',
  A: 'Álgebra',
  G: 'Geometria',
  M: 'Grandezas e Medidas',
  E: 'Probabilidade e Estatística'
};

// Extrai o eixo do código SAEB/BNCC (ex.: "9N1.5" -> "N", "EF09MA01" -> "N").
export function eixoDaHabilidade(codigo) {
  const m = /^9([NAGME])/i.exec(String(codigo || ''));
  return m ? m[1].toUpperCase() : 'N';
}

export function nomeEixo(eixo) {
  return EIXO_NOME[eixo] || 'Matemática';
}

// Gera a lista de figurinhas do álbum ordenada por bimestre e ordem.
export function figurinhasDoAlbum(habilidades = [], dominio = []) {
  const dom = new Map(dominio.map((d) => [d.habilidade, d]));
  const ordenadas = [...habilidades].sort((a, b) => (a.bimestre - b.bimestre) || ((a.ordem || 0) - (b.ordem || 0)));
  return ordenadas.map((h, i) => {
    const d = dom.get(h.codigo);
    const colada = Boolean(d && (d.situacao === 'dominada' || d.medalha === 'prata' || d.medalha === 'ouro'));
    const eixo = eixoDaHabilidade(h.codigo);
    return {
      numero: i + 1,
      etiqueta: `#${String(i + 1).padStart(2, '0')}`,
      codigo: h.codigo,
      titulo: h.titulo,
      bimestre: h.bimestre,
      eixo,
      eixoNome: nomeEixo(eixo),
      simbolo: i % 10,
      colada,
      medalha: d?.medalha ?? null
    };
  });
}

export function resumoAlbum(figurinhas) {
  const porBimestre = [1, 2, 3, 4].map((b) => {
    const itens = figurinhas.filter((f) => f.bimestre === b);
    return { bimestre: b, itens, coladas: itens.filter((f) => f.colada).length, total: itens.length };
  }).filter((b) => b.total > 0);
  return {
    total: figurinhas.length,
    coladas: figurinhas.filter((f) => f.colada).length,
    porBimestre
  };
}
