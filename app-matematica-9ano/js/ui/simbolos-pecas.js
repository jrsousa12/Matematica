// Peças dos símbolos detalhados das habilidades (simbolos-numeros.js): letra, mancha de cor, cartão e bola.
// Mesmo traço, sombra e brilho dos ícones ilustrados; cores só dos tokens.
import { COR, sombra, brilho, bola, caixa } from './icones-ilustrados.js';

export const txt = (x, y, valor, tamanho, cor = '') =>
  `<text x="${x}" y="${y}" font-size="${tamanho}" class="simbolo__texto" text-anchor="middle" fill="${COR[cor]}">${valor}</text>`;
export const mancha = (d, cor) => `<path d="${d}" fill="${COR[cor]}"/>`;
// Cartão branco com a sombra do lado direito, base de vários símbolos.
export const cartao = (x, y, l, a, cor = 'br') => caixa(x, y, l, a, cor, 4)
  + sombra(`M${x + l - 5} ${y + 1}h1.5a2.6 2.6 0 0 1 2.6 2.6v${a - 7.2}a2.6 2.6 0 0 1-2.6 2.6h-3.5q2-${a / 2} 2-${a - 2}z`, 0.1);
// Bola com sombra em meia-lua e brilho.
export const esfera = (x, y, r, cor) => bola(x, y, r, cor, 1.7)
  + sombra(`M${x + r - 0.8} ${y}a${r - 0.8} ${r - 0.8} 0 0 1-${(1.5 * r).toFixed(1)} ${(r * 0.78).toFixed(1)}q${r * 1.3} 0 ${r * 1.05}-${(r * 1.45).toFixed(1)}q${(r * 0.4).toFixed(1)} ${(r * 0.2).toFixed(1)} ${(r * 0.45).toFixed(1)} ${(r * 0.67).toFixed(1)}z`)
  + brilho(`M${x - r * 0.6} ${y - r * 0.2}a${r * 0.65} ${r * 0.65} 0 0 1 ${r * 0.45}-${r * 0.45}`, 1.2);
