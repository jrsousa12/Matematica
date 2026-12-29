// Equação do 2º grau no laboratório da equação (L6, só em Explorar): o aluno move as raízes r e s e vê a equação que elas
// formam, x² − (r + s)x + r·s = 0. Funções puras.

import { lei, delta } from './lab-funcao.js';
import { numero } from './lab-numeros.js';

export const LIMITE = 5;
export const coeficientes = ({ r, s }) => ({ tipo: 'parabola', a: 1, b: -(r + s) || 0, c: r * s || 0 });
export const equacao = (p) => `${lei(coeficientes(p)).replace('f(x) = ', '')} = 0`;

export function fraseRaizes(p) {
  const f = coeficientes(p); const d = delta(f);
  if (p.r === p.s) return `Δ = 0: as duas raízes são iguais, x = ${numero(p.r)}. A curva só encosta no eixo.`;
  return `Com a = 1, a soma é ${numero(p.r + p.s)}, o contrário do b, e o produto é ${numero(p.r * p.s || 0)}, igual ao c. Δ = ${d}, positivo: duas raízes.`;
}
