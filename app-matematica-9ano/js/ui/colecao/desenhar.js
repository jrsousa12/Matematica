// Monta o SVG de uma figurinha ou carta no acabamento pedido. Um desenho por item; o acabamento só troca as cores.
// Na coleção, vai para a tela como <img> com o SVG dentro: parado, e os ids de um desenho não se misturam com os de outro.
// No detalhe aberto (um por vez), vai como <svg> na página, para se mexer (css/colecao-viva.css).

import { acabamentoFigurinha } from './acabamentos-figurinha.js';
import { acabamentoCarta } from './acabamentos-carta.js';
import { FIGURINHAS_NA } from './figurinhas-na.js';
import { FIGURINHAS_GME } from './figurinhas-gme.js';
import { CARTAS_1 } from './cartas-1.js';
import { CARTAS_2 } from './cartas-2.js';

export const FIGURINHAS = { ...FIGURINHAS_NA, ...FIGURINHAS_GME };
export const CARTAS = { ...CARTAS_1, ...CARTAS_2 };

const montar = (item, acabamento, lado, estilo) => {
  const t = acabamento('d', item.unidade, estilo);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" fill="none" stroke-linecap="round" stroke-linejoin="round">`
    + `<defs>${t.defs}</defs>${t.moldura}<g clip-path="url(#d_c)">${t.fundo}${item.body('d', t)}${t.overlay}</g></svg>`;
};

export const svgDaFigurinha = (codigo, estilo) => (FIGURINHAS[codigo] ? montar(FIGURINHAS[codigo], acabamentoFigurinha, 96, estilo) : '');
export const svgDaCarta = (nome, estilo) => (CARTAS[nome] ? montar(CARTAS[nome], acabamentoCarta, 160, estilo) : '');

// Parado, a faixa de luz ficaria atravessada no desenho: sai.
export const comoImagem = (svg) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/<g class="anim-faixa[^>]*>.*?<\/g>/, ''))}`;

// classe: 'colecao-viva', mais 'colecao-viva--carta' nas cartas (o movimento anda conforme o tamanho do desenho).
export const comoDesenhoVivo = (svg, classe) => svg.replace('<svg ', `<svg class="${classe}" aria-hidden="true" `);
