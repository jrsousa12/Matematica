// Peças dos símbolos detalhados das habilidades (simbolos-numeros.js, simbolos-algebra.js, simbolos-geometria.js, simbolos-estatistica.js): letra, mancha de cor, cartão e bola.
// Mesmo traço, sombra e brilho dos ícones ilustrados; cores só dos tokens.
import { COR, forma, risco, sombra, brilho, bola, caixa } from './icones-ilustrados.js';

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
// Papel quadriculado com os dois eixos, para os gráficos.
export const grafico = cartao(8, 6.5, 32, 31) + risco('M20.5 9v26M28 9v26M34.5 9v26M11 13h26M11 20h26M11 26h26', 'cz', 0.7) + risco('M14 10v23h23', '', 2);
// Vareta: linha grossa colorida com contorno, para retas e segmentos.
export const vara = (d, cor, largura = 2.5) => risco(d, '', largura + 2.4) + risco(d, cor, largura);
// Balão de fala, para montar equação e argumentar.
export const balao = forma('M12 6.5h24a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H23l-7.5 7v-7H12a4 4 0 0 1-4-4v-17a4 4 0 0 1 4-4z', 'br')
  + sombra('M34.5 7.5H36a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3h-5q3.5-10 3.5-23z', 0.1);
