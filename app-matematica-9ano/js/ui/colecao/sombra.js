// Carta ou figurinha que ainda falta: a sombra do próprio desenho, no céu da noite (decisão 3A do professor, 28/12/2026).
// Não precisa de desenho novo: um filtro do SVG troca as cores do desenho Vibrante. Vai para a tela como <img>.
import { FIGURINHAS, CARTAS } from './desenhar.js';
import { acabamentoFigurinha } from './acabamentos-figurinha.js';
import { acabamentoCarta } from './acabamentos-carta.js';

const ESTRELAS = [[16, 20, 1.1], [80, 16, 1.4], [84, 62, 1], [14, 70, 1.3], [50, 12, 0.9], [66, 86, 1.1]];

const montar = (item, acabamento, lado) => {
  const t = acabamento('d', item.unidade, 'vibrante'), k = lado / 96;
  // 1: só o que é cheio (as sombras claras do desenho somem); 2: cada cor vira um tom da noite; 3: contorno fino de luz.
  const tom = '.10 .16 .06 0 .085  .10 .17 .06 0 .10  .16 .26 .10 0 .25';
  const filtro = `<filter id="d_s" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">`
    + `<feComponentTransfer in="SourceGraphic" result="a"><feFuncA type="linear" slope="3" intercept="-1.6"/></feComponentTransfer>`
    + `<feColorMatrix in="a" result="b" type="matrix" values="${tom} 0 0 0 1 0"/>`
    + `<feMorphology in="a" operator="dilate" radius="${(0.9 * k).toFixed(2)}" result="c"/><feFlood flood-color="#8ea2ff"/><feComposite in2="c" operator="in" result="e"/>`
    + `<feMerge><feMergeNode in="e"/><feMergeNode in="b"/></feMerge></filter>`;
  const m = 1.5 * k, r = 18 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${t.defs}${filtro}`
    + `<radialGradient id="d_n" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#4a55c8"/><stop offset=".55" stop-color="#2b2a86"/><stop offset="1" stop-color="#15144e"/></radialGradient></defs>`
    + `<rect x="${m}" y="${m}" width="${lado - 2 * m}" height="${lado - 2 * m}" rx="${r}" fill="url(#d_n)" stroke="#0a0e33" stroke-width="${2.4 * k}"/>`
    + `<rect x="${4 * k}" y="${4 * k}" width="${lado - 8 * k}" height="${lado - 8 * k}" rx="${15.5 * k}" stroke="#8ea2ff" stroke-opacity=".45" stroke-width="${1.2 * k}"/>`
    + ESTRELAS.map(([x, y, q]) => `<circle cx="${x * k}" cy="${y * k}" r="${q * k}" fill="#fff" fill-opacity=".7"/>`).join('')
    + `<g clip-path="url(#d_c)"><g filter="url(#d_s)">${item.body('d', t)}</g></g></svg>`;
};
export const sombraCarta = (nome) => (CARTAS[nome] ? montar(CARTAS[nome], acabamentoCarta, 160) : '');
export const sombraFigurinha = (codigo) => (FIGURINHAS[codigo] ? montar(FIGURINHAS[codigo], acabamentoFigurinha, 96) : '');
