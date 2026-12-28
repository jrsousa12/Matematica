// Medalhas V3.3 do professor, parte 1 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.

// Desenho V3.2 (Linha Fina / Joalheria + Ouro e Lendária aprimorados) das 36 conquistas — consolidado em 27/12/2026.
// Todas as 36 medalhas foram reilustradas do zero com volume, facetas split-tone, adereços secundários,
// molduras chanfradas, louros anatômicos em 3 tons (Ouro/Lendária) e órbita dupla + coroa (Lendária).
// Zero <filter>; Bronze (10) e Prata (13) 100% foscos e estáticos; Ouro (9) e Lendária (4) respeitam prefers-reduced-motion.

export const RARIDADES = {
  // Constância (8)
  streak_3: 'br', streak_7: 'br', streak_14: 'p', streak_30: 'o', streak_60: 'l',
  dias_30: 'p', dias_100: 'o', dia_completo: 'p',
  // Superação (6) — para em Ouro
  volta_por_cima: 'br', virou_o_jogo: 'br', subindo_regua: 'p', virada_10: 'p', memoria_boa: 'p', caderno_limpo: 'o',
  // Habilidades (10)
  medalha_bronze: 'br', medalha_prata: 'p', dominadas_3: 'p', medalha_ouro: 'o',
  dominadas_10: 'p', cinco_mundos: 'o', cinco_selos: 'o', dominadas_25: 'o', dominadas_40: 'o', dominadas_59: 'c',
  // Prática (7)
  primeiro_passo: 'br', questoes_100: 'br', pratica_perfeita: 'p', sequencia_10: 'p',
  questoes_500: 'p', mente_dificil: 'o', questoes_1000: 'l',
  // Estudo, provas e jogos (5)
  simulado_1: 'br', licoes_5: 'br', explorador: 'br', licoes_20: 'p', galeria: 'l'
};


// =========================================================================
// V3-NOVA COLECIONÁVEL — Kit de molduras, louros, coroa, órbita e faixas 3D
// ViewBox 200x200 (ou -8 -10 216 220 para Lendárias). ZERO <filter>.
// Bronze e Prata: 100% foscos e estáticos.
// =========================================================================

export const V3N_INK = '#120e24';

export const V3N_INK_POR_RAR = { br: '#47200b', p: '#36466b', o: '#573000', l: '#1f174d', c: '#1f174d' };

export function v31Refinar(svg, rar) {
  const ink = V3N_INK_POR_RAR[rar] || '#36466b';
  // Substitui preto pesado por contorno harmônico da raridade e afina traços (~38%) para padrão joalheria
  return svg
    .replace(/#120e24/gi, ink)
    .replace(/stroke-width="([0-9.]+)"/g, (_, w) => {
      const n = parseFloat(w);
      if (n >= 16) return `stroke-width="${(n * 0.72).toFixed(1)}"`;
      if (n >= 8)  return `stroke-width="${(n * 0.58).toFixed(1)}"`;
      if (n >= 5)  return `stroke-width="${(n * 0.52).toFixed(1)}"`;
      if (n >= 3)  return `stroke-width="${(n * 0.56).toFixed(2).replace(/\.00$/,'')}"`;
      if (n >= 2)  return `stroke-width="${(n * 0.65).toFixed(2).replace(/\.00$/,'')}"`;
      return `stroke-width="${Math.max(0.8, n * 0.85).toFixed(2).replace(/\.00$/,'')}"`;
    })
    .replace(/font-weight="800"/g, 'font-weight="700"');
}

export const V3N_METAL = {
  br: ['#f8cfa0', '#d58b4e', '#9a5020', '#5a290c', '#4a2109', '#fae0c2', '#2c1205'],
  p:  ['#ffffff', '#dce6fa', '#96a6cb', '#4e5e85', '#3d4c70', '#ffffff', '#18274a'],
  o:  ['#fff8cc', '#ffe066', '#d89200', '#7c4600', '#5c3400', '#fff8cc', '#4a2600'],
  l:  ['#e9fdff', '#7ef0ff', '#ffe26a', '#b76dff', '#24134f', '#ffffff', '#17143b']
};

export const V3N_ESM = {
  constancia:  { br: ['#ff9d42','#c2481a','#591509'], p: ['#ffab4d','#c94a1c','#5e1508'], o: ['#ffb347','#bd3912','#4d0f06'], l: ['#ffcb5c','#c42a1c','#360711'] },
  superacao:   { br: ['#ff6e91','#b81d4e','#4d0823'], p: ['#ff6e91','#b81d4e','#4d0823'], o: ['#ff5e8a','#a81648','#40061d'], l: ['#ff789e','#9e1245','#330417'] },
  habilidades: { br: ['#2bbfe0','#0e6e94','#072c47'], p: ['#2bbfe0','#0e6e94','#072c47'], o: ['#2ac7eb','#0b5e85','#05233b'], l: ['#3548b8','#171e63','#090b2e'] },
  pratica:     { br: ['#47de8c','#16874f','#083621'], p: ['#47de8c','#16874f','#083621'], o: ['#4ae692','#107845','#06291a'], l: ['#52f09c','#0d6940','#042116'] },
  explorar:    { br: ['#9b72ff','#4d27b0','#1f0d4f'], p: ['#9b72ff','#4d27b0','#1f0d4f'], o: ['#a680ff','#431fa1','#17083d'], l: ['#b892ff','#3a1691','#110530'] }
};

export function v3nLeaf(x, y, a, cLight, cMid, cDark, cVein, cEdge, s = 1, flip = 1) {
  // Silhueta lanceolada com base afinada, bipartição luz/sombra metálica, nervuras laterais e borda especular
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${(s * flip).toFixed(2)} ${s.toFixed(2)})">
    <path d="M0 15 C-1.6 11 -6.8 6.5 -7.2 -0.5 C-7.5 -6.2 -3.8 -11.8 0.4 -16.5 C4.2 -11.4 7.4 -5.8 6.8 0.2 C6.2 6.8 1.9 11.4 0 15 Z"
          fill="${cMid}" stroke="#4e2900" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M0 14.2 C-1.5 10.6 -6.2 6.2 -6.5 -0.4 C-6.8 -5.8 -3.4 -11.1 0.3 -15.6 C0.1 -8 -0.6 -0.5 0 14.2 Z"
          fill="${cLight}"/>
    <path d="M0 14.2 C1.6 10.8 5.6 6.4 6.1 0.2 C6.6 -5.4 3.8 -10.8 0.3 -15.6 C1.2 -7 1.4 2.5 0 14.2 Z"
          fill="${cDark}" opacity="0.45"/>
    <path d="M-5.2 -0.8 C-5.1 -5.2 -2.9 -9.4 -0.4 -12.8" fill="none" stroke="${cEdge}" stroke-width="0.9" stroke-linecap="round" opacity="0.88"/>
    <path d="M0 13.5 Q-0.8 0.5 0.3 -12.8" fill="none" stroke="${cVein}" stroke-width="0.95" stroke-linecap="round"/>
    <path d="M-0.2 7.5 Q-2.8 5.5 -4.6 3.5 M-0.3 2 Q-3.1 -0.2 -4.8 -2.4 M0.1 6.8 Q2.6 4.8 4.2 2.8 M0.1 1.4 Q2.7 -0.8 4.2 -3"
          fill="none" stroke="${cVein}" stroke-width="0.65" stroke-linecap="round" opacity="0.72"/>
  </g>`;
}

export function v3nBranchSide(pts, side, palette, tipScale = 0.82) {
  const { cLight, cMid, cDark, cVein, cEdge } = palette;
  let out = '';
  pts.forEach(([x, y, ang, sc], idx) => {
    const px = side === 1 ? 200 - x : x;
    const baseAng = side === 1 ? -ang : ang;
    out += v3nLeaf(px + side * 6.5, y - 1, baseAng + side * 26, cLight, cMid, cDark, cVein, cEdge, sc * 0.96, side === 1 ? -1 : 1);
    if (idx < pts.length - 1) {
      out += v3nLeaf(px - side * 5.2, y + 2, baseAng - side * 18, cLight, cMid, cDark, cVein, cEdge, sc * 0.78, side === 1 ? 1 : -1);
    }
  });
  const [tx, ty, tang, tsc] = pts[pts.length - 1];
  const tpx = side === 1 ? 200 - tx : tx;
  const tbAng = side === 1 ? -tang : tang;
  out += v3nLeaf(tpx + side * 1.2, ty - 7, tbAng + side * 4, cLight, cMid, cDark, cVein, cEdge, tsc * tipScale, side === 1 ? -1 : 1);
  return out;
}

export function v3nLouros(rar) {
  if (rar !== 'o' && rar !== 'l' && rar !== 'c') return '';
  const isO = rar === 'o';
  const isC = rar === 'c';
  const pal = isO ? {
    cLight: '#fff3a8', cMid: '#e6a00e', cDark: '#995800', cVein: '#6e3b00', cEdge: '#fffbe0', cStem: '#b87200'
  } : isC ? {
    cLight: '#fff9cc', cMid: '#f2be2e', cDark: '#8c5308', cVein: '#5c3300', cEdge: '#a6f7ff', cStem: '#c98810'
  } : {
    cLight: '#fff6b8', cMid: '#ebb016', cDark: '#945400', cVein: '#633400', cEdge: '#e9fdff', cStem: '#c48108'
  };

  if (isO) {
    const pts = [
      [35, 148, -56, 0.88],
      [23, 128, -40, 0.90],
      [18, 105, -18, 0.88],
      [21, 82, 4, 0.82]
    ];
    return `<g class="v34-louro">
      <path d="M56 164 C28 148 15 118 21 78" fill="none" stroke="#4e2900" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M56 164 C28 148 15 118 21 78" fill="none" stroke="${pal.cStem}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M144 164 C172 148 185 118 179 78" fill="none" stroke="#4e2900" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M144 164 C172 148 185 118 179 78" fill="none" stroke="${pal.cStem}" stroke-width="2.6" stroke-linecap="round"/>
      ${v3nBranchSide(pts, -1, pal, 0.80)}
      ${v3nBranchSide(pts, 1, pal, 0.80)}
    </g>`;
  }

  const pts = [
    [42, 160, -64, 0.90],
    [23, 140, -48, 0.95],
    [13, 116, -28, 0.96],
    [11, 90, -10, 0.93],
    [16, 65, 10, 0.86]
  ];
  return `<g class="v34-louro">
    <path d="M62 174 C22 156 8 118 10 68 C11 56 15 46 21 38" fill="none" stroke="#4e2900" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M62 174 C22 156 8 118 10 68 C11 56 15 46 21 38" fill="none" stroke="${pal.cStem}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M138 174 C178 156 192 118 190 68 C189 56 185 46 179 38" fill="none" stroke="#4e2900" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M138 174 C178 156 192 118 190 68 C189 56 185 46 179 38" fill="none" stroke="${pal.cStem}" stroke-width="2.8" stroke-linecap="round"/>
    ${v3nBranchSide(pts, -1, pal, 0.82)}
    ${v3nBranchSide(pts, 1, pal, 0.82)}
  </g>`;
}

export function v3nOrbitaTras(rar) {
  if (rar !== 'l') return '';
  return `<g class="n-orb" fill="none">
    <ellipse cx="100" cy="100" rx="100" ry="30" transform="rotate(-17 100 100)" stroke="${V3N_INK}" stroke-width="8.5" opacity="0.8"/>
    <ellipse cx="100" cy="100" rx="100" ry="30" transform="rotate(-17 100 100)" stroke="#68f0ff" stroke-width="3.6"/>
    <ellipse cx="100" cy="100" rx="94" ry="26.5" transform="rotate(-17 100 100)" stroke="#ffe066" stroke-width="1.5" opacity="0.85"/>
  </g>`;
}

export function v3nOrbitaFrente(rar) {
  if (rar !== 'l') return '';
  return `<g class="n-orb" fill="none">
    <path d="M4.4 129.2 A100 30 -17 0 0 195.6 70.8" stroke="${V3N_INK}" stroke-width="7.2" stroke-linecap="round"/>
    <path d="M4.4 129.2 A100 30 -17 0 0 195.6 70.8" stroke="#a6f7ff" stroke-width="3.2" stroke-linecap="round"/>
  </g>
  <g transform="translate(100 18)">
    <path d="M-24 10 L-27 -10 L-11 0 L0 -20 L11 0 L27 -10 L24 10 Z" fill="#ffe26a" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="-24" y="6" width="48" height="7" rx="3" fill="#d99300" stroke="${V3N_INK}" stroke-width="2.6"/>
    <polygon points="0,-10 6,-1 0,5 -6,-1" fill="#68f0ff" stroke="${V3N_INK}" stroke-width="1.4" class="n-twinkle"/>
    <circle cx="-16" cy="1" r="3" fill="#ff6b93" stroke="${V3N_INK}" stroke-width="1.4" class="n-twinkle"/>
    <circle cx="16" cy="1" r="3" fill="#ff6b93" stroke="${V3N_INK}" stroke-width="1.4" class="n-twinkle"/>
  </g>
  <g>
    <path class="n-twinkle" d="M22 36 L25 43 L32 46 L25 49 L22 56 L19 49 L12 46 L19 43 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.6"/>
    <path class="n-twinkle" d="M180 140 L182.5 146 L189 148.5 L182.5 151 L180 157 L177.5 151 L171 148.5 L177.5 146 Z" fill="#8af2ff" stroke="${V3N_INK}" stroke-width="1.6"/>
  </g>`;
}

export function v3nFaixa(texto, rar, gradId, isLendaria=false, fontSize=17.5) {
  const M = V3N_METAL[rar];
  const txtCol = rar === 'br' ? '#fff8ea' : rar === 'p' ? '#18274a' : rar === 'o' ? '#4a2600' : '#17143b';
  const strokeTxt = rar === 'br' ? `stroke="#2c1205" stroke-width="4.2" paint-order="stroke"` : '';
  const tailCol = isLendaria ? '#6a3fe0' : rar === 'br' ? '#7c3d18' : rar === 'p' ? '#6b7aa3' : '#b87200';
  return `<g>
    <path d="M52 152 L34 168 L48 180 L72 170 L68 152 Z" fill="${tailCol}" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M148 152 L166 168 L152 180 L128 170 L132 152 Z" fill="${tailCol}" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M54 146 Q100 156 146 146 L150 172 Q100 183 50 172 Z" fill="url(#${gradId})" stroke="${V3N_INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M59 151 Q100 160 141 151" fill="none" stroke="${M[5]}" stroke-width="1.8" opacity="0.72" stroke-linecap="round"/>
    <text x="100" y="169" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="${(fontSize * 0.94).toFixed(1)}" font-weight="700" letter-spacing="0.6" fill="${txtCol}" ${strokeTxt}>${texto}</text>
  </g>`;
}

export function v3nPlacaRomana(rar, gradId) {
  const rom = rar === 'br' ? 'I' : rar === 'p' ? 'II' : rar === 'o' ? 'III' : 'IV';
  const txtCol = rar === 'br' ? '#2c1205' : rar === 'p' ? '#1f2e52' : '#4a2600';
  return `<g>
    <path d="M72 158 H128 L122 178 H78 Z" fill="url(#${gradId})" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M77 162 H123" stroke="#fff8cc" stroke-width="1.5" opacity="0.75"/>
    <text x="100" y="172.5" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" letter-spacing="1.2" fill="${txtCol}">${rom}</text>
  </g>`;
}

export function v3nBgPattern(grupo) {
  if (grupo === 'constancia') {
    return `<g stroke="#ffd394" opacity="0.16">` + [...Array(16)].map((_, i) => {
      const a = (i * 22.5) * Math.PI / 180;
      return `<line x1="100" y1="106" x2="${(100 + 84 * Math.cos(a)).toFixed(1)}" y2="${(106 + 84 * Math.sin(a)).toFixed(1)}" stroke-width="${i%2===0?6.5:2.2}"/>`;
    }).join('') + `</g>`;
  }
  return `<g fill="none" stroke="#ffc2d4" stroke-width="1.4" opacity="0.18">
    <polygon points="100,40 148,68 148,124 100,152 52,124 52,68"/>
    <polygon points="100,56 134,76 134,116 100,136 66,116 66,76"/>
    <line x1="100" y1="24" x2="100" y2="168"/><line x1="36" y1="58" x2="164" y2="134"/><line x1="164" y1="58" x2="36" y2="134"/>
  </g>`;
}

export function v3nFlame(cx, cy, s, c1, c2, c3, c4) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M0 -64 C6 -44 22 -39 25 -20 C29 -27 35 -30 38 -36 C45 -18 46 5 34 24 C25 37 13 42 0 42 C-17 42 -32 33 -39 18 C-45 4 -43 -15 -34 -29 C-32 -21 -27 -17 -24 -14 C-26 -34 -16 -48 0 -64 Z"
          fill="${c1}" stroke="${V3N_INK}" stroke-width="${(3.8/s).toFixed(2)}" stroke-linejoin="round"/>
    <path d="M-2 -56 C-12 -43 -19 -32 -19 -17 C-16 -28 -9 -38 -2 -56 Z" fill="${c2}" opacity="0.58"/>
    <path d="M1 -44 C8 -26 24 -19 27 2 C29 20 17 36 0 36 C-18 36 -29 21 -27 3 C-26 -10 -20 -17 -15 -25 C-13 -16 -9 -12 -6 -10 C-7 -23 -5 -34 1 -44 Z"
          fill="${c3}" stroke="#7a1e0a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M0 -20 C6 -7 16 -1 17 13 C17 25 10 33 0 33 C-10 33 -17 25 -17 13 C-16 1 -8 -7 0 -20 Z" fill="${c4}"/>
  </g>`;
}
