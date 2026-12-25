// Miniaturas de "Jogos e laboratórios": um desenho por jogo e por laboratório (160 x 90).
// Jogos no céu, laboratórios no papel quadriculado (css/labs.css). Só cores de token (--ic-* e --mini-*).
// Aprovadas pelo professor em 25/12/2026; prévia em materiais/pranchas-miniaturas/.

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

const moeda = (x, y, r, lado) => bola(x, y, r, 'moeda') + (lado === 'cara'
  ? risco(`M${x - r * .35} ${y - r * .25}v.1M${x + r * .35} ${y - r * .25}v.1`, 'contorno', r * .24) + risco(`M${x - r * .42} ${y + r * .2}q${r * .42} ${r * .5} ${r * .84} 0`, 'contorno', Math.max(1.8, r * .13))
  : letra(x, y + r * .48, '1', r * 1.4));
// Pedaço da parábola de vértice (80, 72), de x = 80 + a até x = 80 + b.
const parabola = (a, b) => {
  const y = (p) => (72 - 0.045 * p).toFixed(1);
  return `M${80 + a} ${y(a * a)}Q${80 + (a + b) / 2} ${y(a * b)} ${80 + b} ${y(b * b)}`;
};

const JOGOS = {
  decida: () => caixa(53, 14, 54, 62, 'branco', 9) + letra(80, 53, '√2', 24)
    + bola(26, 45, 17, 'coral') + risco('M20 39l12 12M32 39l-12 12', 'contorno', 4)
    + bola(134, 45, 17, 'verde') + risco('M126 46l6 6 10-12', 'contorno', 4),
  memoria: () => caixa(8, 18, 34, 56, 'roxo') + estrela(25, 46, 10, 'amarelo') + caixa(45, 10, 34, 56, 'branco') + letra(62, 46, '2³', 22)
    + caixa(82, 10, 34, 56, 'branco') + letra(99, 47, '8', 25) + caixa(119, 18, 34, 56, 'roxo') + estrela(136, 46, 10, 'amarelo')
    + risco('M62 74c8 8 29 8 37 0', 'amarelo', 3.5),
  mitos: () => forma('M17 10h126a9 9 0 0 1 9 9v38a9 9 0 0 1-9 9H60L44 82V66H17a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z', 'branco')
    + letra(39, 44, '(a+b)²', 17) + letra(122, 44, 'a²+b²', 17) + bola(81, 38, 16, 'amarelo') + letra(81, 47, '?', 26),
  classifique: () => forma('M50 8L65 33H35Z', 'amarelo') + bola(110, 21, 13, 'ciano')
    + [[24, 'M50 57L59 72H41Z'], [84, '']].map(([x, d]) => forma(`M${x} 46h52l-5 36H${x + 5}z`, 'laranja') + caixa(x - 3, 41, 58, 9, 'amarelo', 3)
    + (d ? forma(d, 'branco') : bola(110, 66, 8, 'branco'))).join(''),
  pistas: () => [[12, '1'], [12, '2'], [12, '3']].map(([x, n], i) => caixa(x, 9 + i * 25, 62, 21, i < 2 ? 'branco' : 'roxo', 6)
    + letra(x + 13, 25 + i * 25, n, 14, i < 2 ? undefined : 'var(--ic-branco)') + (i < 2 ? risco(`M36 ${19.5 + i * 25}h${i ? 22 : 29}`, 'cinza', 5) : '')).join('')
    + bola(115, 45, 30, 'amarelo') + letra(115, 60, '?', 42),
  reta: () => risco('M10 65H150M144 59l6 6-6 6', 'branco', 3) + [0, 1, 2, 3].map((n) => risco(`M${18 + n * 38} 60v10`, 'branco', 3) + letra(18 + n * 38, 86, n, 15, 'var(--ic-branco)')).join('')
    + [[37, '½', 'ciano'], [71.7, '√2', 'amarelo'], [113, '2,5', 'laranja']].map(([x, t, c]) => forma(`M${x} 60l-6-12h-10V10h32v38h-10z`, c) + letra(x, 36, t, 19)).join('')
};

const LABS = {
  pizza: () => bola(62, 47, 35, 'laranja') + bola(62, 47, 28, 'amarelo')
    + '<path d="M62 47V9H102V47Z" fill="var(--mini-fundo)"/>' + risco('M62 47V12M62 47H97')
    + risco('M62 47v35M62 47H27') + forma('M71 38V3A35 35 0 0 1 106 38Z', 'laranja') + forma('M71 38V10A28 28 0 0 1 99 38Z', 'amarelo')
    + [[46, 32], [44, 60], [76, 62], [81, 28]].map(([x, y]) => bola(x, y, 4.5, 'coral')).join('') + letra(130, 74, '¾', 32, 'var(--mini-traco)'),
  porcentagem: () => forma('M16 45L42 16H134a8 8 0 0 1 8 8V66a8 8 0 0 1-8 8H42Z', 'coral') + bola(41, 45, 6, 'branco') + letra(94, 55, '−20%', 28),
  mercadinho: () => caixa(22, 30, 116, 50, 'branco', 3) + [0, 1, 2, 3, 4, 5, 6].map((i) => forma(`M${10 + i * 20} 6h20v20a10 8 0 0 1-20 0z`, i % 2 ? 'branco' : 'coral')).join('')
    + caixa(30, 43, 22, 30, 'roxo', 3) + risco('M36 43v30', 'branco', 2) + forma('M59 73V50l5-9 5 9v23z', 'laranja') + risco('M59 52h10')
    + forma('M76 73V44l22 29z', 'ciano') + forma('M82 67v-8l6 8z', 'branco') + caixa(16, 72, 128, 13, 'amarelo', 3) + caixa(100, 40, 44, 24, 'verde', 4) + letra(122, 57, 'R$ 30', 14),
  medidas: () => caixa(-4, 67, 168, 30, 'cinza', 0) + risco('M8 79h18M44 79h18M80 79h18M116 79h18M152 79h6', 'branco', 4)
    + forma('M29 38h6v29h-6zM114 38h6v29h-6z', 'laranja') + caixa(4, 12, 57, 30, 'verde') + letra(32.5, 33, '150 km', 15)
    + risco('M66 27h8M71 22l5 5-5 5', 'coral', 3.5) + caixa(81, 12, 75, 30, 'amarelo') + letra(118.5, 33, '1,5×10<tspan dy="-5" font-size="11">5</tspan><tspan dy="5"> m</tspan>', 15),
  cartesiano: () => traco('M14 74H146M34 86V8M140 68l6 6-6 6M28 14l6-6 6 6') + [1, 2, 3, 4, 5].map((n) => traco(`M${34 + n * 18} 71v6`)).join('') + [1, 2, 3].map((n) => traco(`M31 ${74 - n * 18}h6`)).join('')
    + '<path d="M88 74V38H34" fill="none" stroke="var(--ic-coral)" stroke-width="2.5" stroke-dasharray="5 5"/>' + bola(88, 38, 7, 'amarelo') + letra(118, 33, '(3, 2)', 17, 'var(--mini-traco)'),
  equacao: () => forma('M73 78L80 24l7 54z', 'laranja') + caixa(58, 76, 44, 9, 'laranja', 3) + caixa(26, 18, 108, 7, 'amarelo', 3) + bola(80, 21, 7, 'coral')
    + [36, 124].map((x) => traco(`M${x} 26l-20 34M${x} 26l20 34`) + forma(`M${x - 29} 60h58a29 13 0 0 1-58 0z`, 'ciano')).join('')
    + caixa(10, 36, 28, 24, 'branco', 4) + letra(24, 54, '2x', 17) + caixa(40, 36, 21, 24, 'branco', 4) + letra(50.5, 54, '6', 18) + caixa(108, 36, 32, 24, 'branco', 4) + letra(124, 54, '14', 18),
  espaco: () => [['cara', 'cara'], ['cara', 'coroa'], ['coroa', 'cara'], ['coroa', 'coroa']].map(([a, b], i) => {
    const x = 9 + (i % 2) * 73, y = 7 + Math.floor(i / 2) * 40;
    return caixa(x, y, 69, 36, i < 3 ? 'ciano' : 'cinza', 8) + moeda(x + 20, y + 18, 13, a) + moeda(x + 49, y + 18, 13, b);
  }).join(''),
  sorte: () => `<g transform="rotate(-14 42 34)">${bola(42, 38, 27, 'moeda-2')}${moeda(42, 33, 27, 'cara')}</g>`
    + risco('M22 82c8-9 32-9 40 0M10 70c1-3 3-5 5-7M74 70c-1-3-3-5-5-7', 'coral', 3.5)
    + [['cara', 25, 46, 'ciano'], ['coroa', 63, 34, 'laranja']].map(([l, y, w, c]) => caixa(97, y - 9, w, 18, c, 4) + moeda(96, y, 14, l)).join(''),
  funcao: () => traco('M12 72H148M80 86V6M142 66l6 6-6 6M74 12l6-6 6 6') + risco('M46 12Q80 132 114 12', 'roxo', 5) + risco('M22 84L138 20', 'laranja', 5),
  queme: () => `<path d="${parabola(-37, 37)}" fill="none" stroke="var(--mini-traco)" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/>`
    + '<path d="M54 71L36 86" fill="none" stroke="var(--mini-traco)" stroke-width="13" stroke-linecap="round"/>' + risco('M54 71L36 86', 'laranja', 8)
    + '<circle cx="77" cy="49" r="31" fill="var(--ic-branco)" stroke="var(--mini-traco)" stroke-width="5"/>' + risco(parabola(-24.5, 22.5), 'roxo', 7),
  sequencia: () => forma('M65 55h29.6v29.6H65z', 'ciano') + forma('M42.8 32.8H65V55H42.8z', 'coral') + forma('M65 32.8L87.2 3.2L116.8 25.4L94.6 55Z', 'amarelo') + forma('M65 32.8V55H94.6Z', 'branco')
    + letra(79.8, 76, '16', 18) + letra(53.9, 50, '9', 18) + letra(91, 36, '25', 20),
  barras: () => [[24, 24, 'ciano'], [54, 42, 'laranja'], [84, 56, 'amarelo'], [114, 33, 'coral']].map(([x, a, c]) => caixa(x, 70 - a, 22, a, c, 3)).join('')
    + traco('M12 70H148M142 64l6 6-6 6') + [35, 65, 95, 125].map((x, i) => letra(x, 85, i + 1, 12, 'var(--mini-traco)')).join('')
};

export function miniatura(id) {
  const jogo = id in JOGOS;
  return `<svg class="mini mini--${jogo ? 'jogo' : 'lab'}" viewBox="0 0 160 90" aria-hidden="true" focusable="false">${(jogo ? JOGOS : LABS)[id]()}</svg>`;
}
