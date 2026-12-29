// Símbolos das 4 habilidades de Medidas e das 18 de Geometria com o detalhe dos ícones ilustrados (29/12/2026).
// As figuras respeitam a matemática: ângulos correspondentes, triângulos na mesma razão, quadrados 3, 4 e 5 de Pitágoras.
import { COR, forma, sombra, risco, brilho, bola, caixa } from './icones-ilustrados.js';
import { txt, esfera, grafico, vara } from './simbolos-pecas.js';

const tracejado = (d, cor, largura, passo) => `<path d="${d}" fill="none" stroke="${COR[cor]}" stroke-width="${largura}" stroke-dasharray="${passo}" stroke-linecap="round"/>`;
// Ladrilho com sombra embaixo e brilho em cima.
const ladrilho = (x, y, l, cor) => caixa(x, y, l, l, cor, 1.4) + sombra(`M${x + 0.9} ${y + l - 2.8}h${l - 1.8}v1.9h-${l - 1.8}z`, 0.16) + brilho(`M${x + 2.2} ${y + 2.3}h${(l * 0.3).toFixed(1)}`, 1);
const setor = (d, cor) => forma(d, cor, 1.3);

const MEDIDAS = {
  '9M2.1': `<g transform="rotate(-35 24 22.5)">${forma('M6.5 15h35v15h-35z', 'am')}${sombra('M7.4 26.2h33.2v2.9H7.4z', 0.17)}${risco('M11.5 15.5v5.5M16.5 15.5v3.5M21.5 15.5v5.5M26.5 15.5v3.5M31.5 15.5v5.5M36.5 15.5v3.5', '', 1.6)}${txt(24, 28.2, 'cm', 8.5)}${brilho('M9 17.5v4', 1.2)}</g>`,
  '9M2.2': caixa(11, 10.5, 26, 23.5, 've', 1.5) + sombra('M30.5 11.5h5.6v21.6h-9q4-9 3.4-21.6z', 0.14) + vara('M11 10.5h26v23.5h-26z', 'br', 2.2)
    + tracejado('M11 10.5h26v23.5h-26z', 'co', 1.5, '2.5 3.4') + [[11, 10.5], [37, 10.5], [11, 34], [37, 34]].map(([x, y]) => esfera(x, y, 3.3, 'am')).join(''),
  '9M2.3': [0, 1, 2].flatMap((l) => [0, 1, 2].map((c) => ladrilho(9 + 10 * c, 7.5 + 10 * l, 10, (l + c) % 2 ? 'br' : 'am'))).join(''),
  '9M2.4': forma('M11 12v20.5c0 3 5.5 5.5 13 5.5s13-2.5 13-5.5V12z', 'br') + `<path d="M11.9 20.5c1.5 2.5 6.5 4 12.1 4s10.6-1.5 12.1-4v12c0 2.3-5 4.6-12.1 4.6s-12.1-2.3-12.1-4.6z" fill="${COR.ci}"/>`
    + `<ellipse cx="24" cy="20.8" rx="12.1" ry="3.9" fill="${COR.br}" fill-opacity=".45"/>` + sombra('M31 13h5.1v19.5c0 1.8-2.7 3.3-7 4.1q2.3-9 1.9-23.6z', 0.14)
    + `<ellipse cx="24" cy="12" rx="13" ry="4.7" fill="${COR.br}" stroke="${COR['']}" stroke-width="1.85"/>` + risco('M11.5 20.5c1.5 2.7 6.5 4.3 12.5 4.3s11-1.6 12.5-4.3', '', 1.3) + brilho('M15 27.5v5', 1.5)
};

const PARALELAS = vara('M8.5 14h31M8.5 30.5h31', 'br');
const GEOMETRIA = {
  '9G1.9': PARALELAS + forma('M20 23.5h7v7h-7z', 'am', 1.5) + vara('M20 8v29', 'co'),
  '9G1.10': setor('M28.9 14h8.5a8.5 8.5 0 0 1-12.8 7.4z', 'am') + setor('M19.3 30.5h8.5a8.5 8.5 0 0 1-12.8 7.4z', 'am') + PARALELAS + vara('M32.4 8L15.5 37', 'co'),
  '9G1.5': forma('M24 7L40.5 36.5H7.5z', 'br') + sombra('M24.5 9.6l14.5 26H28q3-12-3.5-26z', 0.1) + setor('M24 7l-4.7 8.4a9.6 9.6 0 0 0 9.4 0z', 'co') + setor('M7.5 36.5l4.7-8.4a9.6 9.6 0 0 1 4.9 8.4z', 'am')
    + setor('M40.5 36.5l-4.7-8.4a9.6 9.6 0 0 0-4.9 8.4z', 'ro') + risco('M24 7L40.5 36.5H7.5z', '', 1.85),
  '9G1.6': forma('M17.5 7l10.5 18.5H7z', 'am') + sombra('M18 9.5l8.4 15H18q3-7 0-15z', 0.16) + brilho('M12.7 19l2.5-4.5', 1.3)
    + caixa(22, 20, 18, 17.5, 'ci', 1) + sombra('M34 21h5.1v15.6h-9q4-6 3.9-15.6z', 0.15) + risco('M22.5 32h5v5', '', 1.4) + brilho('M25 23h4', 1.3),
  '9G1.4': forma('M24 6.5l14 8v16l-14 8-14-8v-16z', 'am') + sombra('M24 22.5l13.3-7.6v15.2z', 0.1) + sombra('M24 22.5l13.3 7.6L24 37.7z', 0.26) + sombra('M24 22.5v15.2l-13.3-7.6z', 0.16)
    + `<path d="M24 7.3L10.7 14.9 24 22.5z" fill="${COR.br}" fill-opacity=".45"/>` + risco('M24 6.5v32M10 14.5l28 16M38 14.5l-28 16', '', 1.2) + bola(24, 22.5, 2.3, 'co', 1.4),
  '9G2.3': forma('M20 7.5L8 36.5h17z', 'am') + sombra('M19.5 12L11 35.5h6.5q2.5-11 2-23.5z', 0.1) + forma('M20 7.5L25 36.5h15.5z', 'br') + sombra('M22 12.5l16.5 23h-8q0-12-8.5-23z', 0.1)
    + setor('M25 36.5l-1.4-8a8.2 8.2 0 0 1 9.6 8z', 'ro') + vara('M20 8.5L24.8 36', 'co', 2),
  '9G1.7': forma('M8 37.5L13.5 24.3 19 37.5z', 'am') + sombra('M14 27.5l3.7 9.1h-3.5q1-4-.2-9.1z', 0.18) + forma('M19.5 37.5L30 12.3 40.5 37.5z', 'am') + sombra('M30.5 15.5l8.7 21.1H31q3-9-.5-21.1z', 0.18)
    + brilho('M25.5 28l3-7', 1.4) + risco('M11.5 20c0-6 3-9 8-10M16 7l4 2.8-3 3.9', 'br', 2.2),
  '9G2.5': tracejado('M15 14.7L38.5 35.5', 'br', 2, '2 4') + risco('M12.5 5.7v-.2M5.8 13h.1M8 8.2l-.2-.2M17 8.2l.2-.2M8 17.5l-.2.2', 'am', 2.2) + esfera(12.5, 12.8, 4.6, 'am')
    + forma('M7.5 35.5h33v3h-33z', 'am', 1.6) + risco('M22 37h16', '', 1.3) + caixa(18.5, 20.1, 5, 15.4, 'co', 1.2) + sombra('M21.5 21h1.1v13.6h-1.9q.9-6 .8-13.6z', 0.2) + caixa(28.5, 29, 4, 6.5, 'ci', 1.1),
  '9G2.6': vara('M17 7.5L10.5 37.5M29 7.5L38 37.5', 'co') + vara('M8.5 13h31M8.5 22.5h31M8.5 32h31', 'br', 2.2)
    + [[15.8, 13], [13.8, 22.5], [11.7, 32], [30.7, 13], [33.5, 22.5], [36.4, 32]].map(([x, y]) => bola(x, y, 2, 'am', 1.2)).join(''),
  '9G2.4': forma('M9 18h9v9H9z', 'ci', 1.6) + forma('M18 27h12v12H18z', 'am', 1.6) + forma('M18 18L27 6l12 9-9 12z', 'co', 1.6) + sombra('M26 27.9h3.1v10.2h-5q2-4 1.9-10.2z', 0.17) + sombra('M32 11l5.8 4.2-8 10.6-2.5-1.9q4.5-6 4.7-12.9z', 0.17)
    + sombra('M15 18.9h2.1v7.2h-3.6q1.5-3 1.5-7.2z', 0.17) + brilho('M27.2 9.2l2.2 1.7M11 20.5h2M20.5 29.5h2.5', 1.1) + forma('M18 18v9h12z', 'br', 1.6) + risco('M18.3 24h2.9v2.7', '', 1.1),
  '9G1.8': bola(24, 22.5, 15.5, 'br', 1.85) + sombra('M38.6 22.5A14.6 14.6 0 0 1 16 34.7c12 1 19-9.5 15.5-24.2a14.6 14.6 0 0 1 7.1 12z', 0.11)
    + risco('M13.5 31.5h21', 'ro', 2.4) + vara('M24 22.5L34.5 12.6', 'co', 2.2) + bola(24, 22.5, 2.6, 'am', 1.5),
  '9G2.7': bola(24, 22.5, 15.7, 'cz', 1.85) + sombra('M38.8 22.5A14.8 14.8 0 0 1 15 34.2q17 1 17.5-24a14.8 14.8 0 0 1 6.3 12.3z', 0.2) + bola(24, 22.5, 11.3, 'br', 1.7)
    + risco('M24 11.5v22M13 22.5h22M16.2 14.7l15.6 15.6M31.8 14.7L16.2 30.3', '', 1) + esfera(24, 22.5, 4, 'co') + brilho('M11 17.5a14 14 0 0 1 4.5-6.2', 1.5),
  '9G1.2': forma('M24 8L9 29.5l12 7.5z', 'am') + forma('M24 8L21 37l18-8.5z', 'am') + sombra('M24.7 10.8L37.2 28.2 22.1 35.4z', 0.24) + tracejado('M9 29.5l18-8.5 12 7.5M27 21L24 8', '', 1.1, '1.8 2.6') + brilho('M14 25.5l5-7', 1.4)
    + [[24, 8], [9, 29.5], [21, 37], [39, 28.5], [27, 21]].map(([x, y]) => bola(x, y, 2.3, 'co', 1.4)).join(''),
  '9G1.3': [[20, 6.5], [11.7, 14.7], [28.3, 14.7], [20, 22.9], [20, 31.1]].map(([x, y]) => ladrilho(x, y, 8.2, 'br')).join('') + ladrilho(20, 14.7, 8.2, 'co'),
  '9G2.8': grafico + tracejado('M18.5 28.5L34 13', 'ro', 2, '1.6 3.6') + bola(18.5, 28.5, 2.9, 'am', 1.5) + bola(34, 13, 2.9, 'am', 1.5) + bola(26.25, 20.75, 3.3, 'co', 1.5),
  '9G1.1': forma('M20 11.5V34H7.5z', 'am') + sombra('M19.1 16v17.1h-6q5-6 6-17.1z', 0.17) + forma('M28 11.5V34h12.5z', 'ci') + sombra('M29.5 16.5l9.2 16.6h-6q-.5-9-3.2-16.6z', 0.15)
    + tracejado('M24 7v31', 'br', 2.2, '2.6 4.2') + brilho('M13 28.5l3-5.5', 1.3),
  '9G2.1': forma('M7.5 23l11-3 11 3 11-3v14.5l-11 3-11-3-11 3z', 'br') + sombra('M18.5 21l10.5 2.8v12.6L18.5 33.6z', 0.12) + tracejado('M11 32.5c5-4 9 1 13-1M31 31l6-4.5', 'ro', 1.6, '1.6 3')
    + risco('M18.5 20.5v14M29.5 23.5v14', '', 1.2) + forma('M24 31c-6.5-8-9-10.8-9-15.3a9 9 0 0 1 18 0c0 4.5-2.5 7.3-9 15.3z', 'co') + sombra('M32.1 15.7c0 4-2 6.5-7.6 13.5 3.5-8 5-14 3-20.9a8 8 0 0 1 4.6 7.4z', 0.17)
    + bola(24, 15.7, 3.6, 'br', 1.6) + brilho('M17.5 14a6.5 6.5 0 0 1 3-4', 1.3),
  '9G2.2': vara('M10 36c9 3.5 20 3.2 28-1.5', 'br', 1.6) + forma('M22 13.5h4.2L16.5 34.5l-2.7 1.7.2-3.2z', 'cz', 1.7) + forma('M22 13.5h4.3l8 15.7-4 1.9z', 'cz', 1.7) + sombra('M24.5 14.5h1.3l7.3 14.3-1.7.8z', 0.2)
    + vara('M18.7 25.5h11', 'am', 1.4) + forma('M30.3 29.7l4.3-2 1.8 3.9.3 4.2-2.9-2.6z', 'co', 1.6) + risco('M24 7.5v2', '', 3) + esfera(24, 12.5, 4.3, 'am')
};

export const SIMBOLOS_GEOMETRIA = { ...MEDIDAS, ...GEOMETRIA };
