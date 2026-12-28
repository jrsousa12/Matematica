// Medalhas V3.3 do professor, parte 9 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';

export function v38AplicarCaderno(svg, id) {
  if (id !== 'caderno_limpo') return svg;
  const uid = proximo();
  const INK = '#421d00';
  const defs = `
    <linearGradient id="cdCover${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8b5cff"/>
      <stop offset="0.45" stop-color="#5e32d6"/>
      <stop offset="1" stop-color="#2c146b"/>
    </linearGradient>
    <linearGradient id="cdPageL${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e8e2d5"/>
      <stop offset="0.72" stop-color="#fffdf8"/>
      <stop offset="1" stop-color="#d4cbba"/>
    </linearGradient>
    <linearGradient id="cdPageR${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d4cbba"/>
      <stop offset="0.28" stop-color="#fffdf8"/>
      <stop offset="1" stop-color="#ece6da"/>
    </linearGradient>
    <linearGradient id="cdGold${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff8cc"/>
      <stop offset="0.45" stop-color="#f5c233"/>
      <stop offset="1" stop-color="#8a5000"/>
    </linearGradient>
    <radialGradient id="cdSeal${uid}" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#8effc1"/>
      <stop offset="0.5" stop-color="#25b368"/>
      <stop offset="1" stop-color="#0f5c34"/>
    </radialGradient>
    <linearGradient id="cdRib${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f05252"/>
      <stop offset="0.6" stop-color="#b81d2a"/>
      <stop offset="1" stop-color="#6e0d16"/>
    </linearGradient>`;
  const body = `<g class="v38-caderno">
      <ellipse cx="100" cy="136" rx="53" ry="8.5" fill="#2c0b17" opacity="0.28"/>
      <path d="M43 70 Q72 60 100 71 Q128 60 157 70 L157 129 Q128 119 100 132 Q72 119 43 129 Z"
            fill="url(#cdCover${uid})" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M43 70 L53 67 L49 76 Z M157 70 L147 67 L151 76 Z M43 129 L53 126 L49 120 Z M157 129 L147 126 L151 120 Z"
            fill="url(#cdGold${uid})" stroke="${INK}" stroke-width="0.65" stroke-linejoin="round"/>
      <path d="M97 122 L95 142 L100 138 L105 142 L103 122 Z" fill="url(#cdRib${uid})" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M50 67 Q75 58 100 69 L100 125 Q75 115 50 122 Z"
            fill="url(#cdPageL${uid})" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M150 67 Q125 58 100 69 L100 125 Q125 115 150 122 Z"
            fill="url(#cdPageR${uid})" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M59 77 Q75 73 91 78" stroke="#c98a12" stroke-width="1.45" fill="none" stroke-linecap="round"/>
      <path d="M109 78 Q125 73 141 77" stroke="#c98a12" stroke-width="1.45" fill="none" stroke-linecap="round"/>
      <g stroke="#9ca6c2" stroke-width="0.95" stroke-linecap="round" opacity="0.72" fill="none">
        <path d="M59 87 Q75 83 91 88"/><path d="M59 96 Q75 92 91 97"/><path d="M59 105 Q75 101 91 106"/>
        <path d="M109 88 Q125 83 141 87"/><path d="M109 97 Q125 92 141 96"/>
      </g>
      <path d="M74 111 L75.6 114.2 L79 114.6 L76.4 116.8 L77.2 120 L74 118.2 L70.8 120 L71.6 116.8 L69 114.6 L72.4 114.2 Z"
            fill="url(#cdGold${uid})" stroke="${INK}" stroke-width="0.5"/>
      <line x1="100" y1="70" x2="100" y2="124" stroke="#8a5000" stroke-width="1.1" opacity="0.75"/>
      <g transform="translate(130 112)">
        <path d="M-7 10 L-11 27 L-3.5 22 L2.5 27 L4.5 10 Z" fill="#17854b" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="19.5" fill="url(#cdGold${uid})" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="16" fill="url(#cdSeal${uid})" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="0" cy="0" r="12.5" fill="none" stroke="#c8ffe0" stroke-width="0.75" opacity="0.8"/>
        <path d="M-6.2 0.8 L-1.2 5.8 L7.8 -4.8" fill="none" stroke="#113823" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-6.2 0.8 L-1.2 5.8 L7.8 -4.8" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <path d="M60 49 L62 54 L67 56 L62 58 L60 63 L58 58 L53 56 L58 54 Z" fill="#fff8cc" stroke="${INK}" stroke-width="0.7"/>
      <path d="M140 43 L141.6 47 L145.6 48.6 L141.6 50.2 L140 54.2 L138.4 50.2 L134.4 48.6 L138.4 47 Z" fill="#fff8cc" stroke="${INK}" stroke-width="0.65"/>
    </g>`;
  const re = /<!-- Caderno aberto 3D[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarCalendario(svg, id) {
  if (id !== 'dias_30' && id !== 'dias_100') return svg;
  const isOuro = id === 'dias_100';
  const uid = proximo();
  const ink = isOuro ? '#421d00' : '#1f2e52';
  const rot = isOuro ? '' : 'transform="rotate(-3 100 94)"';
  const num = isOuro ? '100' : '30';
  const fs = isOuro ? '37' : '44';
  const defs = `
    <linearGradient id="clPaper${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.72" stop-color="#f7f4ec"/>
      <stop offset="1" stop-color="#ded6c5"/>
    </linearGradient>
    <linearGradient id="clHeadBlue${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5d85d6"/>
      <stop offset="0.55" stop-color="#2c4e94"/>
      <stop offset="1" stop-color="#172c59"/>
    </linearGradient>
    <linearGradient id="clHeadRuby${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e34d42"/>
      <stop offset="0.52" stop-color="#a81d22"/>
      <stop offset="1" stop-color="#5e0c14"/>
    </linearGradient>
    <linearGradient id="clRing${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${isOuro ? '#8a5000' : '#3c4d75'}"/>
      <stop offset="0.35" stop-color="${isOuro ? '#fff8cc' : '#ffffff'}"/>
      <stop offset="0.70" stop-color="${isOuro ? '#f5c233' : '#aebfde'}"/>
      <stop offset="1" stop-color="${isOuro ? '#6e3b00' : '#36466b'}"/>
    </linearGradient>
    <linearGradient id="clFrame${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${isOuro ? '#fff8cc' : '#ffffff'}"/>
      <stop offset="0.35" stop-color="${isOuro ? '#ffd24d' : '#dce6fa'}"/>
      <stop offset="0.75" stop-color="${isOuro ? '#c97d06' : '#8b9dc4'}"/>
      <stop offset="1" stop-color="${isOuro ? '#6e3800' : '#3c4d75'}"/>
    </linearGradient>
    <radialGradient id="clSeal${uid}" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#8effc1"/>
      <stop offset="0.5" stop-color="#25b368"/>
      <stop offset="1" stop-color="#0f5c34"/>
    </radialGradient>
    <radialGradient id="clWax${uid}" cx="0.35" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#fff099"/>
      <stop offset="0.5" stop-color="#d98a00"/>
      <stop offset="1" stop-color="#6e3600"/>
    </radialGradient>`;
  const body = `<g class="v38-cal" ${rot}>
      <rect x="49" y="54" width="102" height="86" rx="12" fill="${isOuro ? '#3d1c00' : '#1a2745'}" opacity="0.28" transform="translate(2.5 4.5)"/>
      <rect x="49" y="52" width="102" height="86" rx="12" fill="url(#clFrame${uid})" stroke="${ink}" stroke-width="1.35"/>
      <rect x="54" y="57" width="92" height="76" rx="8" fill="url(#clPaper${uid})" stroke="${ink}" stroke-width="0.9"/>
      <path d="M54 78 V65 A8 8 0 0 1 62 57 H138 A8 8 0 0 1 146 65 V78 Z"
            fill="url(#${isOuro ? 'clHeadRuby' : 'clHeadBlue'}${uid})" stroke="${ink}" stroke-width="0.95"/>
      <line x1="60" y1="74.5" x2="140" y2="74.5" stroke="${isOuro ? '#ffe680' : '#dce6fa'}" stroke-width="0.8" opacity="0.72"/>
      <rect x="69.4" y="44" width="7.2" height="17" rx="3.6" fill="url(#clRing${uid})" stroke="${ink}" stroke-width="0.95"/>
      <rect x="96.4" y="44" width="7.2" height="17" rx="3.6" fill="url(#clRing${uid})" stroke="${ink}" stroke-width="0.95"/>
      <rect x="123.4" y="44" width="7.2" height="17" rx="3.6" fill="url(#clRing${uid})" stroke="${ink}" stroke-width="0.95"/>
      <text x="100" y="119" text-anchor="middle" font-family="Georgia, serif" font-size="${fs}" font-weight="700" fill="${isOuro ? '#7a1f0a' : '#1a2c54'}">${num}</text>
      <path d="M54 123 L66 133 H54 Z" fill="#cfc5b2" stroke="${ink}" stroke-width="0.7" stroke-linejoin="round"/>
      ${!isOuro ? `
        <g transform="translate(137 124)">
          <circle cx="0" cy="0" r="13" fill="url(#clFrame${uid})" stroke="${ink}" stroke-width="1.05"/>
          <circle cx="0" cy="0" r="10.2" fill="url(#clSeal${uid})" stroke="${ink}" stroke-width="0.75"/>
          <path d="M-4.5 0.5 L-1 4 L4.8 -3" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </g>` : `
        <g transform="translate(137 124)">
          <path d="M-5 8 L-8 21 L-2.5 17.5 L2.5 21 L4.5 8 Z" fill="#b81d2a" stroke="${ink}" stroke-width="0.85" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="13" fill="url(#clWax${uid})" stroke="${ink}" stroke-width="1.05"/>
          <circle cx="0" cy="0" r="9.6" fill="none" stroke="#fff8cc" stroke-width="0.75" opacity="0.8"/>
          <path d="M0 -5 L1.5 -1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5 -1.5 Z" fill="#fff8cc"/>
        </g>
        <path d="M56 44 L57.8 48.5 L62.5 50.3 L57.8 52.1 L56 56.6 L54.2 52.1 L49.5 50.3 L54.2 48.5 Z" fill="#fff8cc" stroke="${ink}" stroke-width="0.68"/>
        <path d="M144 44 L145.8 48.5 L150.5 50.3 L145.8 52.1 L144 56.6 L142.2 52.1 L137.5 50.3 L142.2 48.5 Z" fill="#fff8cc" stroke="${ink}" stroke-width="0.68"/>`}
    </g>`;
  const re = isOuro
    ? /<!-- Calendário monumental[\s\S]*?(?=<g class="v37-fita">)/
    : /<!-- Calendário 3D[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarGaleria(svg, id) {
  if (id !== 'galeria') return svg;
  const uid = proximo();
  const INK = '#1f174d';
  const defs = `
    <linearGradient id="glCyan${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e9fdff"/>
      <stop offset="0.38" stop-color="#5ef0ff"/>
      <stop offset="0.78" stop-color="#1e88b8"/>
      <stop offset="1" stop-color="#0b3d5c"/>
    </linearGradient>
    <linearGradient id="glRose${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe0ea"/>
      <stop offset="0.4" stop-color="#ff6b9d"/>
      <stop offset="0.78" stop-color="#b8245e"/>
      <stop offset="1" stop-color="#5e0d2c"/>
    </linearGradient>
    <linearGradient id="glGold${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff8cc"/>
      <stop offset="0.35" stop-color="#ffd24d"/>
      <stop offset="0.75" stop-color="#c97d06"/>
      <stop offset="1" stop-color="#6e3800"/>
    </linearGradient>
    <linearGradient id="glWinC${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#126e96"/>
      <stop offset="1" stop-color="#092d4a"/>
    </linearGradient>
    <linearGradient id="glWinR${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9e1e4e"/>
      <stop offset="1" stop-color="#420c26"/>
    </linearGradient>
    <linearGradient id="glWinA${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4b2699"/>
      <stop offset="0.5" stop-color="#281661"/>
      <stop offset="1" stop-color="#192359"/>
    </linearGradient>
    <radialGradient id="glGlow${uid}" cx="0.5" cy="0.48" r="0.52">
      <stop offset="0" stop-color="#fff8cc" stop-opacity="0.55"/>
      <stop offset="0.55" stop-color="#68f0ff" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#b76dff" stop-opacity="0"/>
    </radialGradient>`;
  const body = `<g class="v38-galeria">
      <circle cx="100" cy="90" r="52" fill="url(#glGlow${uid})"/>
      <g transform="rotate(-17 100 132)">
        <rect x="52" y="51" width="52" height="76" rx="7.5" fill="#130f33" opacity="0.32" transform="translate(1 3)"/>
        <rect x="52" y="50" width="52" height="76" rx="7.5" fill="url(#glCyan${uid})" stroke="${INK}" stroke-width="1.25"/>
        <rect x="57" y="55" width="42" height="50" rx="4.5" fill="url(#glWinC${uid})" stroke="${INK}" stroke-width="0.85"/>
        <polygon points="78,66 89,80 78,94 67,80" fill="#8af2ff" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>
        <polygon points="78,72 84,80 78,88 72,80" fill="#e9fdff"/>
        <path d="M59 95 L93 57 L99 57 L65 103 Z" fill="#ffffff" opacity="0.16"/>
        <rect x="61" y="110" width="34" height="6" rx="3" fill="#0b3d5c" stroke="${INK}" stroke-width="0.65"/>
        <circle cx="71" cy="113" r="1.4" fill="#8af2ff"/><circle cx="78" cy="113" r="1.4" fill="#8af2ff"/><circle cx="85" cy="113" r="1.4" fill="#8af2ff"/>
      </g>
      <g transform="rotate(17 100 132)">
        <rect x="96" y="51" width="52" height="76" rx="7.5" fill="#130f33" opacity="0.32" transform="translate(-1 3)"/>
        <rect x="96" y="50" width="52" height="76" rx="7.5" fill="url(#glRose${uid})" stroke="${INK}" stroke-width="1.25"/>
        <rect x="101" y="55" width="42" height="50" rx="4.5" fill="url(#glWinR${uid})" stroke="${INK}" stroke-width="0.85"/>
        <polygon points="122,67 134,89 110,89" fill="#ffd27d" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>
        <polygon points="122,73 128,85 116,85" fill="#fff4d6"/>
        <path d="M103 95 L137 57 L143 57 L109 103 Z" fill="#ffffff" opacity="0.16"/>
        <rect x="105" y="110" width="34" height="6" rx="3" fill="#5e0d2c" stroke="${INK}" stroke-width="0.65"/>
        <circle cx="115" cy="113" r="1.4" fill="#ffe0ea"/><circle cx="122" cy="113" r="1.4" fill="#ffe0ea"/><circle cx="129" cy="113" r="1.4" fill="#ffe0ea"/>
      </g>
      <g>
        <rect x="70" y="45" width="60" height="86" rx="8.5" fill="#130f33" opacity="0.38" transform="translate(0 3)"/>
        <rect x="70" y="43" width="60" height="86" rx="8.5" fill="url(#glGold${uid})" stroke="${INK}" stroke-width="1.35"/>
        <rect x="74" y="47" width="52" height="78" rx="6" fill="none" stroke="#fff8cc" stroke-width="0.8" opacity="0.85"/>
        <rect x="76.5" y="50" width="47" height="56" rx="5" fill="url(#glWinA${uid})" stroke="${INK}" stroke-width="0.95"/>
        <path d="M78 96 L112 51 L122 51 L86 105 Z" fill="#ffffff" opacity="0.13"/>
        <circle cx="100" cy="78" r="20" fill="none" stroke="#ffe47a" stroke-width="0.65" opacity="0.45" stroke-dasharray="2.5 2.5"/>
        <path d="M100 66 L104.2 73.8 L112 78 L104.2 82.2 L100 90 L95.8 82.2 L88 78 L95.8 73.8 Z" transform="rotate(45 100 78)" fill="#68f0ff" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/>
        <path d="M100 60.5 L105.6 72.4 L117.5 78 L105.6 83.6 L100 95.5 L94.4 83.6 L82.5 78 L94.4 72.4 Z" fill="#fff6bf" stroke="${INK}" stroke-width="0.85" stroke-linejoin="round"/>
        <circle cx="100" cy="78" r="3" fill="#ffffff"/>
        <rect x="80" y="111.5" width="40" height="8.5" rx="4.2" fill="#4f2900" stroke="${INK}" stroke-width="0.75"/>
        <path d="M90 112.8 L91.1 114.9 L93.2 115.6 L91.1 116.3 L90 118.4 L88.9 116.3 L86.8 115.6 L88.9 114.9 Z" fill="#ffe680"/>
        <path d="M100 112.8 L101.1 114.9 L103.2 115.6 L101.1 116.3 L100 118.4 L98.9 116.3 L96.8 115.6 L98.9 114.9 Z" fill="#ffe680"/>
        <path d="M110 112.8 L111.1 114.9 L113.2 115.6 L111.1 116.3 L110 118.4 L108.9 116.3 L106.8 115.6 L108.9 114.9 Z" fill="#ffe680"/>
      </g>
    </g>`;
  const re = /<!-- Leque triunfal[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}
