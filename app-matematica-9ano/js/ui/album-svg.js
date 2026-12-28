// Imagem de cada figurinha do Álbum (F7.5): um desenho por habilidade, no acabamento pedido (js/ui/colecao/).
// Sem acabamento = ainda não ganhou: aparece a sombra do desenho. Habilidade nova precisa de desenho novo em js/ui/colecao/.

import { svgDaFigurinha, comoImagem, comoDesenhoVivo } from './colecao/desenhar.js';
import { sombraFigurinha } from './colecao/sombra.js';

export const enderecoFigurinha = (codigo, acabamento) => comoImagem(acabamento ? svgDaFigurinha(codigo, acabamento) : sombraFigurinha(codigo));

export const figurinhaViva = (codigo, acabamento) => comoDesenhoVivo(svgDaFigurinha(codigo, acabamento), 'colecao-viva');

export const svgFigurinha = (codigo, acabamento) =>
  `<img class="figurinha__svg" src="${enderecoFigurinha(codigo, acabamento)}" alt="" width="96" height="96" decoding="async">`;
