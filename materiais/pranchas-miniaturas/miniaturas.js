// Miniaturas de "Jogos e laboratórios": um desenho por jogo e por laboratório (160 x 90).
// Jogos no céu, laboratórios no papel quadriculado. Só cores de token (--ic-* e --mini-*).

const T = 'stroke="var(--ic-contorno)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const cor = (c) => `fill="var(--ic-${c})"`;
const caixa = (x, y, l, a, c, r = 6) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" ${cor(c)} ${T}/>`;
const bola = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" ${cor(c)} ${T}/>`;
const forma = (d, c) => `<path d="${d}" ${cor(c)} ${T}/>`;
const risco = (d, c = 'contorno', e = 2.5) => `<path d="${d}" fill="none" stroke="var(--ic-${c})" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
const traco = (d) => `<path d="${d}" fill="none" stroke="var(--mini-traco)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const letra = (x, y, t, n = 16, c = 'var(--ic-contorno)') => `<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" fill="${c}">${t}</text>`;
const estrela = (x, y, r, c) => {
  const p = [...Array(10)].map((_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r;
    return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  });
  return forma(`M${p.join('L')}Z`, c);
};
const dado = (x, y, l, c) => caixa(x, y, l, l, c, 7) + [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]]
  .map(([a, b]) => `<circle cx="${x + a * l}" cy="${y + b * l}" r="${l * .085}" fill="var(--ic-contorno)"/>`).join('');

const JOGOS = {
  decida: () => caixa(53, 14, 54, 62, 'branco', 9) + letra(80, 53, '√2', 24)
    + bola(26, 45, 17, 'coral') + risco('M20 39l12 12M32 39l-12 12', 'contorno', 4)
    + bola(134, 45, 17, 'verde') + risco('M126 46l6 6 10-12', 'contorno', 4),
  memoria: () => caixa(14, 18, 30, 54, 'roxo') + estrela(29, 45, 9, 'amarelo') + caixa(48, 12, 30, 54, 'branco') + letra(63, 45, '2³', 17)
    + caixa(82, 12, 30, 54, 'branco') + letra(97, 45, '8', 19) + caixa(116, 18, 30, 54, 'roxo') + estrela(131, 45, 9, 'amarelo')
    + risco('M63 74c8 7 26 7 34 0', 'amarelo', 3),
  mitos: () => forma('M22 12h116a9 9 0 0 1 9 9v32a9 9 0 0 1-9 9H66L50 77V62H22a9 9 0 0 1-9-9V21a9 9 0 0 1 9-9z', 'branco')
    + letra(80, 43, '(a+b)² = a²+b²', 15) + bola(136, 66, 15, 'amarelo') + letra(136, 73, '?', 20),
  classifique: () => forma('M50 8L65 33H35Z', 'amarelo') + bola(110, 21, 13, 'ciano')
    + [[24, 'M50 57L59 72H41Z'], [84, '']].map(([x, d]) => forma(`M${x} 46h52l-5 36H${x + 5}z`, 'laranja') + caixa(x - 3, 41, 58, 9, 'amarelo', 3)
    + (d ? forma(d, 'branco') : bola(110, 66, 8, 'branco'))).join(''),
  pistas: () => [[12, '1'], [12, '2'], [12, '3']].map(([x, n], i) => caixa(x, 9 + i * 25, 62, 21, i < 2 ? 'branco' : 'roxo', 6)
    + letra(x + 13, 25 + i * 25, n, 14, i < 2 ? undefined : 'var(--ic-branco)') + (i < 2 ? risco(`M36 ${19.5 + i * 25}h${i ? 22 : 29}`, 'cinza', 5) : '')).join('')
    + bola(115, 45, 30, 'amarelo') + letra(115, 60, '?', 42),
  reta: () => risco('M12 66H148M142 60l6 6-6 6', 'branco', 3) + [0, 1, 2, 3].map((n) => risco(`M${20 + n * 36} 61v10`, 'branco', 3) + letra(20 + n * 36, 85, n, 11, 'var(--ic-branco)')).join('')
    + [[38, '½', 'ciano'], [70.9, '√2', 'amarelo'], [110, '2,5', 'laranja']].map(([x, t, c]) => forma(`M${x} 62l-6-13h-9V15h30v34h-9z`, c) + letra(x, 38, t, 15)).join('')
};

const LABS = {
  pizza: () => bola(62, 47, 35, 'laranja') + bola(62, 47, 28, 'amarelo')
    + '<path d="M62 47V9H102V47Z" fill="var(--mini-fundo)"/>' + risco('M62 47V12M62 47H97')
    + risco('M62 47v35M62 47H27') + forma('M71 38V3A35 35 0 0 1 106 38Z', 'laranja') + forma('M71 38V10A28 28 0 0 1 99 38Z', 'amarelo')
    + [[46, 32], [44, 60], [76, 62], [81, 28]].map(([x, y]) => bola(x, y, 4.5, 'coral')).join('') + letra(130, 74, '¾', 32, 'var(--mini-traco)'),
  porcentagem: () => forma('M16 45L42 16H134a8 8 0 0 1 8 8V66a8 8 0 0 1-8 8H42Z', 'coral') + bola(41, 45, 6, 'branco') + letra(94, 55, '−20%', 28),
  mercadinho: () => caixa(28, 36, 104, 42, 'branco', 3) + [0, 1, 2, 3, 4, 5].map((i) => forma(`M${20 + i * 20} 10h20v22a10 9 0 0 1-20 0z`, i % 2 ? 'branco' : 'coral')).join('')
    + bola(50, 62, 9, 'laranja') + bola(66, 62, 9, 'verde') + bola(82, 62, 9, 'laranja') + caixa(22, 70, 116, 12, 'amarelo', 3) + caixa(97, 48, 30, 17, 'ciano', 4) + letra(112, 61, 'R$', 12),
  medidas: () => caixa(10, 44, 140, 34, 'amarelo', 5) + [...Array(13)].map((_, i) => risco(`M${20 + i * 10} 44v${i % 5 ? 8 : 15}`)).join('')
    + [0, 5, 10].map((n) => letra(20 + n * 10, 73, n, 11)).join('') + risco('M20 34H120M27 27l-7 7 7 7M113 27l7 7-7 7', 'coral', 3.5) + letra(70, 23, '10 cm = 10⁻¹ m', 14, 'var(--mini-traco)'),
  cartesiano: () => traco('M14 74H146M34 86V8M140 68l6 6-6 6M28 14l6-6 6 6') + [1, 2, 3, 4, 5].map((n) => traco(`M${34 + n * 18} 71v6`)).join('') + [1, 2, 3].map((n) => traco(`M31 ${74 - n * 18}h6`)).join('')
    + '<path d="M88 74V38H34" fill="none" stroke="var(--ic-coral)" stroke-width="2.5" stroke-dasharray="5 5"/>' + bola(88, 38, 7, 'amarelo') + letra(118, 33, '(3, 2)', 17, 'var(--mini-traco)'),
  equacao: () => forma('M74 78L80 26l6 52z', 'laranja') + caixa(60, 76, 40, 8, 'laranja', 3) + caixa(24, 24, 112, 6, 'amarelo', 3) + bola(80, 27, 6, 'coral')
    + [34, 126].map((x) => traco(`M${x} 30l-14 32M${x} 30l14 32`) + forma(`M${x - 20} 62h40a20 12 0 0 1-40 0z`, 'ciano')).join('')
    + caixa(21, 42, 26, 20, 'branco', 4) + letra(34, 57, '2x', 14) + caixa(113, 42, 26, 20, 'branco', 4) + letra(126, 57, '6', 15),
  espaco: () => dado(14, 26, 38, 'branco') + [...Array(36)].map((_, i) => {
    const c = i % 6, l = Math.floor(i / 6);
    return `<rect x="${68 + c * 12.5}" y="${8 + l * 12.5}" width="11" height="11" rx="2.5" ${cor(c + l === 5 ? 'amarelo' : 'cinza')} stroke="var(--ic-contorno)" stroke-width="1.5"/>`;
  }).join(''),
  sorte: () => bola(50, 49, 31, 'moeda-2') + bola(50, 43, 31, 'moeda') + estrela(50, 44, 17, 'amarelo') + `<g transform="rotate(12 115 46)">${dado(90, 21, 50, 'branco')}</g>`,
  funcao: () => traco('M12 72H148M80 86V6M142 66l6 6-6 6M74 12l6-6 6 6') + risco('M46 12Q80 132 114 12', 'roxo', 5) + risco('M22 84L138 20', 'laranja', 5),
  queme: () => '<path d="M96 12L148 78H44Z" fill="none" stroke="var(--mini-traco)" stroke-width="2.5" stroke-dasharray="4 6" stroke-linejoin="round"/>'
    + risco('M43 67L24 84', 'contorno', 12) + risco('M43 67L24 84', 'laranja', 7) + bola(66, 46, 30, 'branco')
    + '<path d="M83.5 25.3A27 27 0 0 1 58 71.8Z" fill="var(--ic-ciano)"/>' + risco('M83.5 25.3L58 71.8', 'contorno', 3) + '<circle cx="66" cy="46" r="30" fill="none" stroke="var(--ic-contorno)" stroke-width="5"/>',
  sequencia: () => forma('M66 55h28v28H66z', 'ciano') + forma('M45 34h21v21H45z', 'coral') + forma('M66 34L87 6L115 27L94 55Z', 'amarelo') + forma('M66 34V55H94Z', 'branco')
    + letra(80, 74, '16', 14) + letra(55.5, 49.5, '9', 14) + letra(90.5, 35.5, '25', 15),
  barras: () => [[24, 24, 'ciano'], [54, 42, 'laranja'], [84, 56, 'amarelo'], [114, 33, 'coral']].map(([x, a, c]) => caixa(x, 70 - a, 22, a, c, 3)).join('')
    + traco('M12 70H148M142 64l6 6-6 6') + [35, 65, 95, 125].map((x, i) => letra(x, 85, i + 1, 12, 'var(--mini-traco)')).join('')
};

function miniatura(id) {
  const jogo = id in JOGOS;
  return `<svg class="mini mini--${jogo ? 'jogo' : 'lab'}" viewBox="0 0 160 90" aria-hidden="true" focusable="false">${(jogo ? JOGOS : LABS)[id]()}</svg>`;
}
