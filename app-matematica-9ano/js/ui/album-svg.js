// Imagem de cada figurinha do Álbum (F7.5): um desenho por habilidade, no acabamento pedido (js/ui/colecao/).
// Sem acabamento = ainda não ganhou: aparece o cadeado. Habilidade nova precisa de desenho novo em js/ui/colecao/.

import { svgDaFigurinha, SVG_BLOQUEADA, comoImagem, comoDesenhoVivo } from './colecao/desenhar.js';

export const enderecoFigurinha = (codigo, acabamento) => comoImagem(acabamento ? svgDaFigurinha(codigo, acabamento) : SVG_BLOQUEADA);

export const figurinhaViva = (codigo, acabamento) => comoDesenhoVivo(svgDaFigurinha(codigo, acabamento), 'colecao-viva');

export const svgFigurinha = (codigo, acabamento) =>
  `<img class="figurinha__svg" src="${enderecoFigurinha(codigo, acabamento)}" alt="" width="96" height="96" decoding="async">`;
