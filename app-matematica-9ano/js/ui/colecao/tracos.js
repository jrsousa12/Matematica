// Algarismos e sinais desenhados como traço (as figurinhas e cartas V4 não usam <text>).
// Cada glifo ocupa 16 de altura: [largura, caminho].
const G = {
  0: [10, 'M5 0C1 0 0 4 0 8C0 12 1 16 5 16C9 16 10 12 10 8C10 4 9 0 5 0Z'],
  1: [6, 'M0 3.6L5 0V16'],
  2: [10, 'M.5 4.2C.5 -1.3 9.5 -1.3 9.5 4.4C9.5 8.2 3 11.4 .5 16H10'],
  3: [10, 'M.8 1.8C3 -.9 9.2 -.5 9.2 3.9C9.2 6.8 6.6 7.7 4.2 7.7C7.2 7.7 10 8.7 10 11.9C10 16.8 2.6 17.2 .2 13.8'],
  5: [10, 'M9 0H2L1.2 7C4 5.2 10 5.7 10 10.7C10 16.6 2.6 17.2 .3 14'],
  6: [10, 'M8.6 .7C4 0 0 4 0 10.6C0 17.8 10 17.8 10 10.8C10 5 2.4 5 .4 9.6'],
  8: [10, 'M5 7.5C1 7.5 .8 0 5 0C9.2 0 9 7.5 5 7.5C-.8 7.5 -.8 16 5 16C10.8 16 10.8 7.5 5 7.5Z'],
  9: [10, 'M1.4 15.3C6 16 10 12 10 5.4C10 -1.8 0 -1.8 0 5.2C0 11 7.6 11 9.6 6.4'],
  ',': [2, 'M1.6 15L.2 19'],
  '=': [9, 'M0 5.4H9M0 10.8H9'],
  '×': [9, 'M0 3.5L9 12.5M9 3.5L0 12.5'],
  '%': [13, 'M11.5 0L1.5 16M3 .6A2.7 2.7 0 1 0 3.1 .6ZM10 10A2.7 2.7 0 1 0 10.1 10Z'],
  '…': [10, 'M0 15.6V15.7M5 15.6V15.7M10 15.6V15.7'],
  m: [14, 'M0 16V6M0 9.4C1 5 7 5 7 9.4V16M7 9.4C8 5 14 5 14 9.4V16'],
  e: [9, 'M.2 10.8H9C9 4.4 0 4.4 0 11C0 17.2 6.6 17.4 8.6 14'],
  i: [1, 'M.5 6.4V16M.5 1.6V1.7'],
  o: [9.5, 'M4.7 5.8C-1.5 5.8 -1.5 16 4.7 16C11 16 11 5.8 4.7 5.8Z'],
};
const n = (v) => String(Math.round(v * 100) / 100);

// Escreve "texto" centrado em (cx, cy), com altura h e traço sw (medidas já na escala do desenho).
export function escrever(texto, cx, cy, h, cor, sw) {
  const s = h / 16, vao = (sw * 1.55) / s, gs = [...texto].map((c) => G[c]);
  let x = -(gs.reduce((t, g) => t + g[0], 0) + vao * (gs.length - 1)) / 2;
  const partes = gs.map(([w, d]) => { const r = `<path transform="translate(${n(x)} -8)" d="${d}"/>`; x += w + vao; return r; });
  return `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n(s)})" stroke="${cor}" stroke-width="${n(sw / s)}">${partes.join('')}</g>`;
}

export const fracao = (a, b, cx, cy, h, cor, sw) =>
  escrever(a, cx, cy - h * 0.75, h, cor, sw) + `<path d="M${n(cx - h * 0.55)} ${cy}H${n(cx + h * 0.55)}" stroke="${cor}" stroke-width="${sw}"/>` + escrever(b, cx, cy + h * 0.75, h, cor, sw);
