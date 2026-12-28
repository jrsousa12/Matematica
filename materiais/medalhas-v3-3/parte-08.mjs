// Medalhas V3.3 do professor, parte 8 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { v38FogueiraDefs } from './parte-07.mjs';

export function v38Fogueira(is7) {
  const id = proximo();
  const INK = '#3b1908';
  if (!is7) {
    return {
      defs: v38FogueiraDefs(id),
      body: `<g class="v38-fogueira">
        <ellipse cx="100" cy="116" rx="41" ry="35" fill="url(#fgGlow${id})" opacity="0.88"/>
        <ellipse cx="100" cy="134" rx="28" ry="7" fill="#47160b" stroke="${INK}" stroke-width="1.05"/>
        <ellipse cx="100" cy="133.5" rx="20" ry="4.4" fill="url(#fgEmber${id})"/>
        <g>
          <path d="M62 125 C60 125 59 128 60 132 C62 136 65 137 67 136 L136 122 C138 121 139 118 138 114 C136 110 133 109 131 110 Z"
                fill="url(#fgLogB${id})" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M72 126 Q100 120 127 115" fill="none" stroke="#d98c4e" stroke-width="0.75" opacity="0.48" stroke-linecap="round"/>
          <ellipse cx="134.5" cy="116" rx="3.7" ry="6.6" transform="rotate(-11 134.5 116)" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.0"/>
          <ellipse cx="134.5" cy="116" rx="1.6" ry="3.0" transform="rotate(-11 134.5 116)" fill="none" stroke="#85451d" stroke-width="0.6"/>
        </g>
        <g>
          <path d="M67 111 C64 110 61 113 60 117 C59 121 61 124 64 125 L133 138 C136 139 139 136 140 132 C141 128 139 125 136 124 Z"
                fill="url(#fgLogA${id})" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M74 116 Q100 121 126 126" fill="none" stroke="#f0b075" stroke-width="0.8" opacity="0.58" stroke-linecap="round"/>
          <ellipse cx="63.5" cy="118" rx="4.0" ry="7.0" transform="rotate(11 63.5 118)" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.0"/>
          <ellipse cx="63.5" cy="118" rx="1.7" ry="3.2" transform="rotate(11 63.5 118)" fill="none" stroke="#85451d" stroke-width="0.6"/>
        </g>
        <g transform="translate(100 106) scale(0.80)">
          <path d="M0 -59 C8 -43 19 -36 22 -18 C25 -25 29 -29 31 -34 C38 -18 39 4 29 20 C22 31 11 36 0 36 C-15 36 -28 28 -33 14 C-38 2 -36 -15 -27 -27 C-25 -20 -22 -15 -19 -13 C-21 -30 -13 -45 0 -59 Z"
                fill="url(#fgFlOut${id})" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
          <path d="M-2 -50 C-9 -39 -15 -29 -15 -15 C-12 -24 -7 -35 -2 -50 Z" fill="#ffd9a6" opacity="0.36"/>
          <path d="M1 -42 C7 -28 19 -20 22 0 C24 16 14 30 0 30 C-14 30 -23 17 -22 2 C-21 -9 -16 -17 -12 -24 C-10 -16 -7 -11 -4 -9 C-5 -21 -4 -31 1 -42 Z"
                fill="url(#fgFlMid${id})" stroke="#8c260d" stroke-width="0.8" stroke-linejoin="round"/>
          <path d="M0 -22 C5 -10 13 -3 13 10 C13 20 8 27 0 27 C-8 27 -13 20 -13 10 C-13 -2 -6 -10 0 -22 Z"
                fill="url(#fgFlCore${id})"/>
        </g>
        <path d="M70 84 Q68.5 79 70 76 Q71.5 79 70 84 Z" fill="#ffe066" stroke="${INK}" stroke-width="0.7"/>
        <path d="M131 78 Q129.5 73 131 70 Q132.5 73 131 78 Z" fill="#ffad42" stroke="${INK}" stroke-width="0.7"/>
      </g>`
    };
  }
  return {
    defs: v38FogueiraDefs(id),
    body: `<g class="v38-fogueira">
      <path d="M98 46 C91 38 94 29 101 25 C107 22 109 16 105 12" fill="none" stroke="#fff3e0" stroke-width="2.8" opacity="0.18" stroke-linecap="round"/>
      <path d="M107 50 C114 43 113 34 107 30" fill="none" stroke="#fff3e0" stroke-width="1.9" opacity="0.14" stroke-linecap="round"/>
      <ellipse cx="100" cy="106" rx="56" ry="49" fill="url(#fgGlow${id})"/>
      <ellipse cx="100" cy="133" rx="38" ry="9.2" fill="#47160b" stroke="${INK}" stroke-width="1.15"/>
      <ellipse cx="100" cy="132" rx="30" ry="6.2" fill="url(#fgEmber${id})"/>
      <!-- 3ª tora cilíndrica de reforço (mesmo estilo, veios e cortes com anéis) -->
      <g>
        <path d="M62 134 C59 134 57 137 57 140 C57 143 59 146 62 146 L138 146 C141 146 143 143 143 140 C143 137 141 134 138 134 Z"
              fill="url(#fgLogA${id})" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M70 137.4 Q100 135.8 130 137.4" fill="none" stroke="#f0b075" stroke-width="0.82" opacity="0.58" stroke-linecap="round"/>
        <path d="M74 142.8 Q100 144 126 142.8" fill="none" stroke="#421c08" stroke-width="0.72" opacity="0.55" stroke-linecap="round"/>
        <ellipse cx="62" cy="140" rx="3.7" ry="6.0" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.05"/>
        <ellipse cx="62" cy="140" rx="1.6" ry="2.8" fill="none" stroke="#85451d" stroke-width="0.62"/>
        <ellipse cx="138" cy="140" rx="3.7" ry="6.0" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.05"/>
        <ellipse cx="138" cy="140" rx="1.6" ry="2.8" fill="none" stroke="#85451d" stroke-width="0.62"/>
      </g>
      <!-- Tora traseira esquerda->direita -->
      <g>
        <path d="M54 123 C51 124 50 128 52 132 C54 137 58 138 61 137 L144 119 C146 118 148 114 146 109 C144 104 140 103 137 104 Z"
              fill="url(#fgLogB${id})" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M67 124 Q100 117 134 109" fill="none" stroke="#d98c4e" stroke-width="0.82" opacity="0.54" stroke-linecap="round"/>
        <path d="M75 131 Q105 125 129 119" fill="none" stroke="#3b1908" stroke-width="0.7" opacity="0.55" stroke-linecap="round"/>
        <ellipse cx="142" cy="111.5" rx="4.4" ry="7.8" transform="rotate(-11 142 111.5)" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.05"/>
        <ellipse cx="142" cy="111.5" rx="2.0" ry="3.7" transform="rotate(-11 142 111.5)" fill="none" stroke="#85451d" stroke-width="0.65"/>
      </g>
      <!-- Tora frontal esquerda->direita -->
      <g>
        <path d="M60 106 C57 105 53 108 52 113 C51 118 53 122 56 123 L140 139 C143 140 147 137 148 132 C149 127 147 123 144 122 Z"
              fill="url(#fgLogA${id})" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M68 111 Q100 118 133 125" fill="none" stroke="#f0b075" stroke-width="0.88" opacity="0.64" stroke-linecap="round"/>
        <path d="M74 122 Q103 128 126 133" fill="none" stroke="#421c08" stroke-width="0.72" opacity="0.55" stroke-linecap="round"/>
        <ellipse cx="56" cy="114.5" rx="4.6" ry="8.2" transform="rotate(11 56 114.5)" fill="url(#fgCut${id})" stroke="${INK}" stroke-width="1.05"/>
        <ellipse cx="56" cy="114.5" rx="2.1" ry="3.9" transform="rotate(11 56 114.5)" fill="none" stroke="#85451d" stroke-width="0.65"/>
      </g>
      <ellipse cx="53" cy="139" rx="6.6" ry="3.8" fill="url(#fgStone${id})" stroke="${INK}" stroke-width="1.0"/>
      <ellipse cx="147" cy="139" rx="6.6" ry="3.8" fill="url(#fgStone${id})" stroke="${INK}" stroke-width="1.0"/>
      <circle cx="88" cy="139.2" r="1.7" fill="#ffe47a"/>
      <circle cx="101" cy="139.8" r="2.0" fill="#fff4b8"/>
      <circle cx="114" cy="138.8" r="1.6" fill="#ff9e42"/>
      <g transform="translate(100 95) scale(1.04)">
        <path d="M0 -63 C7 -46 21 -39 24 -20 C28 -28 33 -32 37 -39 C45 -21 46 4 33 22 C24 34 12 38 0 38 C-17 38 -31 30 -38 15 C-44 2 -41 -17 -32 -31 C-29 -22 -25 -17 -21 -14 C-24 -34 -14 -49 0 -63 Z"
              fill="url(#fgFlOut${id})" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M-2 -55 C-11 -42 -18 -31 -18 -16 C-14 -26 -8 -38 -2 -55 Z" fill="#ffd9a6" opacity="0.40"/>
        <path d="M1 -46 C8 -30 22 -22 25 0 C27 17 16 33 0 33 C-16 33 -27 18 -25 2 C-24 -10 -18 -19 -13 -27 C-11 -17 -8 -12 -5 -10 C-6 -23 -4 -34 1 -46 Z"
              fill="url(#fgFlMid${id})" stroke="#8c260d" stroke-width="0.68" stroke-linejoin="round"/>
        <path d="M0 -26 C6 -12 14 -3 15 12 C15 23 9 30 0 30 C-9 30 -15 23 -15 12 C-14 -2 -7 -12 0 -26 Z"
              fill="url(#fgFlCore${id})"/>
      </g>
      <path d="M60 72 Q58 66 60 62 Q62 66 60 72 Z" fill="#ffe066" stroke="${INK}" stroke-width="0.72"/>
      <path d="M140 66 Q138 60 140 56 Q142 60 140 66 Z" fill="#ffad42" stroke="${INK}" stroke-width="0.72"/>
      <path d="M130 46 Q128.5 42 130 39 Q131.5 42 130 46 Z" fill="#fff4b8" stroke="${INK}" stroke-width="0.62"/>
      <circle cx="70" cy="51" r="2.0" fill="#ffd23f" stroke="${INK}" stroke-width="0.6"/>
    </g>`
  };
}

export function v38AplicarFogueira(svg, id) {
  if (id !== 'streak_3' && id !== 'streak_7') return svg;
  const nova = v38Fogueira(id === 'streak_7');
  const re = /<g stroke="#[0-9a-f]{6}" stroke-width="[0-9.]+" stroke-linejoin="round">\s*<path d="M58 [\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', nova.defs + '</defs>').replace(re, () => nova.body);
}

export function v38AplicarAlvo(svg, id) {
  if (id !== 'pratica_perfeita') return svg;
  const uid = proximo();
  const INK = '#1f2e52';
  const defs = `
    <linearGradient id="tgRim${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.38" stop-color="#dce6fa"/>
      <stop offset="0.72" stop-color="#8b9dc4"/>
      <stop offset="1" stop-color="#3c4d75"/>
    </linearGradient>
    <radialGradient id="tgIvory${uid}" cx="0.38" cy="0.32" r="0.72">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.65" stop-color="#f2efe9"/>
      <stop offset="1" stop-color="#c9c2b8"/>
    </radialGradient>
    <radialGradient id="tgRed${uid}" cx="0.36" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#ff786e"/>
      <stop offset="0.5" stop-color="#e03a3e"/>
      <stop offset="1" stop-color="#8f1822"/>
    </radialGradient>
    <radialGradient id="tgBull${uid}" cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#fff4b8"/>
      <stop offset="0.45" stop-color="#f5c233"/>
      <stop offset="1" stop-color="#9e5e00"/>
    </radialGradient>
    <radialGradient id="tgNavy${uid}" cx="0.38" cy="0.32" r="0.72">
      <stop offset="0" stop-color="#5d7cb8"/>
      <stop offset="0.6" stop-color="#2f477d"/>
      <stop offset="1" stop-color="#19284a"/>
    </radialGradient>
    <linearGradient id="tgGold${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff8cc"/>
      <stop offset="0.42" stop-color="#ffd24d"/>
      <stop offset="0.82" stop-color="#c97d06"/>
      <stop offset="1" stop-color="#6e3b00"/>
    </linearGradient>
    <linearGradient id="tgFeatherW${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.55" stop-color="#e3ecfc"/>
      <stop offset="1" stop-color="#92a5cc"/>
    </linearGradient>`;
  const body = `<g class="v38-alvo">
      <ellipse cx="97" cy="100" rx="50" ry="50" fill="#13203d" opacity="0.25"/>
      <circle cx="96" cy="96" r="49" fill="url(#tgRim${uid})" stroke="${INK}" stroke-width="1.35"/>
      <circle cx="96" cy="96" r="43.5" fill="none" stroke="#5b6d96" stroke-width="0.7" opacity="0.65"/>
      <circle cx="96" cy="50.5" r="1.9" fill="#fffdf5" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="96" cy="141.5" r="1.9" fill="#fffdf5" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="50.5" cy="96" r="1.9" fill="#fffdf5" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="141.5" cy="96" r="1.9" fill="#fffdf5" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="96" cy="96" r="41" fill="url(#tgNavy${uid})" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="96" cy="96" r="30.5" fill="url(#tgIvory${uid})" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="96" cy="96" r="20" fill="url(#tgRed${uid})" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="96" cy="96" r="10.5" fill="url(#tgBull${uid})" stroke="${INK}" stroke-width="0.85"/>
      <path d="M96 58 V72 M96 120 V134 M58 96 H72 M120 96 H134" stroke="#ffffff" stroke-width="0.75" opacity="0.45" stroke-linecap="round"/>
      <path d="M98 98 L139 68" stroke="#0d1733" stroke-width="4.4" opacity="0.28" stroke-linecap="round"/>
      <path d="M96 87 L98.2 93.8 L105 96 L98.2 98.2 L96 105 L93.8 98.2 L87 96 L93.8 93.8 Z" fill="#fff8d6" opacity="0.85"/>
      <g transform="translate(96 96) rotate(-45)">
        <rect x="2" y="-2.1" width="60" height="4.2" rx="2.1" fill="url(#tgGold${uid})" stroke="${INK}" stroke-width="0.95"/>
        <line x1="6" y1="-0.7" x2="58" y2="-0.7" stroke="#fffef0" stroke-width="0.8" opacity="0.85"/>
        <path d="M43 -2.1 L50 -12.2 L67 -11.5 L59 -2.1 Z" fill="url(#tgGold${uid})" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M48 -5.4 L60 -5.4 M51 -8.8 L62 -8.8" fill="none" stroke="#fffef0" stroke-width="0.65" opacity="0.8"/>
        <path d="M43 2.1 L50 12.2 L67 11.5 L59 2.1 Z" fill="url(#tgFeatherW${uid})" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M48 5.4 L60 5.4 M51 8.8 L62 8.8" fill="none" stroke="#6c7ea6" stroke-width="0.65" opacity="0.72"/>
        <circle cx="62" cy="0" r="2.2" fill="#e9fdff" stroke="${INK}" stroke-width="0.65"/>
      </g>
    </g>`;
  const re = /<!-- Alvo 3D[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarBussola(svg, id) {
  if (id !== 'explorador') return svg;
  const uid = proximo();
  const INK = '#3b1908';
  const ticks = [...Array(24)].map((_, k) => {
    const a = (k * 360 / 24 - 90) * Math.PI / 180;
    const isMaj = k % 6 === 0;
    if (isMaj) return ''; // deixa livre para N, S, L, O
    return `<line x1="${(100 + 35.2 * Math.cos(a)).toFixed(1)}" y1="${(94 + 35.2 * Math.sin(a)).toFixed(1)}" x2="${(100 + 38.2 * Math.cos(a)).toFixed(1)}" y2="${(94 + 38.2 * Math.sin(a)).toFixed(1)}" stroke="#5e3819" stroke-width="0.7" opacity="0.62" stroke-linecap="round"/>`;
  }).join('');
  const roseMaj = [0, 90, 180, 270].map(rot => `
    <g transform="rotate(${rot})">
      <polygon points="0,-20 4.0,-4.0 0,0" fill="#a8642d" stroke="${INK}" stroke-width="0.58"/>
      <polygon points="0,-20 -4.0,-4.0 0,0" fill="#f5d5a6" stroke="${INK}" stroke-width="0.58"/>
    </g>`).join('');
  const roseMin = [45, 135, 225, 315].map(rot => `
    <g transform="rotate(${rot})">
      <polygon points="0,-14.5 3.2,-3.2 0,0" fill="#5e3819" stroke="${INK}" stroke-width="0.5"/>
      <polygon points="0,-14.5 -3.2,-3.2 0,0" fill="#d9b07e" stroke="${INK}" stroke-width="0.5"/>
    </g>`).join('');
  const defs = `
    <linearGradient id="bsBr${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fae0c2"/>
      <stop offset="0.34" stop-color="#d58b4e"/>
      <stop offset="0.72" stop-color="#964b21"/>
      <stop offset="1" stop-color="#4d210c"/>
    </linearGradient>
    <radialGradient id="bsParch${uid}" cx="0.38" cy="0.32" r="0.72">
      <stop offset="0" stop-color="#fffdf5"/>
      <stop offset="0.62" stop-color="#f2e2c4"/>
      <stop offset="1" stop-color="#c9ab7e"/>
    </radialGradient>
    <linearGradient id="bsRed${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff8a73"/>
      <stop offset="0.55" stop-color="#d4352c"/>
      <stop offset="1" stop-color="#7d1814"/>
    </linearGradient>
    <linearGradient id="bsSteel${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e3ecfc"/>
      <stop offset="0.55" stop-color="#7d91b8"/>
      <stop offset="1" stop-color="#3c4c70"/>
    </linearGradient>
    <radialGradient id="bsPin${uid}" cx="0.35" cy="0.3" r="0.7">
      <stop offset="0" stop-color="#fff8cc"/>
      <stop offset="0.5" stop-color="#e8b030"/>
      <stop offset="1" stop-color="#854b00"/>
    </radialGradient>`;
  const body = `<g class="v38-bussola">
      <circle cx="100" cy="43" r="7.5" fill="none" stroke="${INK}" stroke-width="4.2"/>
      <circle cx="100" cy="43" r="7.5" fill="none" stroke="url(#bsBr${uid})" stroke-width="2.1"/>
      <rect x="95" y="45" width="10" height="6" rx="2" fill="url(#bsBr${uid})" stroke="${INK}" stroke-width="1.0"/>
      <circle cx="101" cy="98" r="46.5" fill="#2c1205" opacity="0.25"/>
      <circle cx="100" cy="94" r="46.5" fill="url(#bsBr${uid})" stroke="${INK}" stroke-width="1.35"/>
      <circle cx="100" cy="50.5" r="1.9" fill="#fae0c2" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="100" cy="137.5" r="1.9" fill="#fae0c2" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="56.5" cy="94" r="1.9" fill="#fae0c2" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="143.5" cy="94" r="1.9" fill="#fae0c2" stroke="${INK}" stroke-width="0.65"/>
      <circle cx="100" cy="94" r="39" fill="url(#bsParch${uid})" stroke="${INK}" stroke-width="1.0"/>
      <circle cx="100" cy="94" r="24" fill="none" stroke="#85572d" stroke-width="0.65" opacity="0.45"/>
      <g>${ticks}</g>
      <text x="100" y="67.5" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="700" fill="#8f1814">N</text>
      <text x="100" y="126.5" text-anchor="middle" font-family="Georgia, serif" font-size="8.6" font-weight="700" fill="#4f2d14">S</text>
      <text x="130" y="97.0" text-anchor="middle" font-family="Georgia, serif" font-size="8.6" font-weight="700" fill="#4f2d14">L</text>
      <text x="70" y="97.0" text-anchor="middle" font-family="Georgia, serif" font-size="8.6" font-weight="700" fill="#4f2d14">O</text>
      <g transform="translate(100 94)">${roseMin}${roseMaj}</g>
      <g transform="translate(100 94) rotate(40)">
        <polygon points="0,-21.5 5.2,0 -5.2,0" fill="url(#bsRed${uid})" stroke="${INK}" stroke-width="0.88" stroke-linejoin="round"/>
        <polygon points="0,21.5 5.2,0 -5.2,0" fill="url(#bsSteel${uid})" stroke="${INK}" stroke-width="0.88" stroke-linejoin="round"/>
      </g>
      <circle cx="100" cy="94" r="5.4" fill="url(#bsBr${uid})" stroke="${INK}" stroke-width="0.88"/>
      <circle cx="100" cy="94" r="2.8" fill="url(#bsPin${uid})" stroke="${INK}" stroke-width="0.58"/>
      <path d="M68 82 A34 34 0 0 1 114 64" fill="none" stroke="#ffffff" stroke-width="1.9" opacity="0.30" stroke-linecap="round"/>
    </g>`;
  const re = /<!-- Bússola náutica[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}
