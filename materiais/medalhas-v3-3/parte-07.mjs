// Medalhas V3.3 do professor, parte 7 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';

export function v37FitaNova(texto, rar, isPlaca = false, fontSize = 16.5) {
  const id = proximo();
  const pal = {
    br: {
      t0: '#3c1808', t1: '#9c4b20', t2: '#e89c61', t3: '#5c250c',
      trim: '#fae0c2', stroke: '#3b1908',
      b0: '#fae0c2', b1: '#d58b4e', b2: '#9a5020', b3: '#5a290c',
      txt: '#fff8ea', txtStroke: 'stroke="#2c1205" stroke-width="2.6" paint-order="stroke"'
    },
    p: {
      t0: '#1f2d4f', t1: '#3f578c', t2: '#89a5db', t3: '#293a63',
      trim: '#e6efff', stroke: '#1f2e52',
      b0: '#ffffff', b1: '#dce6fa', b2: '#96a6cb', b3: '#4e5e85',
      txt: '#18274a', txtStroke: ''
    },
    o: {
      t0: '#4a120a', t1: '#9c2618', t2: '#e35d3b', t3: '#6b180e',
      trim: '#ffe680', stroke: '#421600',
      b0: '#fff8cc', b1: '#ffe066', b2: '#d89200', b3: '#7c4600',
      txt: '#422200', txtStroke: ''
    },
    l: {
      t0: '#210c4a', t1: '#5b28b8', t2: '#a674ff', t3: '#2d1261',
      tSub0: '#0b354d', tSub1: '#187d99', tSub2: '#68f0ff',
      trim: '#ffe47a', trim2: '#8af2ff', stroke: '#1f174d',
      b0: '#fff6bf', b1: '#f5c233', b2: '#c97d06', b3: '#6e3b00',
      txt: '#1f133b', txtStroke: ''
    },
    c: {
      t0: '#190a3b', t1: '#5422ad', t2: '#c480ff', t3: '#182359',
      tSub0: '#0b3b5e', tSub1: '#2394c4', tSub2: '#a6f7ff',
      trim: '#a6f7ff', trim2: '#ffe47a', stroke: '#1a1345',
      b0: '#ffffff', b1: '#d8f5ff', b2: '#9e96ff', b3: '#4c46a3',
      txt: '#17104a', txtStroke: ''
    }
  }[rar];

  const defs = `
    <linearGradient id="ftTL${id}" x1="0" y1="0" x2="0.45" y2="1">
      <stop offset="0" stop-color="${pal.t0}"/><stop offset="0.32" stop-color="${pal.t1}"/>
      <stop offset="0.58" stop-color="${pal.t2}"/><stop offset="1" stop-color="${pal.t3}"/>
    </linearGradient>
    <linearGradient id="ftTR${id}" x1="1" y1="0" x2="0.55" y2="1">
      <stop offset="0" stop-color="${pal.t0}"/><stop offset="0.32" stop-color="${pal.t1}"/>
      <stop offset="0.58" stop-color="${pal.t2}"/><stop offset="1" stop-color="${pal.t3}"/>
    </linearGradient>
    <linearGradient id="ftBn${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal.b0}"/><stop offset="0.38" stop-color="${pal.b1}"/>
      <stop offset="0.78" stop-color="${pal.b2}"/><stop offset="1" stop-color="${pal.b3}"/>
    </linearGradient>
    ${(rar === 'l' || rar === 'c') ? `
    <linearGradient id="ftSub${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal.tSub0}"/><stop offset="0.55" stop-color="${pal.tSub1}"/><stop offset="1" stop-color="${pal.tSub2}"/>
    </linearGradient>` : ''}`;

  let tails = '';
  if (rar === 'br') {
    tails = `
      <g>
        <path d="M56 154 C44 168 35 180 29 192 L46 184 L58 194 C65 182 72 169 78 154 Z" fill="#2c1205" opacity="0.24" transform="translate(1.5 2)"/>
        <path d="M144 154 C156 168 165 180 171 192 L154 184 L142 194 C135 182 128 169 122 154 Z" fill="#2c1205" opacity="0.24" transform="translate(-1.5 2)"/>
        <path d="M56 154 C44 168 35 180 29 192 L46 184 L58 194 C65 182 72 169 78 154 Z" fill="url(#ftTL${id})" stroke="${pal.stroke}" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M56 154 L47 170 L70 170 L78 154 Z" fill="#2c1205" opacity="0.30"/>
        <path d="M59 156 C48 168 40 179 35 188" fill="none" stroke="${pal.trim}" stroke-width="1.0" opacity="0.92" stroke-linecap="round"/>
        <path d="M74 156 C67 169 61 179 57 189" fill="none" stroke="#f0b684" stroke-width="0.72" opacity="0.78" stroke-linecap="round"/>
        <path d="M144 154 C156 168 165 180 171 192 L154 184 L142 194 C135 182 128 169 122 154 Z" fill="url(#ftTR${id})" stroke="${pal.stroke}" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M144 154 L153 170 L130 170 L122 154 Z" fill="#2c1205" opacity="0.30"/>
        <path d="M141 156 C152 168 160 179 165 188" fill="none" stroke="${pal.trim}" stroke-width="1.0" opacity="0.92" stroke-linecap="round"/>
        <path d="M126 156 C133 169 139 179 143 189" fill="none" stroke="#f0b684" stroke-width="0.72" opacity="0.78" stroke-linecap="round"/>
        <path d="M47 151 L57 158 L54 170 L44 162 Z" fill="#5a260c" stroke="${pal.stroke}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M153 151 L143 158 L146 170 L156 162 Z" fill="#5a260c" stroke="${pal.stroke}" stroke-width="0.95" stroke-linejoin="round"/>
      </g>`;
  } else if (rar === 'p') {
    tails = `
      <g>
        <path d="M56 154 C44 168 35 180 28 193 L45 184 L57 195 C64 182 72 170 78 154 Z" fill="url(#ftTL${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M56 154 L47 170 L70 170 L78 154 Z" fill="#000" opacity="0.24"/>
        <path d="M59 156 C48 168 40 179 34 189 M74 156 C67 169 61 180 56 190" fill="none" stroke="${pal.trim}" stroke-width="0.85" opacity="0.88" stroke-linecap="round"/>
        <path d="M144 154 C156 168 165 180 172 193 L155 184 L143 195 C136 182 128 170 122 154 Z" fill="url(#ftTR${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M144 154 L153 170 L130 170 L122 154 Z" fill="#000" opacity="0.24"/>
        <path d="M141 156 C152 168 160 179 166 189 M126 156 C133 169 139 180 144 190" fill="none" stroke="${pal.trim}" stroke-width="0.85" opacity="0.88" stroke-linecap="round"/>
      </g>`;
  } else if (rar === 'o') {
    tails = `
      <g>
        <path d="M54 152 C40 168 30 183 22 199 L42 188 L55 202 C64 186 73 171 79 152 Z" fill="url(#ftTL${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M54 152 L44 170 L69 170 L79 152 Z" fill="#000" opacity="0.26"/>
        <path d="M57 155 C44 169 35 182 28 194 M74 155 C67 170 60 182 54 196" fill="none" stroke="${pal.trim}" stroke-width="1.05" opacity="0.92" stroke-linecap="round"/>
        <path d="M146 152 C160 168 170 183 178 199 L158 188 L145 202 C136 186 127 171 121 152 Z" fill="url(#ftTR${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M146 152 L156 170 L131 170 L121 152 Z" fill="#000" opacity="0.26"/>
        <path d="M143 155 C156 169 165 182 172 194 M126 155 C133 170 140 182 146 196" fill="none" stroke="${pal.trim}" stroke-width="1.05" opacity="0.92" stroke-linecap="round"/>
        <path d="M46 150 L58 158 L54 171 L43 163 Z" fill="#7c4600" stroke="${pal.stroke}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M154 150 L142 158 L146 171 L157 163 Z" fill="#7c4600" stroke="${pal.stroke}" stroke-width="1.0" stroke-linejoin="round"/>
      </g>`;
  } else {
    const isC = rar === 'c';
    const swayCls = isC ? 'fita-sway-c' : 'fita-sway';
    const estrelasCauda = isC ? `
      <circle cx="38" cy="184" r="1.4" fill="#ffffff" opacity="0.9"/>
      <circle cx="46" cy="176" r="1.0" fill="#a6f7ff" opacity="0.85"/>
      <circle cx="162" cy="184" r="1.4" fill="#ffffff" opacity="0.9"/>
      <circle cx="154" cy="176" r="1.0" fill="#a6f7ff" opacity="0.85"/>` : '';
    tails = `
      <g class="${swayCls}">
        <path d="M62 156 C52 174 46 189 44 205 L56 196 L67 206 C72 190 78 175 84 158 Z" fill="url(#ftSub${id})" stroke="${pal.stroke}" stroke-width="1.15" stroke-linejoin="round" opacity="0.94"/>
        <path d="M138 156 C148 174 154 189 156 205 L144 196 L133 206 C128 190 122 175 116 158 Z" fill="url(#ftSub${id})" stroke="${pal.stroke}" stroke-width="1.15" stroke-linejoin="round" opacity="0.94"/>
        <path d="M52 150 C36 168 24 184 14 204 L36 193 L49 208 C59 190 70 172 78 152 Z" fill="url(#ftTL${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M52 150 L40 172 L67 172 L78 152 Z" fill="#000" opacity="0.28"/>
        <path d="M55 153 C41 169 30 184 21 199 M73 153 C64 170 56 185 49 202" fill="none" stroke="${pal.trim}" stroke-width="1.1" opacity="0.92" stroke-linecap="round"/>
        <path d="M58 156 C45 171 36 184 28 197" fill="none" stroke="${pal.trim2}" stroke-width="0.7" opacity="0.78" stroke-linecap="round"/>
        <path d="M148 150 C164 168 176 184 186 204 L164 193 L151 208 C141 190 130 172 122 152 Z" fill="url(#ftTR${id})" stroke="${pal.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M148 150 L160 172 L133 172 L122 152 Z" fill="#000" opacity="0.28"/>
        <path d="M145 153 C159 169 170 184 179 199 M127 153 C136 170 144 185 151 202" fill="none" stroke="${pal.trim}" stroke-width="1.1" opacity="0.92" stroke-linecap="round"/>
        <path d="M142 156 C155 171 164 184 172 197" fill="none" stroke="${pal.trim2}" stroke-width="0.7" opacity="0.78" stroke-linecap="round"/>
        ${estrelasCauda}
        <path d="M44 149 L58 158 L54 173 L41 164 Z" fill="${isC ? '#382a7a' : '#521599'}" stroke="${pal.stroke}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M156 149 L142 158 L146 173 L159 164 Z" fill="${isC ? '#382a7a' : '#521599'}" stroke="${pal.stroke}" stroke-width="1.05" stroke-linejoin="round"/>
      </g>`;
  }

  const bW = isPlaca ? [70, 130, 66, 134] : [50, 150, 46, 154];
  const banner = `<g>
    <path d="M${bW[0]} 147 Q100 157 ${bW[1]} 147 L${bW[3]} 173 Q100 184 ${bW[2]} 173 Z"
          fill="url(#ftBn${id})" stroke="${pal.stroke}" stroke-width="1.45" stroke-linejoin="round"/>
    <path d="M${bW[0]+5} 151 Q100 160 ${bW[1]-5} 151" fill="none" stroke="${rar === 'c' ? '#a6f7ff' : '#fff8d6'}" stroke-width="1.05" stroke-linecap="round" opacity="0.88"/>
    <path d="M${bW[2]+5} 170 Q100 179.5 ${bW[3]-5} 170" fill="none" stroke="${pal.stroke}" stroke-width="0.7" stroke-linecap="round" opacity="0.45"/>
    ${(rar === 'p' || rar === 'o' || rar === 'l' || rar === 'c') ? `
      <circle cx="${bW[0]+4}" cy="161" r="1.7" fill="#fff8e0" stroke="${pal.stroke}" stroke-width="0.6"/>
      <circle cx="${bW[1]-4}" cy="161" r="1.7" fill="#fff8e0" stroke="${pal.stroke}" stroke-width="0.6"/>` : ''}
    <text x="100" y="168.8" text-anchor="middle" font-family="${isPlaca ? 'Georgia, serif' : 'Fredoka, Nunito, sans-serif'}" font-size="${isPlaca ? '12.5' : (fontSize * 0.94).toFixed(1)}" font-weight="700" letter-spacing="${isPlaca ? '1.4' : '0.6'}" fill="${pal.txt}" ${pal.txtStroke}>${texto}</text>
  </g>`;

  let fecho = '';
  if (rar === 'l') {
    fecho = `<g transform="translate(100 183)">
      <polygon points="0,-6.5 6.5,0 0,6.5 -6.5,0" fill="#68f0ff" stroke="#1f174d" stroke-width="1.05" stroke-linejoin="round"/>
      <polygon points="0,-3.2 3.2,0 0,3.2 -3.2,0" fill="#e9fdff"/>
    </g>`;
  } else if (rar === 'c') {
    fecho = `<g transform="translate(100 184)">
      <path d="M0 -8.5 L2.1 -2.1 L8.5 0 L2.1 2.1 L0 8.5 L-2.1 2.1 L-8.5 0 L-2.1 -2.1 Z" fill="#e9fdff" stroke="#1a1345" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M0 -4.8 L1.3 -1.3 L4.8 0 L1.3 1.3 L0 4.8 L-1.3 1.3 L-4.8 0 L-1.3 -1.3 Z" transform="rotate(45)" fill="#ffe47a" stroke="#1a1345" stroke-width="0.65"/>
      <circle cx="0" cy="0" r="1.6" fill="#ffffff"/>
    </g>`;
  }

  return { defs, group: `<g class="v37-fita">${tails}${banner}${fecho}</g>` };
}

export function v37AplicarFita(svg, rar) {
  const re = /<g>\s*(?:<path d="M52 152[\s\S]*?|<path d="M72 158[\s\S]*?)<\/g>/;
  const m = svg.match(re);
  if (!m) return svg;
  const isPlaca = m[0].includes('M72 158');
  const txtM = m[0].match(/<text[^>]*>([^<]+)<\/text>/);
  const texto = txtM ? txtM[1] : '';
  const fsM = m[0].match(/font-size="([0-9.]+)"/);
  const fs = isPlaca ? 12.5 : (fsM ? parseFloat(fsM[1]) / 0.94 : 16.5);
  const nova = v37FitaNova(texto, rar, isPlaca, fs);
  let novo = svg.replace('</defs>', nova.defs + '</defs>');
  novo = novo.replace(/<g transform="translate\(100 186\)">\s*<polygon points="0,-7\.5[\s\S]*?<\/g>/, '');
  novo = novo.replace(re, () => nova.group);
  if (rar === 'br') novo = novo.replace(/viewBox="[^"]*"/, 'viewBox="0 0 200 206"');
  if (rar === 'o') novo = novo.replace(/viewBox="[^"]*"/, 'viewBox="0 0 200 212"');
  if (rar === 'l') novo = novo.replace(/viewBox="[^"]*"/, 'viewBox="-16 -28 232 248"');
  if (rar === 'c') novo = novo.replace(/viewBox="[^"]*"/, 'viewBox="-38 -48 276 286"');
  return novo;
}

export function v38FogueiraDefs(id) {
  return `
    <linearGradient id="fgLogA${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c97a3e"/>
      <stop offset="0.32" stop-color="#964b21"/>
      <stop offset="0.78" stop-color="#5e2a10"/>
      <stop offset="1" stop-color="#3b1908"/>
    </linearGradient>
    <linearGradient id="fgLogB${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b56a34"/>
      <stop offset="0.38" stop-color="#7c3b18"/>
      <stop offset="0.82" stop-color="#4d210c"/>
      <stop offset="1" stop-color="#2e1306"/>
    </linearGradient>
    <radialGradient id="fgCut${id}" cx="0.4" cy="0.38" r="0.65">
      <stop offset="0" stop-color="#f2c48d"/>
      <stop offset="0.55" stop-color="#c9884a"/>
      <stop offset="1" stop-color="#7d431e"/>
    </radialGradient>
    <radialGradient id="fgGlow${id}" cx="0.5" cy="0.58" r="0.52">
      <stop offset="0" stop-color="#ffd966" stop-opacity="0.50"/>
      <stop offset="0.45" stop-color="#ff7a24" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#ff4d1a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fgFlOut${id}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#c7280e"/>
      <stop offset="0.52" stop-color="#f05a1a"/>
      <stop offset="1" stop-color="#ff9933"/>
    </linearGradient>
    <linearGradient id="fgFlMid${id}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#f06414"/>
      <stop offset="0.48" stop-color="#ffa928"/>
      <stop offset="1" stop-color="#ffe066"/>
    </linearGradient>
    <linearGradient id="fgFlCore${id}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#ffd94d"/>
      <stop offset="0.55" stop-color="#fff4b8"/>
      <stop offset="1" stop-color="#ffffff"/>
    </linearGradient>
    <radialGradient id="fgEmber${id}" cx="0.5" cy="0.5" r="0.55">
      <stop offset="0" stop-color="#fff099"/>
      <stop offset="0.45" stop-color="#ff7722"/>
      <stop offset="1" stop-color="#7a1b0a"/>
    </radialGradient>
    <radialGradient id="fgStone${id}" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#a69589"/>
      <stop offset="0.58" stop-color="#6e5d53"/>
      <stop offset="1" stop-color="#3f332d"/>
    </radialGradient>`;
}
