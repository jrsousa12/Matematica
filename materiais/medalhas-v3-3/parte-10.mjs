// Medalhas V3.3 do professor, parte 10 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';

export function v38AplicarColunas(svg, id) {
  if (id !== 'subindo_regua') return svg;
  const uid = proximo();
  const INK = '#1f2e52';
  const defs = `
    <linearGradient id="clSilF${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2f6ff"/><stop offset="0.55" stop-color="#b8c8e6"/><stop offset="1" stop-color="#7c90b8"/>
    </linearGradient>
    <linearGradient id="clSilS${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8b9ec4"/><stop offset="1" stop-color="#485a82"/>
    </linearGradient>
    <linearGradient id="clBlueF${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7da6e8"/><stop offset="0.55" stop-color="#3c66b0"/><stop offset="1" stop-color="#203b73"/>
    </linearGradient>
    <linearGradient id="clBlueS${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e5091"/><stop offset="1" stop-color="#172a52"/>
    </linearGradient>
    <linearGradient id="clGoldF${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff8cc"/><stop offset="0.42" stop-color="#ffd24d"/><stop offset="0.85" stop-color="#d48806"/><stop offset="1" stop-color="#8a5000"/>
    </linearGradient>
    <linearGradient id="clGoldS${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d48806"/><stop offset="1" stop-color="#6e3800"/>
    </linearGradient>
    <linearGradient id="clBase${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#485a82"/><stop offset="0.5" stop-color="#aebfde"/><stop offset="1" stop-color="#36466b"/>
    </linearGradient>`;
  const c3 = (x, ty, w, h, d, fg, sg, tc) => `<g>
    <rect x="${x}" y="${ty}" width="${w}" height="${h}" rx="1.5" fill="url(#${fg})" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
    <polygon points="${x},${ty} ${x+d},${ty-d*0.72} ${x+w+d},${ty-d*0.72} ${x+w},${ty}" fill="${tc}" stroke="${INK}" stroke-width="0.95" stroke-linejoin="round"/>
    <polygon points="${x+w},${ty} ${x+w+d},${ty-d*0.72} ${x+w+d},${ty+h-d*0.72} ${x+w},${ty+h}" fill="url(#${sg})" stroke="${INK}" stroke-width="0.95" stroke-linejoin="round"/>
  </g>`;
  const body = `<g class="v38-colunas">
      <ellipse cx="100" cy="140" rx="52" ry="6.5" fill="#13203d" opacity="0.28"/>
      <path d="M46 135 H154 L158 142 H42 Z" fill="url(#clBase${uid})" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <line x1="48" y1="138" x2="152" y2="138" stroke="#e6efff" stroke-width="0.75" opacity="0.65"/>
      ${c3(50, 104, 22, 31, 7.5, `clSilF${uid}`, `clSilS${uid}`, '#ffffff')}
      <line x1="56" y1="108" x2="56" y2="131" stroke="#ffffff" stroke-width="1.1" opacity="0.65" stroke-linecap="round"/>
      ${c3(84, 85, 22, 50, 7.5, `clBlueF${uid}`, `clBlueS${uid}`, '#b3d0ff')}
      <line x1="90" y1="89" x2="90" y2="131" stroke="#d4e6ff" stroke-width="1.1" opacity="0.62" stroke-linecap="round"/>
      ${c3(118, 63, 22, 72, 7.5, `clGoldF${uid}`, `clGoldS${uid}`, '#fff8cc')}
      <line x1="124" y1="67" x2="124" y2="131" stroke="#fffdf0" stroke-width="1.15" opacity="0.7" stroke-linecap="round"/>
      <path d="M47 94 L80 68 L96 76 L136 42" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M47 94 L80 68 L96 76 L136 42" fill="none" stroke="url(#clGoldF${uid})" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="122,38 147,33 140,57" fill="url(#clGoldF${uid})" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M136 39 L137.8 43.2 L142 45 L137.8 46.8 L136 51 L134.2 46.8 L130 45 L134.2 43.2 Z" fill="#fffdf0" opacity="0.9"/>
      <path d="M62 56 L63.6 60 L67.6 61.6 L63.6 63.2 L62 67.2 L60.4 63.2 L56.4 61.6 L60.4 60 Z" fill="#fff8cc" stroke="${INK}" stroke-width="0.65"/>
    </g>`;
  const re = /<!-- Colunas 3D[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarCronometro(svg, id) {
  if (id !== 'memoria_boa') return svg;
  const uid = proximo();
  const INK = '#1f2e52';
  const ticks = [...Array(12)].map((_, k) => {
    const a = (k * 30 - 90) * Math.PI / 180;
    const isMaj = k % 3 === 0;
    const r1 = isMaj ? 28.5 : 30.5;
    return `<line x1="${(100 + r1 * Math.cos(a)).toFixed(1)}" y1="${(98 + r1 * Math.sin(a)).toFixed(1)}" x2="${(100 + 35 * Math.cos(a)).toFixed(1)}" y2="${(98 + 35 * Math.sin(a)).toFixed(1)}" stroke="#2f477d" stroke-width="${isMaj ? 1.5 : 0.85}" opacity="${isMaj ? 0.85 : 0.55}" stroke-linecap="round"/>`;
  }).join('');
  const defs = `
    <linearGradient id="crSil${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#dce6fa"/>
      <stop offset="0.72" stop-color="#8b9dc4"/><stop offset="1" stop-color="#3c4d75"/>
    </linearGradient>
    <linearGradient id="crGold${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff8cc"/><stop offset="0.45" stop-color="#f5c233"/><stop offset="1" stop-color="#8a5000"/>
    </linearGradient>
    <radialGradient id="crDialW${uid}" cx="0.38" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.68" stop-color="#f4f6fc"/><stop offset="1" stop-color="#cbd5eb"/>
    </radialGradient>
    <radialGradient id="crSeal${uid}" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#8effc1"/><stop offset="0.5" stop-color="#25b368"/><stop offset="1" stop-color="#0f5c34"/>
    </radialGradient>`;
  const body = `<g class="v38-cron">
      <circle cx="101" cy="102" r="44.5" fill="#13203d" opacity="0.25"/>
      <rect x="65" y="54" width="8" height="10" rx="2" transform="rotate(-38 69 59)" fill="url(#crGold${uid})" stroke="${INK}" stroke-width="0.95"/>
      <rect x="127" y="54" width="8" height="10" rx="2" transform="rotate(38 131 59)" fill="url(#crGold${uid})" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="100" cy="39" r="8" fill="none" stroke="${INK}" stroke-width="4.2"/>
      <circle cx="100" cy="39" r="8" fill="none" stroke="url(#crGold${uid})" stroke-width="2.1"/>
      <rect x="89.5" y="45" width="21" height="10" rx="3" fill="url(#crSil${uid})" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="100" cy="98" r="44.5" fill="url(#crSil${uid})" stroke="${INK}" stroke-width="1.35"/>
      <circle cx="100" cy="56.5" r="1.7" fill="#fffdf5" stroke="${INK}" stroke-width="0.6"/>
      <circle cx="100" cy="139.5" r="1.7" fill="#fffdf5" stroke="${INK}" stroke-width="0.6"/>
      <circle cx="58.5" cy="98" r="1.7" fill="#fffdf5" stroke="${INK}" stroke-width="0.6"/>
      <circle cx="141.5" cy="98" r="1.7" fill="#fffdf5" stroke="${INK}" stroke-width="0.6"/>
      <circle cx="100" cy="98" r="37" fill="url(#crDialW${uid})" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="100" cy="98" r="32" fill="none" stroke="#8b9dc4" stroke-width="0.65" opacity="0.55" stroke-dasharray="1.5 2.5"/>
      <g>${ticks}</g>
      <path d="M100 98 L100 71 A27 27 0 0 1 123 111.5 Z" fill="#6a3fe0" opacity="0.14"/>
      <path d="M100 71 V98" stroke="#1f2e52" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M100 98 L120 110" stroke="#c93048" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="100" cy="98" r="4.4" fill="url(#crGold${uid})" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="98.6" cy="96.6" r="1.2" fill="#ffffff" opacity="0.85"/>
      <g transform="translate(132 124)">
        <circle cx="0" cy="0" r="18.2" fill="url(#crSil${uid})" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="0" cy="0" r="15" fill="url(#crSeal${uid})" stroke="${INK}" stroke-width="0.85"/>
        <circle cx="0" cy="0" r="11.5" fill="none" stroke="#c8ffe0" stroke-width="0.7" opacity="0.8"/>
        <path d="M-5.5 0.6 L-1 5.1 L6.8 -4.2" fill="none" stroke="#113823" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-5.5 0.6 L-1 5.1 L6.8 -4.2" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  const re = /<!-- Cronômetro de bolso[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarEstante(svg, id) {
  if (id !== 'licoes_20') return svg;
  const uid = proximo();
  const defs = `
    <linearGradient id="eaShelfTop${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2bd7c"/><stop offset="0.55" stop-color="#c98042"/><stop offset="1" stop-color="#8f4c1e"/>
    </linearGradient>
    <linearGradient id="eaShelfFront${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a85c27"/><stop offset="0.6" stop-color="#763a14"/><stop offset="1" stop-color="#4f2309"/>
    </linearGradient>
    <linearGradient id="eaBk1${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff8da5"/><stop offset="0.24" stop-color="#d93860"/><stop offset="0.78" stop-color="#9e1e42"/><stop offset="1" stop-color="#69102b"/>
    </linearGradient>
    <linearGradient id="eaBk2${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff0a6"/><stop offset="0.24" stop-color="#f2b529"/><stop offset="0.78" stop-color="#b87609"/><stop offset="1" stop-color="#7d4a02"/>
    </linearGradient>
    <linearGradient id="eaBk3${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#a8f5ff"/><stop offset="0.24" stop-color="#2ca8c9"/><stop offset="0.78" stop-color="#146585"/><stop offset="1" stop-color="#0a3c54"/>
    </linearGradient>
    <linearGradient id="eaBk4${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#dcd0ff"/><stop offset="0.28" stop-color="#8b65d9"/><stop offset="0.8" stop-color="#52319e"/><stop offset="1" stop-color="#311a69"/>
    </linearGradient>
    <linearGradient id="eaBk5${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#9ff0c0"/><stop offset="0.25" stop-color="#26a662"/><stop offset="0.78" stop-color="#12693d"/><stop offset="1" stop-color="#084024"/>
    </linearGradient>
    <linearGradient id="eaPages${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#e3d5b3"/>
    </linearGradient>`;
  const body = `<g class="v38-estante">
      <ellipse cx="100" cy="128" rx="54" ry="4.5" fill="#1f0d4f" opacity="0.45"/>
      <path d="M51 136 L51 144 L61 136 Z" fill="#4e5e85" stroke="#36466b" stroke-width="1" stroke-linejoin="round"/>
      <path d="M149 136 L149 144 L139 136 Z" fill="#4e5e85" stroke="#36466b" stroke-width="1" stroke-linejoin="round"/>
      <g>
        <path d="M47 61 H64 L66 58 H49 Z" fill="url(#eaPages${uid})" stroke="#36466b" stroke-width="0.9" stroke-linejoin="round"/>
        <rect x="46" y="61" width="18" height="67" rx="3" fill="url(#eaBk1${uid})" stroke="#36466b" stroke-width="1.25"/>
        <path d="M49 63 V125" stroke="#ffd4de" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
        <rect x="47.2" y="70" width="15.6" height="4" rx="1" fill="#ffe28a" stroke="#7d4a02" stroke-width="0.6"/>
        <rect x="47.2" y="114" width="15.6" height="3.5" rx="1" fill="#ffe28a" stroke="#7d4a02" stroke-width="0.6"/>
        <rect x="50" y="81" width="10" height="23" rx="1.6" fill="#fff5e6" stroke="#9e1e42" stroke-width="0.8"/>
        <path d="M52.5 87 H57.5 M52.5 91.5 H57.5 M52.5 96 H56" stroke="#9e1e42" stroke-width="0.9" stroke-linecap="round"/>
      </g>
      <g>
        <path d="M67 48 H86 L88 45 H69 Z" fill="url(#eaPages${uid})" stroke="#36466b" stroke-width="0.9" stroke-linejoin="round"/>
        <rect x="66" y="48" width="21" height="80" rx="3" fill="url(#eaBk2${uid})" stroke="#36466b" stroke-width="1.25"/>
        <path d="M69.5 50 V125" stroke="#fff7cc" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
        <rect x="67.2" y="57" width="18.6" height="4.2" rx="1" fill="#fff3c4" stroke="#7d4a02" stroke-width="0.6"/>
        <rect x="67.2" y="65" width="18.6" height="2" rx="0.8" fill="#7d4a02" opacity="0.55"/>
        <rect x="67.2" y="112" width="18.6" height="4.2" rx="1" fill="#fff3c4" stroke="#7d4a02" stroke-width="0.6"/>
        <circle cx="76.5" cy="88" r="5.5" fill="#fff7d6" stroke="#7d4a02" stroke-width="0.9"/>
        <path d="M76.5 84.3 L77.6 86.7 L80.2 87 L78.3 88.8 L78.8 91.4 L76.5 90.1 L74.2 91.4 L74.7 88.8 L72.8 87 L75.4 86.7 Z" fill="#d88c00"/>
      </g>
      <g>
        <path d="M90 56 H107 L109 53 H92 Z" fill="url(#eaPages${uid})" stroke="#36466b" stroke-width="0.9" stroke-linejoin="round"/>
        <rect x="89" y="56" width="19" height="72" rx="3" fill="url(#eaBk3${uid})" stroke="#36466b" stroke-width="1.25"/>
        <path d="M92.2 58 V125" stroke="#d4f9ff" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
        <rect x="90.2" y="66" width="16.6" height="3.2" rx="0.8" fill="#e6faff" stroke="#0a3c54" stroke-width="0.55"/>
        <rect x="90.2" y="113" width="16.6" height="3.2" rx="0.8" fill="#e6faff" stroke="#0a3c54" stroke-width="0.55"/>
        <text x="98.5" y="96" text-anchor="middle" font-family="Georgia, serif" font-size="13.5" font-weight="700" fill="#e8fcff" opacity="0.95">π</text>
      </g>
      <g>
        <path d="M110.5 64 H119.5 L121 61.5 H112 Z" fill="url(#eaPages${uid})" stroke="#36466b" stroke-width="0.85" stroke-linejoin="round"/>
        <rect x="109.5" y="64" width="10.5" height="64" rx="2.2" fill="url(#eaBk4${uid})" stroke="#36466b" stroke-width="1.15"/>
        <rect x="110.5" y="73" width="8.5" height="2.6" rx="0.7" fill="#f3eeff" opacity="0.8"/>
        <rect x="110.5" y="113" width="8.5" height="2.6" rx="0.7" fill="#f3eeff" opacity="0.8"/>
      </g>
      <g transform="rotate(14 128 128)">
        <path d="M123.5 58 H141 L142.8 55.2 H125.2 Z" fill="url(#eaPages${uid})" stroke="#36466b" stroke-width="0.9" stroke-linejoin="round"/>
        <rect x="122.5" y="58" width="19" height="70" rx="3" fill="url(#eaBk5${uid})" stroke="#36466b" stroke-width="1.25"/>
        <path d="M125.5 60 V125" stroke="#ccf7de" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
        <rect x="123.7" y="68" width="16.6" height="3.8" rx="1" fill="#ffe28a" stroke="#084024" stroke-width="0.55"/>
        <rect x="123.7" y="113" width="16.6" height="3.4" rx="1" fill="#ffe28a" stroke="#084024" stroke-width="0.55"/>
        <path d="M130 56 V76 L132.5 73.5 L135 76 V56 Z" fill="#ff4d6d" stroke="#7a1026" stroke-width="0.65" stroke-linejoin="round"/>
      </g>
      <path d="M40 128 H160 L156 124.5 H44 Z" fill="url(#eaShelfTop${uid})" stroke="#36466b" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="38" y="128" width="124" height="9.5" rx="3" fill="url(#eaShelfFront${uid})" stroke="#36466b" stroke-width="1.25"/>
      <path d="M42 130.6 H158" stroke="#f7cf9b" stroke-width="0.95" stroke-linecap="round" opacity="0.6"/>
      <path d="M48 134.2 H86 M108 134.2 H148" stroke="#47200b" stroke-width="0.7" stroke-linecap="round" opacity="0.45"/>
    </g>`;
  const re = /<!-- Estante com 4 livros em relevo -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38Star8(cx, cy, R, rInner, cL, cD, cDiag, cCore, ink, sw = 0.95) {
  const s = R * 0.64, d = rInner * 0.72;
  return `<g transform="translate(${cx} ${cy})">
    <path d="M0 ${-s} L${d} ${-d} L${s} 0 L${d} ${d} L0 ${s} L${-d} ${d} L${-s} 0 L${-d} ${-d} Z" transform="rotate(45)" fill="${cDiag}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <polygon points="0,${-R} ${rInner},${-rInner} 0,0" fill="${cL}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="0,${-R} ${-rInner},${-rInner} 0,0" fill="${cD}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="${R},0 ${rInner},${-rInner} 0,0" fill="${cL}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="${R},0 ${rInner},${rInner} 0,0" fill="${cD}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="0,${R} ${rInner},${rInner} 0,0" fill="${cD}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="0,${R} ${-rInner},${rInner} 0,0" fill="${cL}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="${-R},0 ${-rInner},${-rInner} 0,0" fill="${cL}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <polygon points="${-R},0 ${-rInner},${rInner} 0,0" fill="${cD}" stroke="${ink}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="${(rInner * 0.88).toFixed(1)}" fill="${cCore}" stroke="${ink}" stroke-width="${(sw * 0.8).toFixed(2)}"/>
    <circle cx="${(-rInner * 0.22).toFixed(1)}" cy="${(-rInner * 0.22).toFixed(1)}" r="${(rInner * 0.26).toFixed(1)}" fill="#ffffff" opacity="0.88"/>
  </g>`;
}
