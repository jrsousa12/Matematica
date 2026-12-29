// Símbolos das 13 habilidades de Álgebra com o detalhe dos ícones ilustrados (29/12/2026), da mesma família de simbolos-numeros.js.
import { forma, sombra, risco, brilho, bola, caixa } from './icones-ilustrados.js';
import { balao, txt, cartao, esfera, grafico } from './simbolos-pecas.js';

// Prato da balança de dois pratos (apoiado, sem cordas, para o peso aparecer inteiro).
const prato = (x) => risco(`M${x} 26v5`, '', 2) + forma(`M${x - 8} 22.5h16a8 5 0 0 1-16 0z`, 'am', 1.7) + sombra(`M${x + 2} 23.4h5q-1 2.7-5.5 3.1z`, 0.18);
const casa = (x, y, l) => {
  const p = (n) => (n * l).toFixed(1);
  return forma(`M${x} ${y}v-${p(0.6)}l${p(0.5)}-${p(0.45)} ${p(0.5)} ${p(0.45)}v${p(0.6)}z`, 'br', 1.7) + sombra(`M${(x + l * 0.74).toFixed(1)} ${(y - 0.9).toFixed(1)}v-${p(0.62)}l${p(0.2)} ${p(0.18)}v${p(0.44)}z`, 0.1)
    + forma(`M${(x - l * 0.1).toFixed(1)} ${(y - l * 0.56).toFixed(1)}l${p(0.6)}-${p(0.52)} ${p(0.6)} ${p(0.52)}-${p(0.12)} ${p(0.13)}-${p(0.48)}-${p(0.42)}-${p(0.48)} ${p(0.42)}z`, 'co', 1.5)
    + forma(`M${(x + l * 0.36).toFixed(1)} ${y}v-${p(0.34)}h${p(0.28)}v${p(0.34)}z`, 'am', 1.3);
};
export const SIMBOLOS_ALGEBRA = {
  '9A2.2': cartao(8, 6.5, 29, 18.5) + txt(21.5, 20.5, 'x+2', 14.5) + forma('M19 24.5h17.5a3 3 0 0 1 3 3V35a3 3 0 0 1-3 3H19l-5.5-6.8z', 'am', 1.8)
    + sombra('M17 34h21.7v1a2.2 2.2 0 0 1-2.2 2.2H19.3z', 0.15) + txt(28.8, 35.3, 'x=3', 11.5),
  '9A1.4': cartao(8, 6.5, 29, 14) + txt(20, 17.6, 'x+x', 12) + cartao(8, 24, 29, 14, 'ci') + txt(20.5, 35, '2x', 13)
    + esfera(35, 22.3, 6, 'am') + risco('M32.4 20.9h5.2M32.4 23.9h5.2', '', 1.8),
  '9A1.3': esfera(12.8, 33, 4.8, 'ci') + [33, 23].map((y) => esfera(24, y, 4.8, 'ci')).join('') + [33, 23, 13].map((y) => esfera(35.2, y, 4.8, 'am')).join('')
    + risco('M9.5 21c1-6 6-10 13-10.5M19 7.5l3.7 3-3 3.7', 'br', 2),
  '9A1.1': risco('M15.5 30.8h17', '', 2.4) + prato(15.5) + prato(32.5) + forma('M20.8 27.5h6.4l2.6 9.8H18.2z', 'la', 1.8) + sombra('M24.5 28.4h2l2.1 8h-5.5q1.5-4 1.4-8z', 0.17)
    + caixa(10.2, 11.3, 10.6, 10.6, 'co', 2.4) + txt(15.5, 20.3, 'x', 12, 'br')
    + bola(28.5, 18.6, 3.2, 'br', 1.5) + bola(36, 18.6, 3.2, 'br', 1.5) + bola(32.3, 12.5, 3.2, 'br', 1.5),
  '9A1.2': balao + txt(20, 25.5, 'x=', 17) + txt(33, 25.5, '?', 17, 'co') + brilho('M12 11v4', 1.2),
  '9A2.3': cartao(8, 6.5, 32, 31) + risco('M16.5 10c-3 0-3.2 1.5-3.2 4v4c0 2.5-.8 3.7-2.5 3.7 1.7 0 2.5 1.2 2.5 3.7v4c0 2.5.2 4 3.2 4', 'co', 2.4)
    + txt(27, 18.8, 'x+y', 12) + txt(27, 33, 'x−y', 12),
  '9A2.1': casa(8.5, 37.5, 9.5) + casa(20.5, 37.5, 18.5) + risco('M10.5 20c0-6 3-9 9-9M16.5 7.5l3.6 3.5-3.6 3.5', 'br', 2.3),
  '9A1.5': grafico + risco('M15.5 31.5L36 11', 'ro', 2.8) + bola(21, 26, 2.7, 'co', 1.5) + bola(30.5, 16.5, 2.7, 'co', 1.5),
  '9A1.8': grafico + risco('M17 11.5c3 22 13 22 16.5 0', 'ro', 2.6) + risco('M16 30.5l20-13', 'la', 2.6),
  '9A2.5': forma('M19.5 14.5V10h9v4.5z', 'br', 1.6) + forma('M8 24.5l4.5-1.5 3.7-8.5h14.6l5 8.3 4.2 1.7v8.5H8z', 'am')
    + sombra('M8.9 29.5h30.2v2.6H8.9z', 0.17) + forma('M18 17h5v5.5h-7.3zM25.5 17h4l3.3 5.5h-7.3z', 'ci', 1.4) + brilho('M18.7 19.5l1-1.5', 1.1)
    + risco('M11 26.8h26', '', 2.1).replace('stroke-linecap="round"', 'stroke-linecap="butt" stroke-dasharray="2.6 2.6"') + bola(15.8, 33.3, 4.2, 'cz', 1.7) + bola(32.2, 33.3, 4.2, 'cz', 1.7) + bola(15.8, 33.3, 1.4, 'br', 1) + bola(32.2, 33.3, 1.4, 'br', 1),
  '9A1.6': caixa(8, 11, 26, 26.5, 'am', 2.5) + sombra('M28.5 12h3a1.6 1.6 0 0 1 1.6 1.6v21.3a1.6 1.6 0 0 1-1.6 1.6H23q5.5-9 5.5-24.5z', 0.16) + brilho('M11.5 15v5', 1.4)
    + txt(19.5, 31, 'x²', 18) + esfera(33.5, 14, 7.3, 'co') + txt(33.5, 18.6, '?', 13, 'br'),
  '9A1.7': cartao(12, 6.5, 24, 17) + txt(23, 20.8, 'x²', 16) + risco('M19 24l-3 4M29 24l3 4', '', 1.9) + esfera(14.5, 31.5, 6.6, 'am') + esfera(33.5, 31.5, 6.6, 'co')
    + risco('M11.5 31.5h6M14.5 28.5v6', '', 2) + risco('M30.5 31.5h6', 'br', 2.2),
  '9A2.4': forma('M7.5 34h33v2.5a2 2 0 0 1-2 2h-29a2 2 0 0 1-2-2z', 'am', 1.7) + sombra('M8.3 36h31.4v.5a1.2 1.2 0 0 1-1.2 1.2h-29a1.2 1.2 0 0 1-1.2-1.2z', 0.18)
    + risco('M10.5 30C13 5 25 3 31 16', 'br', 2.4).replace('/>', ' stroke-dasharray=".1 4.6"/>') + bola(32.5, 24, 7.3, 'la', 1.85)
    + sombra('M39 24a6.5 6.5 0 0 1-10.5 5.2q7-1 7-10.7a6.5 6.5 0 0 1 3.5 5.5z', 0.17) + risco('M25.5 23.5c4 2 10 2 14 0M32 16.8c-2 4-2 10 .5 14.4', '', 1.3) + brilho('M27.7 21a5.5 5.5 0 0 1 2-2', 1.2)
};
