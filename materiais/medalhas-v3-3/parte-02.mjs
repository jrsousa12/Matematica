// Medalhas V3.3 do professor, parte 2 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { V3N_INK, v31Refinar, V3N_METAL, V3N_ESM, v3nLouros, v3nOrbitaTras, v3nOrbitaFrente, v3nFaixa, v3nPlacaRomana, v3nBgPattern, v3nFlame } from './parte-01.mjs';

export function v3nMoldura(grupo, rar, innerContent, footerHtml, ganha = true) {
  const i = proximo();
  const M = V3N_METAL[rar];
  const E = V3N_ESM[grupo][rar];
  const isL = rar === 'l';
  const isO = rar === 'o';
  const vb = isL ? '-8 -10 216 220' : '0 0 200 200';
  const animCls = `conquista__medalha cq-v3 cq-v3--${rar}${isL ? ' n-anim-l' : isO ? ' n-anim-o' : ''}${ganha ? '' : ' conquista__medalha--falta'}`;

  let frameHtml = '';
  let clipShape = '';
  if (grupo === 'constancia') {
    clipShape = `<circle cx="100" cy="96" r="66"/>`;
    const rivets = [0,60,120,180,240,300].map(deg => {
      const a = deg * Math.PI / 180;
      return `<circle cx="${(100 + 73 * Math.cos(a)).toFixed(1)}" cy="${(96 + 73 * Math.sin(a)).toFixed(1)}" r="2.2" fill="${M[5]}" stroke="${M[4]}" stroke-width="1.3"/>`;
    }).join('');
    const bail = isL ? '' : `<path d="M84 18 H116 L120 34 H80 Z" fill="${M[2]}" stroke="${V3N_INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="89" y="21" width="22" height="6" rx="3" fill="${M[5]}" opacity="0.58"/>`;
    frameHtml = `${bail}
      <circle cx="100" cy="96" r="80" fill="${V3N_INK}"/>
      <circle cx="100" cy="96" r="76" fill="url(#v3m${i})" stroke="${M[4]}" stroke-width="2"/>
      <circle cx="100" cy="96" r="71.5" fill="none" stroke="${M[5]}" stroke-width="1.2" opacity="0.78"/><circle cx="100" cy="96" r="68" fill="none" stroke="${M[4]}" stroke-width="1.2" opacity="0.55"/>
      <circle cx="100" cy="96" r="66" fill="url(#v3e${i})" stroke="${V3N_INK}" stroke-width="3.2"/>
      ${rivets}`;
  } else {
    const hex = "M100 16 L172 56 V136 L100 176 L28 136 V56 Z";
    const inner = "M100 30 L159 63 V129 L100 162 L41 129 V63 Z";
    clipShape = `<path d="${inner}"/>`;
    const rivets = rar === 'br' ? '' : [[100,23],[165,60],[165,132],[35,60],[35,132]].slice(0, rar==='p'?3:5)
      .map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${M[5]}" stroke="${M[4]}" stroke-width="1.3"/>`).join('');
    frameHtml = `<path d="${hex}" fill="${V3N_INK}" stroke="${V3N_INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="${hex}" fill="url(#v3m${i})" stroke="${M[4]}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M100 24 L164 60 V132 L100 168 L36 132 V60 Z" fill="none" stroke="${M[5]}" stroke-width="1.2" opacity="0.75" stroke-linejoin="round"/>
      <path d="${inner}" fill="url(#v3e${i})" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
      ${rivets}`;
  }

  const sheen = (isO || isL) ? `<g clip-path="url(#v3c${i})"><rect class="n-sheen" x="10" y="0" width="28" height="200" fill="#fff" opacity="0"/></g>` : '';
  return v31Refinar(`<svg class="${animCls}" viewBox="${vb}" aria-hidden="true">
    <defs>
      <linearGradient id="v3m${i}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${M[0]}"/><stop offset="0.30" stop-color="${M[1]}"/>
        <stop offset="0.66" stop-color="${M[2]}"/><stop offset="1" stop-color="${M[3]}"/>
      </linearGradient>
      <radialGradient id="v3e${i}" cx=".40" cy=".32" r=".76">
        <stop offset="0" stop-color="${E[0]}"/><stop offset="0.54" stop-color="${E[1]}"/><stop offset="1" stop-color="${E[2]}"/>
      </radialGradient>
      <clipPath id="v3c${i}">${clipShape}</clipPath>
    </defs>
    ${v3nOrbitaTras(rar)}
    ${v3nLouros(rar)}
    ${frameHtml}
    <g clip-path="url(#v3c${i})">${v3nBgPattern(grupo)}</g>
    ${innerContent}
    ${sheen}
    ${footerHtml(`v3m${i}`)}
    ${v3nOrbitaFrente(rar)}
  </svg>`, rar);
}

// ---------- LOTE 1: CONSTÂNCIA (8) ----------
export const logs = (y=132) => `<g stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round">
  <path d="M58 ${y+10} L140 ${y-8} L144 ${y+2} L62 ${y+20} Z" fill="#6b3416"/>
  <path d="M62 ${y-8} L144 ${y+10} L140 ${y+20} L58 ${y+2} Z" fill="#8c471e"/>
  <path d="M68 ${y-4} L136 ${y+12}" stroke="#b86b35" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="${y+1}" rx="34" ry="8.5" fill="#4a140c"/>
  <ellipse cx="100" cy="${y}" rx="25" ry="5" fill="#ff6b24" stroke="none"/>
</g>`;

export const LOTE1 = {
  streak_3: (ganha = true) => v3nMoldura('constancia', 'br',
    `${logs(130)}${v3nFlame(100, 96, 0.84, '#ff6b24', '#ff9e4d', '#ffd23f', '#fff4b8')}
     <circle cx="65" cy="74" r="3" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="1.4"/>
     <circle cx="136" cy="68" r="2.6" fill="#ff9a3d" stroke="${V3N_INK}" stroke-width="1.3"/>`,
    (g) => v3nFaixa('3 DIAS', 'br', g), ganha),

  streak_7: (ganha = true) => v3nMoldura('constancia', 'br',
    `${logs(132)}${v3nFlame(100, 96, 0.98, '#f03e1a', '#ff9e4d', '#ffb82e', '#fff8cc')}
     <circle cx="60" cy="70" r="3.4" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="1.5"/>
     <circle cx="141" cy="64" r="2.8" fill="#ff9a3d" stroke="${V3N_INK}" stroke-width="1.4"/>
     <circle cx="136" cy="48" r="2.2" fill="#fff099"/>`,
    (g) => v3nFaixa('7 DIAS', 'br', g), ganha),

  streak_14: (ganha = true) => v3nMoldura('constancia', 'p',
    `<!-- Pira de pedra gravada -->
     <path d="M58 122 H142 L134 146 H66 Z" fill="#8b99bf" stroke="${V3N_INK}" stroke-width="3.4" stroke-linejoin="round"/>
     <path d="M64 128 H136" stroke="#dce6fa" stroke-width="2.2" stroke-linecap="round"/>
     <ellipse cx="100" cy="122" rx="34" ry="8" fill="#4a140c" stroke="${V3N_INK}" stroke-width="2.5"/>
     ${v3nFlame(86, 98, 0.62, '#e33219', '#ff9e4d', '#ffb82e', '#fff3aa')}
     ${v3nFlame(114, 98, 0.62, '#e33219', '#ff9e4d', '#ffb82e', '#fff3aa')}
     ${v3nFlame(100, 90, 0.94, '#ff5a20', '#ffb066', '#ffd23f', '#ffffff')}
     <path d="M62 56 L65 62 L71 65 L65 68 L62 74 L59 68 L53 65 L59 62 Z" fill="#fff099" stroke="${V3N_INK}" stroke-width="1.4"/>
     <path d="M140 50 L142.5 55 L147.5 57.5 L142.5 60 L140 65 L137.5 60 L132.5 57.5 L137.5 55 Z" fill="#fff099" stroke="${V3N_INK}" stroke-width="1.3"/>`,
    (g) => v3nFaixa('14 DIAS', 'p', g), ganha),

  streak_30: (ganha = true) => v3nMoldura('constancia', 'o',
    `<!-- Braseiro dourado + aura solar -->
     <circle cx="100" cy="88" r="46" fill="#ffd23f" opacity="0.22"/>
     <path d="M56 124 Q100 138 144 124 L132 146 H68 Z" fill="#d89200" stroke="${V3N_INK}" stroke-width="3.4" stroke-linejoin="round"/>
     <path d="M64 128 Q100 138 136 128" fill="none" stroke="#fff8cc" stroke-width="2"/>
     ${v3nFlame(79, 96, 0.66, '#d92818', '#ff8e3d', '#ffb82e', '#fff3aa')}
     ${v3nFlame(121, 96, 0.66, '#d92818', '#ff8e3d', '#ffb82e', '#fff3aa')}
     ${v3nFlame(100, 86, 1.06, '#ff4d1a', '#ffaa44', '#ffe066', '#ffffff')}
     <path d="M60 48 L63 55 L70 58 L63 61 L60 68 L57 61 L50 58 L57 55 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.5"/>
     <path d="M142 48 L145 55 L152 58 L145 61 L142 68 L139 61 L132 58 L139 55 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.5"/>`,
    (g) => v3nFaixa('30 DIAS', 'o', g), ganha),

  streak_60: (ganha = true) => v3nMoldura('constancia', 'l',
    `<!-- Cálice/asa de fênix suprema -->
     <circle cx="100" cy="90" r="50" fill="#ffe066" opacity="0.26"/>
     <!-- Asas solares abertas -->
     <path d="M98 118 C64 114 48 92 44 64 C58 72 68 82 74 96 C66 76 68 58 78 46 C80 64 88 80 98 96 Z" fill="#ff9e2c" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
     <path d="M102 118 C136 114 152 92 156 64 C142 72 132 82 126 96 C134 76 132 58 122 46 C120 64 112 80 102 96 Z" fill="#ff9e2c" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
     <path d="M94 114 C68 106 58 88 55 72 C68 80 78 92 86 108 Z" fill="#ffe26a"/>
     <path d="M106 114 C132 106 142 88 145 72 C132 80 122 92 114 108 Z" fill="#ffe26a"/>
     <!-- Pedestal real -->
     <path d="M62 126 H138 L130 148 H70 Z" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
     <polygon points="100,129 109,137 100,145 91,137" fill="#68f0ff" stroke="${V3N_INK}" stroke-width="1.8" class="n-twinkle"/>
     ${v3nFlame(100, 88, 1.08, '#ff331c', '#ff9a3d', '#ffe066', '#ffffff')}`,
    (g) => v3nFaixa('60 DIAS', 'l', g, true), ganha),

  dias_30: (ganha = true) => v3nMoldura('constancia', 'p',
    `<!-- Calendário 3D inclinado com espirais prateadas -->
     <g transform="rotate(-4 100 94)">
       <rect x="52" y="54" width="96" height="84" rx="12" fill="#2c3a5e" stroke="${V3N_INK}" stroke-width="3.6" transform="translate(4 5)"/>
       <rect x="52" y="54" width="96" height="84" rx="12" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6"/>
       <path d="M52 76 V66 A12 12 0 0 1 64 54 H136 A12 12 0 0 1 148 66 V76 Z" fill="#ff5a2a" stroke="${V3N_INK}" stroke-width="3.4"/>
       <rect x="68" y="42" width="12" height="22" rx="6" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="3"/>
       <rect x="120" y="42" width="12" height="22" rx="6" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="3"/>
       <text x="100" y="124" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="46" font-weight="800" fill="#18274a">30</text>
       <circle cx="136" cy="126" r="14" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="2.8"/>
       <path d="M130 126 L134 130 L142 121" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
     </g>`,
    (g) => v3nPlacaRomana('p', g), ganha),

  dias_100: (ganha = true) => v3nMoldura('constancia', 'o',
    `<!-- Calendário monumental dourado com selo de cera -->
     <g transform="translate(0 -2)">
       <rect x="49" y="54" width="102" height="84" rx="12" fill="#5c3400" stroke="${V3N_INK}" stroke-width="3.6" transform="translate(4 5)"/>
       <rect x="49" y="54" width="102" height="84" rx="12" fill="#fffdf5" stroke="${V3N_INK}" stroke-width="3.6"/>
       <path d="M49 77 V66 A12 12 0 0 1 61 54 H139 A12 12 0 0 1 151 66 V77 Z" fill="#e03a1e" stroke="${V3N_INK}" stroke-width="3.4"/>
       <rect x="65" y="41" width="13" height="24" rx="6" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3"/>
       <rect x="122" y="41" width="13" height="24" rx="6" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3"/>
       <text x="100" y="122" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="40" font-weight="800" fill="#7c2308">100</text>
       <path d="M58 46 L60 51 L65 53 L60 55 L58 60 L56 55 L51 53 L56 51 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.3"/>
       <path d="M142 46 L144 51 L149 53 L144 55 L142 60 L140 55 L135 53 L140 51 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.3"/>
     </g>`,
    (g) => v3nFaixa('100 DIAS', 'o', g, false, 16.5), ganha),

  dia_completo: (ganha = true) => v3nMoldura('constancia', 'p',
    `<!-- Prancheta esculpida com 3 selos esmeralda -->
     <rect x="54" y="48" width="92" height="96" rx="10" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="3.6"/>
     <rect x="62" y="56" width="76" height="80" rx="5" fill="#fff" stroke="${V3N_INK}" stroke-width="2.2"/>
     <path d="M80 42 H120 V54 H80 Z" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
     <circle cx="100" cy="40" r="7" fill="#ffe066" stroke="${V3N_INK}" stroke-width="2.8"/>
     ${[74, 96, 118].map(y => `
       <circle cx="78" cy="${y}" r="8.5" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="2.4"/>
       <path d="M74 ${y} L77 ${y+3} L82 ${y-3}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
       <rect x="93" y="${y-3.5}" width="36" height="7" rx="3.5" fill="#b9c6e8"/>`).join('')}`,
    (g) => v3nFaixa('COMPLETO', 'p', g, false, 15.5), ganha),

  // ---------- LOTE 1: SUPERAÇÃO (6) — para em Ouro ----------
  volta_por_cima: (ganha = true) => v3nMoldura('superacao', 'br',
    `<!-- Raios solares + sol nascente + picos em 3 camadas -->
     <g stroke="#ffe066" stroke-width="4" stroke-linecap="round" opacity="0.82">
       <line x1="100" y1="54" x2="100" y2="42"/><line x1="72" y1="64" x2="62" y2="54"/>
       <line x1="128" y1="64" x2="138" y2="54"/><line x1="60" y1="88" x2="48" y2="86"/><line x1="140" y1="88" x2="152" y2="86"/>
     </g>
     <path d="M62 114 A38 38 0 0 1 138 114 Z" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3.6"/>
     <path d="M72 114 A28 28 0 0 1 128 114 Z" fill="#fff3aa" opacity="0.72"/>
     <!-- Montanhas -->
     <polygon points="40,132 76,88 112,132" fill="#8f1e47" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
     <polygon points="76,88 86,102 74,104 68,99" fill="#ffe6ee"/>
     <polygon points="88,132 126,80 162,132" fill="#b82558" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
     <polygon points="126,80 138,97 124,99 116,94" fill="#fff"/>
     <path d="M40 130 H160 L152 142 H48 Z" fill="#59102c" stroke="${V3N_INK}" stroke-width="3"/>`,
    (g) => v3nFaixa('VOLTA', 'br', g), ganha),

  virou_o_jogo: (ganha = true) => v3nMoldura('superacao', 'br',
    `<!-- Seta circular espessa 3D + estrela facetada -->
     <path d="M66 112 A36 36 0 1 1 106 132" fill="none" stroke="${V3N_INK}" stroke-width="24" stroke-linecap="round"/>
     <path d="M66 112 A36 36 0 1 1 106 132" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>
     <path d="M68 110 A33 33 0 1 1 106 129" fill="none" stroke="#ffd4e0" stroke-width="4" stroke-linecap="round"/>
     <polygon points="42,102 84,96 66,136" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6" stroke-linejoin="round"/>
     <g transform="translate(100 94)">
       <polygon points="0,-24 7,-7 24,0 7,7 0,24 -7,7 -24,0 -7,-7" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
       <circle cx="0" cy="0" r="6" fill="#fff8cc"/>
     </g>`,
    (g) => v3nFaixa('VIRADA', 'br', g), ganha),

  subindo_regua: (ganha = true) => v3nMoldura('superacao', 'p',
    `<!-- Colunas 3D escalonadas + seta dourada ascendente -->
     <g stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round">
       <rect x="52" y="102" width="24" height="36" rx="3" fill="#dce6fa"/><polygon points="52,102 60,96 84,96 76,102" fill="#fff"/>
       <rect x="86" y="84" width="24" height="54" rx="3" fill="#dce6fa"/><polygon points="86,84 94,78 118,78 110,84" fill="#fff"/>
       <rect x="120" y="62" width="24" height="76" rx="3" fill="#ffe066"/><polygon points="120,62 128,56 152,56 144,62" fill="#fff8cc"/>
     </g>
     <path d="M48 92 L82 68 L98 76 L138 40" fill="none" stroke="${V3N_INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M48 92 L82 68 L98 76 L138 40" fill="none" stroke="#ffd23f" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
     <polygon points="120,38 148,32 142,60" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>`,
    (g) => v3nPlacaRomana('p', g), ganha),

  virada_10: (ganha = true) => v3nMoldura('superacao', 'p',
    `<!-- Setas helicoidais 3D entrelaçadas abraçando medalhão 10 -->
     <path d="M56 88 A44 44 0 0 1 138 66" fill="none" stroke="${V3N_INK}" stroke-width="18" stroke-linecap="round"/>
     <path d="M56 88 A44 44 0 0 1 138 66" fill="none" stroke="#fff" stroke-width="10.5" stroke-linecap="round"/>
     <polygon points="148,46 148,84 114,68" fill="#fff" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
     <path d="M144 104 A44 44 0 0 1 62 126" fill="none" stroke="${V3N_INK}" stroke-width="18" stroke-linecap="round"/>
     <path d="M144 104 A44 44 0 0 1 62 126" fill="none" stroke="#ffd23f" stroke-width="10.5" stroke-linecap="round"/>
     <polygon points="52,146 52,108 86,124" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
     <circle cx="100" cy="96" r="28" fill="#5d0d29" stroke="${V3N_INK}" stroke-width="3.6"/>
     <circle cx="100" cy="96" r="22" fill="none" stroke="#ffe066" stroke-width="2"/>
     <text x="100" y="106" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="28" font-weight="800" fill="#fff">10</text>`,
    (g) => v3nPlacaRomana('p', g), ganha),

  memoria_boa: (ganha = true) => v3nMoldura('superacao', 'p',
    `<!-- Cronômetro de bolso heráldico + selo esmeralda -->
     <rect x="88" y="42" width="24" height="14" rx="4" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="3"/>
     <circle cx="100" cy="38" r="7" fill="none" stroke="${V3N_INK}" stroke-width="6"/>
     <circle cx="100" cy="38" r="7" fill="none" stroke="#ffe066" stroke-width="2.6"/>
     <circle cx="100" cy="98" r="44" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="3.8"/>
     <circle cx="100" cy="98" r="36" fill="#fff" stroke="${V3N_INK}" stroke-width="2.6"/>
     <g stroke="#96a6cb" stroke-width="3" stroke-linecap="round">
       <line x1="100" y1="68" x2="100" y2="75"/><line x1="100" y1="121" x2="100" y2="128"/>
       <line x1="70" y1="98" x2="77" y2="98"/><line x1="123" y1="98" x2="130" y2="98"/>
     </g>
     <path d="M100 74 V98 L118 109" fill="none" stroke="#6a3fe0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
     <circle cx="100" cy="98" r="5" fill="${V3N_INK}"/>
     <g transform="translate(132 124)">
       <circle cx="0" cy="0" r="19" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3.2"/>
       <path d="M-7 1 L-2 6 L8 -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
     </g>`,
    (g) => v3nPlacaRomana('p', g), ganha),

  caderno_limpo: (ganha = true) => v3nMoldura('superacao', 'o',
    `<!-- Caderno aberto 3D com capa dura roxa, páginas curvas e selo esmeralda -->
     <g transform="translate(0 -2)">
       <path d="M52 132 L100 146 L148 132 L148 124 L52 124 Z" fill="#320517" opacity="0.5"/>
       <path d="M46 70 Q73 62 100 72 Q127 62 154 70 L154 128 Q127 120 100 132 Q73 120 46 128 Z" fill="#5e32d6" stroke="${V3N_INK}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M52 67 Q76 59 100 69 L100 126 Q76 116 52 123 Z" fill="#f7f9ff" stroke="${V3N_INK}" stroke-width="2.6" stroke-linejoin="round"/>
       <path d="M148 67 Q124 59 100 69 L100 126 Q124 116 148 123 Z" fill="#ffffff" stroke="${V3N_INK}" stroke-width="2.6" stroke-linejoin="round"/>
       <g stroke="#9aa8d1" stroke-width="2.2" stroke-linecap="round" opacity="0.78">
         <path d="M61 81 Q76 77 91 82"/><path d="M61 92 Q76 88 91 93"/><path d="M61 103 Q76 99 91 104"/>
         <path d="M109 82 Q124 77 139 81"/><path d="M109 93 Q124 88 139 92"/><path d="M109 104 Q124 99 139 103"/>
       </g>
       ${[77,91,105,119].map(y => `<rect x="94" y="${y}" width="12" height="5" rx="2.5" fill="#ffe066" stroke="${V3N_INK}" stroke-width="1.6"/>`).join('')}
     </g>
     <g transform="translate(128 112)">
       <path d="M-8 10 L-12 28 L-4 23 L2 28 L4 10 Z" fill="#1b9e58" stroke="${V3N_INK}" stroke-width="2.2" stroke-linejoin="round"/>
       <circle cx="0" cy="0" r="21" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3.4"/>
       <circle cx="0" cy="0" r="15.5" fill="none" stroke="#b9ffd8" stroke-width="1.8"/>
       <path d="M-8 1 L-2 7 L10 -6" fill="none" stroke="${V3N_INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M-8 1 L-2 7 L10 -6" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
     </g>
     <path d="M62 52 L65 59 L72 62 L65 65 L62 72 L59 65 L52 62 L59 59 Z" fill="#fff3aa" stroke="${V3N_INK}" stroke-width="1.6"/>
     <path d="M138 44 L140 49 L145 51 L140 53 L138 58 L136 53 L131 51 L136 49 Z" fill="#fff3aa" stroke="${V3N_INK}" stroke-width="1.4"/>`,
    (g) => v3nPlacaRomana('o', g), ganha)
};


// =========================================================================
// V3-NOVA COLECIONÁVEL — Lote 2 (Habilidades 10 + Prática 7 + Explorar 5)
// ZERO <filter>. Bronze e Prata: 100% foscos e estáticos.
// =========================================================================
