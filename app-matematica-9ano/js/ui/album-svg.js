// Desenho de cada figurinha do Álbum (F7.5): um por habilidade, em icons/figurinhas/<código>.svg
// (feitos por materiais/figurinhas/gerar.py). Habilidade nova precisa de desenho novo, e ele entra no sw.js.

export const arquivoFigurinha = (codigo) => `icons/figurinhas/${encodeURIComponent(codigo)}.svg`;

export const svgFigurinha = (fig) => `<img class="figurinha__svg" src="${arquivoFigurinha(fig.codigo)}" alt="" width="96" height="96" decoding="async">`;
