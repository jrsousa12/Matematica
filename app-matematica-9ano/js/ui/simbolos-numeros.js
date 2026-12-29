// Símbolos das 15 habilidades de Números com o detalhe dos ícones ilustrados (29/12/2026): linha fina, sombra à direita e brilho.
// Quadro de 48 x 48, desenho útil de 7 a 41 por 6 a 39. Usa as peças de icones-ilustrados.js e só as cores dos tokens.
import { forma, sombra, risco, brilho, bola, caixa } from './icones-ilustrados.js';
import { txt, mancha, cartao, esfera } from './simbolos-pecas.js';

// Tecla de calculadora com o sinal da conta.
const tecla = (x, y, cor, sinal) => caixa(x, y, 14.5, 14, cor, 3.6)
  + sombra(`M${x + 1} ${y + 10.5}h12.5v.5a2.3 2.3 0 0 1-2.3 2.3H${x + 3.3}a2.3 2.3 0 0 1-2.3-2.3z`, 0.2) + risco(sinal, 'br', 2.4);
const barra = (y, cortes) => caixa(8, y, 32, 11.5, 'br', 3) + mancha(`M11 ${y + 0.8}h13v9.9H11a2.2 2.2 0 0 1-2.2-2.2V${y + 3}a2.2 2.2 0 0 1 2.2-2.2z`, 'am')
  + sombra(`M8.9 ${y + 8.2}h30.2a2.2 2.2 0 0 1-2.1 2.5H11a2.2 2.2 0 0 1-2.1-2.5z`, 0.14) + brilho(`M11.5 ${y + 3}h8`, 1.2) + risco(cortes.map((x) => `M${x} ${y}v11.5`).join(''), '', 1.5);

export const SIMBOLOS_NUMEROS = {
  '9N1.5': tecla(8.5, 7.5, 'co', 'M15.7 11v6M12.7 14h6') + tecla(25, 7.5, 'ro', 'M29.2 14h6')
    + tecla(8.5, 23.5, 've', 'M13.6 28l4.3 4.3M17.9 28l-4.3 4.3') + tecla(25, 23.5, 'la', 'M29.2 30.2h6M32.2 26.9v.1M32.2 33.5v.1'),
  '9N2.1': caixa(18, 8.5, 8, 8, 'co', 1.8) + caixa(26.5, 6.5, 8, 10, 've', 1.8) + brilho('M20 11h2.5M28.5 9h2.5', 1.1)
    + forma('M13.5 14.5H40l-3.7 12.8H17z', 'am') + sombra('M34 15.4h4.8L35.7 26.4H29q4-4.5 5-11z', 0.16)
    + risco('M7 8.5h4.3l6.2 22.3h18', '', 2.1) + risco('M22.3 15l1.2 12M31 15l-1.2 12M15.5 20.7h22.3', '', 1.2) + brilho('M16.3 17h4', 1.2)
    + bola(20.5, 35, 3, 'br', 1.7) + bola(33, 35, 3, 'br', 1.7) + bola(20.5, 35, 0.9, 'cz', 0.9) + bola(33, 35, 0.9, 'cz', 0.9),
  '9N1.1': cartao(9, 7, 25, 21) + txt(21, 23.7, '10', 18) + forma('M17 25h19.5a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H17l-4.5-6.5z', 'am', 1.8)
    + sombra('M15 34h23.7v1a2.2 2.2 0 0 1-2.2 2.2H17.3z', 0.15) + txt(27.4, 35.4, 'dez', 11.5) + brilho('M12 11v5', 1.2),
  '9N1.2': cartao(9, 6.5, 30, 17) + txt(23.5, 20.5, '2,5', 16.5)
    + [8, 20].map((x) => caixa(x, 27, 10, 10, 'ro', 2.2) + sombra(`M${x + 1} ${34}h8v.7a1.3 1.3 0 0 1-1.3 1.3H${x + 2.3}a1.3 1.3 0 0 1-1.3-1.3z`, 0.2) + brilho(`M${x + 2.4} 29.3h3`, 1.1)).join('')
    + caixa(32, 27, 6.5, 10, 'am', 2.2) + sombra('M33 34h4.5v.7a1.3 1.3 0 0 1-1.3 1.3h-1.9A1.3 1.3 0 0 1 33 34.7z', 0.18),
  '9N1.7': forma('M22.5 24V9.5a14.5 14.5 0 1 0 14.5 14.5z', 'am') + sombra('M36 24.9a13.6 13.6 0 0 1-23.5 8.3q14 3 18.2-8.3z', 0.16)
    + risco('M22.5 24v14.5M22.5 24H8', '', 1.5) + brilho('M11.6 19.5a11.5 11.5 0 0 1 6-6.2', 1.4)
    + forma('M26.5 20V6.5A13.5 13.5 0 0 1 40 20z', 'br') + sombra('M39 19.1h-8.5q4.5-3 5.2-7.6 2.9 3 3.3 7.6z', 0.1),
  '9N1.8': barra(8, [24]) + barra(25, [16, 24, 32]),
  '9N1.9': cartao(8, 7, 17, 17) + txt(16.3, 20.7, '½', 15.5) + esfera(31.5, 29, 8.5, 'am') + txt(31.5, 33.7, '%', 13.5)
    + risco('M28.5 10.5c5 0 7.5 1.8 7.5 6M33 14l3 3.3 3-3.3', '', 2.2) + risco('M19.5 35.5c-5 0-7.5-1.8-7.5-6M9 32l3-3.3 3 3.3', '', 2.2),
  '9N1.4': caixa(7, 25, 34, 11.5, 'br', 3) + sombra('M8 33h32v.7a2.1 2.1 0 0 1-2.1 2.1H10.1A2.1 2.1 0 0 1 8 33.7z', 0.12)
    + risco('M11.5 25.5v5M16.5 25.5v3.5M21.5 25.5v5M31.5 25.5v5M36.5 25.5v3.5', '', 1.6)
    + forma('M26 28c-5.5-7-7.5-9.5-7.5-13a7.5 7.5 0 0 1 15 0c0 3.5-2 6-7.5 13z', 'co') + sombra('M32.7 15c0 3-1.7 5.3-6.5 11.5 2.3-6 4.3-10.5 3-17.4a6.6 6.6 0 0 1 3.5 5.9z', 0.17)
    + bola(26, 15, 3, 'br', 1.5) + brilho('M20.7 13.5a5.3 5.3 0 0 1 2.3-3.5', 1.3),
  '9N2.3': forma(estouro(24, 22.5, 16.5, 13.5), 'co') + sombra('M38.2 20l1.3 3.5-2.5 3.7-.5 4.2-4 1.5-3 3.2-4.3-.8-3 1.5q14-4.5 13.5-19.5z', 0.16)
    + txt(24, 29.3, '%', 20, 'br') + brilho('M12.5 19.5a12 12 0 0 1 5.5-7', 1.4),
  '9N1.11': risco('M24 13.5L14.5 30.5M24 13.5l9.5 17', '', 2.2) + esfera(24, 13.5, 7.2, 'am') + esfera(14.5, 30.5, 7, 'br') + esfera(33.5, 30.5, 7, 'br')
    + txt(24, 18, '6', 12.5) + txt(14.5, 34.9, '2', 12.5) + txt(33.5, 34.9, '3', 12.5),
  '9N2.4': bola(17.8, 22.5, 11, 'co', 1.85) + bola(30.2, 22.5, 11, 'br', 1.85) + sombra('M40.2 22.5a10 10 0 0 1-13.5 9.4q9.5-3 9.7-17.2a10 10 0 0 1 3.8 7.8z', 0.12)
    + forma('M24 13.4a11 11 0 0 1 0 18.2a11 11 0 0 1 0-18.2z', 'am', 1.8) + sombra('M24.3 14.8a10 10 0 0 1 0 15.4q2-7 0-15.4z', 0.2) + brilho('M10 20a8.5 8.5 0 0 1 4-5', 1.4),
  '9N1.3': bola(22, 21, 14.5, 'ro', 1.85) + sombra('M35.6 21a13.6 13.6 0 0 1-20 12c10.5 0 16.5-9.5 14.3-23a13.6 13.6 0 0 1 5.7 11z', 0.17)
    + txt(20.8, 27, 'π', 23, 'br') + brilho('M11.3 17a11.5 11.5 0 0 1 5-6', 1.4) + esfera(34.2, 32, 6.6, 'am') + txt(34.2, 35.7, '½', 10.5),
  '9N1.10': cartao(8, 6.5, 29, 17.5) + txt(21.5, 21.5, '0,3', 15.5) + risco('M25.2 9.4h5', 'co', 2.2) + esfera(32, 31.5, 7.6, 'am') + txt(32, 35.6, '⅓', 12)
    + risco('M21 35.5c-5.5 .5-8.5-1.5-8.5-6.5M9.5 31.5l3-3 3 3', '', 2.2),
  '9N1.6': caixa(8.5, 13, 24, 24.5, 'ro', 5) + sombra('M27.5 14h1a3.1 3.1 0 0 1 3.1 3.1v16.3a3.1 3.1 0 0 1-3.1 3.1H23q4.5-9 4.5-22.5z', 0.17) + brilho('M12.5 17v5', 1.4)
    + txt(20.5, 33.5, '2', 23, 'br') + esfera(33.5, 14, 7.5, 'am') + txt(33.5, 18.7, '3', 13),
  '9N2.2': '<g transform="translate(.6 .8) scale(.94)">' + forma('M14 8.5l-7 4.5 2.7 6 3.3-1.5V30h14V17.5l3.3 1.5 2.7-6-7-4.5c-2 3.5-10 3.5-12 0z', 'am') + sombra('M24 11.8q1.6-.7 2.2-1.9l5.6 3.6-2 4.2-3.7-1.7v13.1h-4.6q3-7.5 2.5-17.3z', 0.15)
    + risco('M13.8 21h12.3M13.8 24.5h12.3', 'br', 1.9) + brilho('M10.3 14l3.7-2.5', 1.3)
    + forma('M25 21.5h14.5l1.5 16.5h-6.3l-2.3-9-2.3 9H23.8z', 'co') + sombra('M35.5 22.4h3.2l1.4 14.7h-3.5z', 0.16) + risco('M25 25h14.7', '', 1.3) + brilho('M27.5 28l-.7 5.5', 1.2) + '</g>'
};

// Selo de oferta: círculo com 12 pontas arredondadas pela junta da linha.
function estouro(x, y, fora, dentro) {
  return `M${Array.from({ length: 24 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 12;
    const r = i % 2 ? dentro : fora;
    return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join('L')}Z`;
}
