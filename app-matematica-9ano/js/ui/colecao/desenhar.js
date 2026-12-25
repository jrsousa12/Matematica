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

// Figurinha que ainda falta: o cadeado, igual para todas.
export const SVG_BLOQUEADA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none">'
  + '<rect x="1.5" y="1.5" width="93" height="93" rx="18" fill="#1e293b" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + '<rect x="34" y="45" width="28" height="22" rx="5" fill="#334155" stroke="#64748b" stroke-width="2.2"/>'
  + '<path d="M40 45V38A8 8 0 0 1 56 38V45" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>'
  + '<circle cx="48" cy="55" r="3" fill="#94a3b8"/></svg>';

// Parado, a faixa de luz ficaria atravessada no desenho: sai.
export const comoImagem = (svg) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/<g class="anim-faixa[^>]*>.*?<\/g>/, ''))}`;

// classe: 'colecao-viva', mais 'colecao-viva--carta' nas cartas (o movimento anda conforme o tamanho do desenho).
export const comoDesenhoVivo = (svg, classe) => svg.replace('<svg ', `<svg class="${classe}" aria-hidden="true" `);
