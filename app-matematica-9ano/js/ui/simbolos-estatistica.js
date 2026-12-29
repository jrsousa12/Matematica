// Símbolos das 9 habilidades de Estatística e Probabilidade com o detalhe dos ícones ilustrados (29/12/2026).
// O dado tem 1, 2 e 3 pontos à vista (faces opostas somam 7) e a gangorra se apoia na média das quatro bolas.
import { COR, forma, sombra, risco, brilho, bola, caixa } from './icones-ilustrados.js';
import { balao, txt, cartao, esfera, grafico } from './simbolos-pecas.js';

const pinta = (x, y, giro, rx = 2.5, ry = 1.9) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${COR['']}" transform="rotate(${giro} ${x} ${y})"/>`;
const coluna = (x, y, l, base, cor) => caixa(x, y, l, base - y, cor, 1.6) + sombra(`M${x + l - 2.6} ${y + 0.9}h1.7v${(base - y - 1.8).toFixed(1)}h-1.7z`, 0.2) + (base - y > 10 ? brilho(`M${x + 2.2} ${y + 3}v3`, 1.2) : '');
const pessoa = (x, y, r, cor) => forma(`M${x - 1.7 * r} ${y + 3.9 * r}c0-${1.7 * r} ${0.7 * r}-${2.5 * r} ${1.7 * r}-${2.5 * r}s${1.7 * r} ${0.8 * r} ${1.7 * r} ${2.5 * r}z`, cor, 1.7)
  + sombra(`M${x + 0.4 * r} ${y + 1.6 * r}q${1.1 * r} ${0.5 * r} ${1.1 * r} ${2.1 * r}h-${1.1 * r}q${0.4 * r}-${r} 0-${2.1 * r}z`, 0.18) + esfera(x, y, r, 'br');
const visto = (y) => risco(`M15.5 ${y}l1.9 1.9 3.3-3.8`, 've', 2.1) + risco(`M25 ${y}h7.5`, 'cz', 2.2);

export const SIMBOLOS_ESTATISTICA = {
  '9E2.4': forma('M24 6.5l14.5 7.7v16.6L24 38.5 9.5 30.8V14.2z', 'br') + sombra('M24.7 22.3l13-6.9v15l-13 6.9z', 0.2) + sombra('M10.3 15.4l13 6.9v15l-13-6.9z', 0.07)
    + risco('M9.5 14.2L24 22l14.5-7.8M24 22v16.5', '', 1.5) + pinta(24, 14.2, 0, 3.2, 2) + pinta(13.5, 20.8, 62) + pinta(20, 32.3, 62) + pinta(35.2, 19.5, -62, 2.2, 1.6) + pinta(31.2, 26.3, -62, 2.2, 1.6) + pinta(27.2, 33, -62, 2.2, 1.6),
  '9E1.2': cartao(8, 6.5, 32, 31) + risco('M11 13h26M11 20h26M11 27h26', 'cz', 0.8) + coluna(12.5, 21, 6.5, 33.5, 'ci') + coluna(20.8, 10.5, 6.5, 33.5, 'co') + coluna(29, 16, 6.5, 33.5, 've') + risco('M11 33.5h26', '', 2),
  '9E2.1': grafico + risco('M17.5 28.5l5.5-7 5.5 3.5 7-11.5', 'co', 2.5) + [[17.5, 28.5], [23, 21.5], [28.5, 25], [35.5, 13.5]].map(([x, y]) => bola(x, y, 2.4, 'ci', 1.4)).join(''),
  '9E1.5': forma('M24 26.5l6.5 11h-13z', 'ro') + sombra('M24.5 28.7l4.7 8h-4q1.3-4-.7-8z', 0.2) + caixa(7.5, 24, 33, 4, 'br', 1.8) + sombra('M8.4 26.2h31.2a1 1 0 0 1-1 .9H9.3a1 1 0 0 1-.9-.9z', 0.15)
    + esfera(14, 19.8, 4, 'ci') + esfera(22, 19.8, 4, 'ci') + esfera(22, 11.5, 4, 'ci') + esfera(38, 19.8, 4, 'co'),
  '9E1.4': cartao(7.5, 8, 33, 18) + coluna(11.5, 18, 4, 23, 'ci') + coluna(17.5, 14, 4, 23, 'ci') + coluna(23.5, 11, 4, 23, 'co') + coluna(29.5, 15.5, 4, 23, 'ci')
    + risco('M10 33.5h28M14 29.5l-4.5 4 4.5 4M34 29.5l4.5 4-4.5 4', '', 2.5),
  '9E1.1': pessoa(14, 15.5, 4.3, 'ci') + pessoa(34, 15.5, 4.3, 'co') + pessoa(24, 15, 5.8, 'ro'),
  '9E1.3': risco('M31 30l6.5 6.5', '', 6) + risco('M32.5 31.5l4.7 4.7', 'co', 2.7) + bola(22, 20.5, 13.3, 'cz', 1.85) + bola(22, 20.5, 10.3, 'br', 1.5) + sombra('M31.5 20.5a9.5 9.5 0 0 1-14 8.3q10-1 10.7-15.5a9.5 9.5 0 0 1 3.3 7.2z', 0.1) + txt(22, 26.7, '?', 17.5, 'ro') + brilho('M14.8 18a7.5 7.5 0 0 1 3-3.7', 1.3),
  '9E2.3': caixa(9.5, 9, 29, 29.5, 'la', 4) + sombra('M35 10a2.8 2.8 0 0 1 2.7 2.7v22.1a2.8 2.8 0 0 1-2.7 2.7z', 0.18) + caixa(12, 12, 23.5, 23.8, 'br', 1.6) + visto(18.5) + visto(24.8) + visto(31)
    + caixa(18, 6.3, 12, 6.5, 'cz', 2.4) + brilho('M20.5 8.7h4', 1.2),
  '9E2.2': balao + coluna(13, 19, 5.5, 27.5, 'ci') + coluna(21, 11, 5.5, 27.5, 'co') + coluna(29, 15, 5.5, 27.5, 've') + risco('M11.5 27.5h24.5', '', 1.8)
};
