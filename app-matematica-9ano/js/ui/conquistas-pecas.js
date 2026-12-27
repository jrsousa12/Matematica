// Peças comuns dos desenhos das conquistas: a cor do contorno, a estrela e o número. SVG 120 x 120.

export const K = '#080b26';
export const est = (x, y, r, f = '#ffd23f', w = 2.4) => `<path d="M${[...Array(10)].map((_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * .46 : r;
  return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const num = (t, y, s) => `<text x="60" y="${y}" text-anchor="middle" class="conquista__numero" font-size="${s}" fill="#fff" stroke="${K}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
