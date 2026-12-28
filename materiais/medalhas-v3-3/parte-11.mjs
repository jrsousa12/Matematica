// Medalhas V3.3 do professor, parte 11 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { v38Star8 } from './parte-10.mjs';

export function v38AplicarDominadas(svg, id) {
  if (id !== 'dominadas_3' && id !== 'dominadas_10' && id !== 'dominadas_25' && id !== 'dominadas_40') return svg;
  const uid = proximo();
  const defs = `
    <radialGradient id="dmGlow${uid}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff8d6" stop-opacity="0.55"/><stop offset="0.55" stop-color="#68f0ff" stop-opacity="0.22"/><stop offset="1" stop-color="#68f0ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="dmGlobe${uid}" cx="0.35" cy="0.28" r="0.72">
      <stop offset="0" stop-color="#2889c4"/><stop offset="0.45" stop-color="#0d4a80"/><stop offset="1" stop-color="#061e3d"/>
    </radialGradient>
    <linearGradient id="dmGold${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff9d6"/><stop offset="0.42" stop-color="#f7c83b"/><stop offset="1" stop-color="#9e6200"/>
    </linearGradient>
    <linearGradient id="dmSil${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#d6e2fa"/><stop offset="1" stop-color="#5a6f9c"/>
    </linearGradient>
    <linearGradient id="dmCyan${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e3fcff"/><stop offset="0.5" stop-color="#4de3fa"/><stop offset="1" stop-color="#147a99"/>
    </linearGradient>`;

  let re, body;
  if (id === 'dominadas_3') {
    re = /<path d="M58 108 Q100 58 142 108"[\s\S]*?(?=<g class="v37-fita">)/;
    body = `<g class="v38-dom3">
      <circle cx="100" cy="76" r="34" fill="url(#dmGlow${uid})"/>
      <circle cx="60" cy="109" r="22" fill="url(#dmGlow${uid})" opacity="0.72"/>
      <circle cx="140" cy="109" r="22" fill="url(#dmGlow${uid})" opacity="0.72"/>
      <path d="M56 112 Q100 48 144 112" fill="none" stroke="#9ef2ff" stroke-width="2.2" opacity="0.28"/>
      <path d="M58 108 Q100 54 142 108" fill="none" stroke="#d4fbff" stroke-width="1.35" stroke-dasharray="4 4"/>
      <circle cx="77" cy="83" r="1.8" fill="#fffdf0" opacity="0.9"/>
      <circle cx="123" cy="83" r="1.8" fill="#fffdf0" opacity="0.9"/>
      ${v38Star8(60, 108, 22, 4.9, '#fff9d6', '#d89200', '#dce6fa', '#4de3fa', '#36466b', 0.9)}
      ${v38Star8(100, 74, 30, 6.6, '#ffffff', '#e8a214', '#e8f0ff', '#5ef0ff', '#36466b', 1.0)}
      ${v38Star8(140, 108, 22, 4.9, '#fff9d6', '#d89200', '#dce6fa', '#4de3fa', '#36466b', 0.9)}
    </g>`;
  } else if (id === 'dominadas_10') {
    re = /<g fill="none">[\s\S]*?(?=<g class="v37-fita">)/;
    body = `<g class="v38-dom10">
      <ellipse cx="100" cy="88" rx="47" ry="19" transform="rotate(-24 100 88)" fill="none" stroke="#36466b" stroke-width="3.6"/>
      <ellipse cx="100" cy="88" rx="47" ry="19" transform="rotate(-24 100 88)" fill="none" stroke="url(#dmSil${uid})" stroke-width="1.8"/>
      <ellipse cx="100" cy="88" rx="47" ry="19" transform="rotate(24 100 88)" fill="none" stroke="#36466b" stroke-width="3.4"/>
      <ellipse cx="100" cy="88" rx="47" ry="19" transform="rotate(24 100 88)" fill="none" stroke="url(#dmGold${uid})" stroke-width="1.65"/>
      <circle cx="100" cy="88" r="27" fill="none" stroke="url(#dmSil${uid})" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.8"/>
      <circle cx="57" cy="63" r="4.5" fill="url(#dmSil${uid})" stroke="#36466b" stroke-width="0.85"/>
      <circle cx="57" cy="63" r="2.2" fill="#4de3fa"/>
      <circle cx="143" cy="63" r="4.5" fill="url(#dmSil${uid})" stroke="#36466b" stroke-width="0.85"/>
      <circle cx="143" cy="63" r="2.2" fill="#ffd23f"/>
      <circle cx="100" cy="44" r="3.6" fill="url(#dmGold${uid})" stroke="#36466b" stroke-width="0.8"/>
      ${v38Star8(100, 88, 36.5, 8.0, '#fffdf2', '#d89200', '#dbe7ff', '#2874c7', '#36466b', 0.95)}
    </g>`;
  } else if (id === 'dominadas_25') {
    re = /<circle cx="100" cy="90" r="46"[\s\S]*?(?=<g clip-path="url\(#v3c)/;
    body = `<g class="v38-dom25">
      <circle cx="100" cy="90" r="46" fill="none" stroke="#573000" stroke-width="4.4"/>
      <circle cx="100" cy="90" r="46" fill="none" stroke="url(#dmGold${uid})" stroke-width="2.4"/>
      <circle cx="100" cy="90" r="41" fill="none" stroke="#fff5c2" stroke-width="0.75" opacity="0.7"/>
      <circle cx="100" cy="44" r="2.6" fill="#fff8d6" stroke="#573000" stroke-width="0.7"/>
      <circle cx="100" cy="136" r="2.6" fill="#fff8d6" stroke="#573000" stroke-width="0.7"/>
      <circle cx="54" cy="90" r="2.6" fill="#fff8d6" stroke="#573000" stroke-width="0.7"/>
      <circle cx="146" cy="90" r="2.6" fill="#fff8d6" stroke="#573000" stroke-width="0.7"/>
      <ellipse cx="100" cy="90" rx="49" ry="17" transform="rotate(-22 100 90)" fill="none" stroke="#573000" stroke-width="2.8"/>
      <ellipse cx="100" cy="90" rx="49" ry="17" transform="rotate(-22 100 90)" fill="none" stroke="url(#dmSil${uid})" stroke-width="1.35"/>
      ${v38Star8(100, 90, 36, 8.0, '#fff9d6', '#d88c00', '#ffe26a', '#1d6ec9', '#573000', 0.95)}
      <circle cx="62" cy="64" r="6" fill="url(#dmGold${uid})" stroke="#573000" stroke-width="0.85"/>
      <circle cx="62" cy="64" r="2.8" fill="#ffffff"/>
      <circle cx="138" cy="116" r="6" fill="url(#dmGold${uid})" stroke="#573000" stroke-width="0.85"/>
      <circle cx="138" cy="116" r="2.8" fill="#4de3fa"/>
    </g>`;
  } else {
    re = /<circle cx="100" cy="92" r="48"[\s\S]*?(?=<g clip-path="url\(#v3c)/;
    body = `<g class="v38-dom40">
      <circle cx="100" cy="95" r="47" fill="url(#dmGlobe${uid})" stroke="#573000" stroke-width="1.8"/>
      <ellipse cx="100" cy="95" rx="47" ry="17" fill="none" stroke="url(#dmGold${uid})" stroke-width="1.35"/>
      <ellipse cx="100" cy="95" rx="17" ry="47" fill="none" stroke="url(#dmCyan${uid})" stroke-width="1.25"/>
      <ellipse cx="100" cy="95" rx="34" ry="47" fill="none" stroke="#8af2ff" stroke-width="0.7" opacity="0.35"/>
      <circle cx="100" cy="95" r="36" fill="url(#dmGlow${uid})" opacity="0.8"/>
      ${v38Star8(100, 95, 36.5, 8.0, '#fffdf2', '#e6a00e', '#ffe26a', '#5ef0ff', '#573000', 0.95)}
      <g transform="translate(100 44)">
        <path d="M-16 8 L-18 -4 L-9 2 L0 -10 L9 2 L18 -4 L16 8 Z" fill="url(#dmGold${uid})" stroke="#573000" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M-14 5 H14" stroke="#fff9d6" stroke-width="0.9" opacity="0.85"/>
        <polygon points="0,-2 2.4,1.2 0,4.2 -2.4,1.2" fill="#4de3fa" stroke="#573000" stroke-width="0.5"/>
      </g>
    </g>`;
  }

  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarLivro(svg, id) {
  if (id !== 'licoes_5') return svg;
  const uid = proximo();
  const defs = `
    <linearGradient id="lvCov${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c9743a"/><stop offset="0.5" stop-color="#8a441a"/><stop offset="1" stop-color="#522308"/>
    </linearGradient>
    <linearGradient id="lvPgL${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fffdf4"/><stop offset="0.76" stop-color="#f7eed9"/><stop offset="1" stop-color="#d4bfa0"/>
    </linearGradient>
    <linearGradient id="lvPgR${uid}" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#fffdf4"/><stop offset="0.76" stop-color="#f7eed9"/><stop offset="1" stop-color="#d4bfa0"/>
    </linearGradient>
    <linearGradient id="lvRib${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff6e88"/><stop offset="0.5" stop-color="#d92b4b"/><stop offset="1" stop-color="#8c112b"/>
    </linearGradient>`;
  const body = `<g class="v38-livro">
      <ellipse cx="100" cy="133" rx="54" ry="6" fill="#1f0d4f" opacity="0.4"/>
      <path d="M100 132 L42 126 Q39 125 39 122 V62 Q39 59 42 58 L100 68 L158 58 Q161 59 161 62 V122 Q161 125 158 126 Z" fill="url(#lvCov${uid})" stroke="#47200b" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M44 121 V125 Q72 120 100 131 Q128 120 156 125 V121 Z" fill="#dfd0b2" stroke="#47200b" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M100 65 Q74 50 45 57 V120 Q74 113 100 127 Z" fill="url(#lvPgL${uid})" stroke="#47200b" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M100 65 Q126 50 155 57 V120 Q126 113 100 127 Z" fill="url(#lvPgR${uid})" stroke="#47200b" stroke-width="1.25" stroke-linejoin="round"/>
      <line x1="100" y1="65" x2="100" y2="127" stroke="#6b4423" stroke-width="1.3"/>
      <path d="M97 66 V125 M103 66 V125" stroke="#cbb08b" stroke-width="0.7" opacity="0.6"/>
      <path d="M54 71 Q74 66 91 74" fill="none" stroke="#b57a4a" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M54 81 Q74 76 91 84 M54 90 Q74 85 91 93 M54 99 Q74 94 91 102 M54 108 Q70 104 82 108" fill="none" stroke="#9e8e7a" stroke-width="1.05" stroke-linecap="round" opacity="0.78"/>
      <text x="131" y="83" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#8a441a" opacity="0.9">π</text>
      <path d="M111 94 Q126 89 145 93 M111 103 Q126 98 145 102 M111 111 Q124 107 136 109" fill="none" stroke="#9e8e7a" stroke-width="1.05" stroke-linecap="round" opacity="0.78"/>
      <path d="M105 64 C107 78 108 92 106 116 L112.5 109.5 L119 116 C118 92 117 78 115 62 Z" fill="url(#lvRib${uid})" stroke="#47200b" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M108 66 C109.5 78 110 92 109 110" fill="none" stroke="#ffc2cf" stroke-width="0.75" stroke-linecap="round" opacity="0.65"/>
    </g>`;
  const re = /<!-- Livro aberto 3D com fita marcadora -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarMedalha(svg, id) {
  const pals = {
    medalha_bronze: {
      ink: '#47200b', isOuro: false,
      mL: '#fce3c7', mM: '#d5894a', mD: '#7a3c14',
      rL1: '#8e62f0', rD1: '#4d27b0', rL2: '#6a3fe0', rD2: '#331778',
      enam1: '#6e3ba8', enam2: '#2d1254',
      core: '#ffd23f', trim: '#fae0c2', stD: '#b86832'
    },
    medalha_prata: {
      ink: '#36466b', isOuro: false,
      mL: '#ffffff', mM: '#b5c4e3', mD: '#4e5e85',
      rL1: '#4c80f5', rD1: '#1d44a8', rL2: '#2d5ad4', rD2: '#132b70',
      enam1: '#2d56a8', enam2: '#102454',
      core: '#5ef0ff', trim: '#e6f0ff', stD: '#7a8eb8'
    },
    medalha_ouro: {
      ink: '#573000', isOuro: true,
      mL: '#fff9d6', mM: '#f5be32', mD: '#9c5d00',
      rL1: '#a84ef5', rD1: '#5a16a8', rL2: '#8029d9', rD2: '#390d73',
      enam1: '#6624a8', enam2: '#270b4f',
      core: '#68f0ff', trim: '#fff8cc', stD: '#d48c00'
    }
  };
  const pal = pals[id];
  if (!pal) return svg;
  const uid = proximo();
  const defs = `
    <linearGradient id="mdMet${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${pal.mL}"/><stop offset="0.45" stop-color="${pal.mM}"/><stop offset="1" stop-color="${pal.mD}"/>
    </linearGradient>
    <radialGradient id="mdEnam${uid}" cx="0.38" cy="0.3" r="0.72">
      <stop offset="0" stop-color="${pal.enam1}"/><stop offset="1" stop-color="${pal.enam2}"/>
    </radialGradient>
    <linearGradient id="mdRL${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${pal.rL1}"/><stop offset="1" stop-color="${pal.rD1}"/>
    </linearGradient>
    <linearGradient id="mdRR${uid}" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal.rL2}"/><stop offset="1" stop-color="${pal.rD2}"/>
    </linearGradient>`;
  const starsOuro = pal.isOuro
    ? `<path d="M56 62 L58.4 67.2 L63.6 69.6 L58.4 72 L56 77.2 L53.6 72 L48.4 69.6 L53.6 67.2 Z" fill="#fff8cc" stroke="${pal.ink}" stroke-width="0.8"/>
       <path d="M144 62 L146.4 67.2 L151.6 69.6 L146.4 72 L144 77.2 L141.6 72 L136.4 69.6 L141.6 67.2 Z" fill="#fff8cc" stroke="${pal.ink}" stroke-width="0.8"/>`
    : '';
  const body = `<g class="v38-med">
      <ellipse cx="100" cy="145" rx="34" ry="4.5" fill="#131936" opacity="0.34"/>
      <path d="M66 42 H92 L106 84 H82 Z" fill="url(#mdRL${uid})" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M71 42 L86 84 M87 42 L101 84" stroke="${pal.trim}" stroke-width="1.05" opacity="0.8"/>
      <path d="M134 42 H108 L94 84 H118 Z" fill="url(#mdRR${uid})" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M129 42 L114 84 M113 42 L99 84" stroke="${pal.trim}" stroke-width="1.05" opacity="0.65"/>
      <path d="M84 62 H116 L112 72 H88 Z" fill="url(#mdMet${uid})" stroke="${pal.ink}" stroke-width="1.1" stroke-linejoin="round"/>
      <circle cx="100" cy="67" r="2.2" fill="${pal.trim}" stroke="${pal.ink}" stroke-width="0.6"/>
      <circle cx="100" cy="107" r="39" fill="url(#mdMet${uid})" stroke="${pal.ink}" stroke-width="1.4"/>
      <circle cx="100" cy="107" r="33" fill="none" stroke="${pal.trim}" stroke-width="0.85" opacity="0.72"/>
      <circle cx="100" cy="71.5" r="1.75" fill="#fffdf5" stroke="${pal.ink}" stroke-width="0.6"/>
      <circle cx="100" cy="142.5" r="1.75" fill="#fffdf5" stroke="${pal.ink}" stroke-width="0.6"/>
      <circle cx="64.5" cy="107" r="1.75" fill="#fffdf5" stroke="${pal.ink}" stroke-width="0.6"/>
      <circle cx="135.5" cy="107" r="1.75" fill="#fffdf5" stroke="${pal.ink}" stroke-width="0.6"/>
      <circle cx="100" cy="107" r="28" fill="url(#mdEnam${uid})" stroke="${pal.ink}" stroke-width="1.15"/>
      <circle cx="100" cy="107" r="24" fill="none" stroke="${pal.trim}" stroke-width="0.65" stroke-dasharray="2 2.5" opacity="0.72"/>
      ${v38Star8(100, 107, 22, 5.0, pal.trim, pal.stD, pal.mL, pal.core, pal.ink, 0.9)}
      ${starsOuro}
    </g>`;
  const re = pal.isOuro
    ? /<g>\s*<path d="M68 42 H92[\s\S]*?(?=<g clip-path="url\(#v3c)/
    : /<g>\s*<path d="M68 42 H92[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarCincoSelos(svg, id) {
  if (id !== 'cinco_selos') return svg;
  const uid = proximo();
  const pts = [
    { x: 100, y: 58, c1: '#cbb3ff', c2: '#7a44e8', c3: '#361580' },
    { x: 136, y: 82, c1: '#ffd499', c2: '#f28722', c3: '#873604' },
    { x: 122, y: 122, c1: '#9effc8', c2: '#22a860', c3: '#094726' },
    { x: 78, y: 122, c1: '#ffadc2', c2: '#e33b65', c3: '#6e0d2a' },
    { x: 64, y: 82, c1: '#b8f7ff', c2: '#26b8de', c3: '#0a4d70' },
  ];
  const defs = `<linearGradient id="csGold${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff9d6"/><stop offset="0.45" stop-color="#f5be32"/><stop offset="1" stop-color="#9c5d00"/>
    </linearGradient>` + pts.map((pt, i) => `
    <radialGradient id="csGem${uid}_${i}" cx="0.35" cy="0.28" r="0.72">
      <stop offset="0" stop-color="${pt.c1}"/><stop offset="0.52" stop-color="${pt.c2}"/><stop offset="1" stop-color="${pt.c3}"/>
    </radialGradient>`).join('');
  const poly = pts.map(pt => `${pt.x},${pt.y}`).join(' ');
  const body = `<g class="v38-cselos">
    <circle cx="100" cy="94" r="37" fill="none" stroke="#fff5c2" stroke-width="0.9" stroke-dasharray="3 3.5" opacity="0.58"/>
    <polygon points="${poly}" fill="none" stroke="url(#csGold${uid})" stroke-width="1.8" opacity="0.85" stroke-linejoin="round"/>
    <g transform="translate(100 94)">
      <path d="M0 -13 L3.6 -3.6 L13 0 L3.6 3.6 L0 13 L-3.6 3.6 L-13 0 L-3.6 -3.6 Z" fill="url(#csGold${uid})" stroke="#573000" stroke-width="0.9" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.2" fill="#fffdf5"/>
    </g>
    ${pts.map((pt, i) => `<g>
      <path d="M${pt.x - 5.5} ${pt.y + 9} V${pt.y + 24.5} L${pt.x} ${pt.y + 19.5} L${pt.x + 5.5} ${pt.y + 24.5} V${pt.y + 9} Z" fill="${pt.c2}" stroke="#573000" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M${pt.x - 2.5} ${pt.y + 11} V${pt.y + 19}" stroke="${pt.c1}" stroke-width="0.8" opacity="0.72"/>
      <circle cx="${pt.x}" cy="${pt.y}" r="16.2" fill="url(#csGold${uid})" stroke="#573000" stroke-width="1.15"/>
      <circle cx="${pt.x}" cy="${pt.y}" r="12.8" fill="url(#csGem${uid}_${i})" stroke="#573000" stroke-width="0.75"/>
      <path d="M${pt.x - 7.5} ${pt.y - 4.5} A9 9 0 0 1 ${pt.x + 4.5} ${pt.y - 8}" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
      <path d="M${pt.x} ${pt.y - 5.6} L${pt.x + 1.8} ${pt.y - 1.8} L${pt.x + 5.6} ${pt.y} L${pt.x + 1.8} ${pt.y + 1.8} L${pt.x} ${pt.y + 5.6} L${pt.x - 1.8} ${pt.y + 1.8} L${pt.x - 5.6} ${pt.y} L${pt.x - 1.8} ${pt.y - 1.8} Z" fill="#fffdf2" stroke="${pt.c3}" stroke-width="0.45"/>
    </g>`).join('')}
  </g>`;
  const re = /<path d="M94 66 V82[\s\S]*?(?=<g clip-path="url\(#v3c)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarCincoMundos(svg, id) {
  if (id !== 'cinco_mundos') return svg;
  const uid = proximo();
  const orbs = [
    { x: 100, y: 51, c1: '#e0ccff', c2: '#8b5cff', c3: '#34137a', ring: false },
    { x: 139, y: 79, c1: '#ffe0b3', c2: '#ff9633', c3: '#873503', ring: true },
    { x: 124, y: 125, c1: '#a8ffcf', c2: '#27b86a', c3: '#094524', ring: false },
    { x: 76, y: 125, c1: '#ffbdd0', c2: '#ed4770', c3: '#6e0d2a', ring: false },
    { x: 61, y: 79, c1: '#c4f9ff', c2: '#2cc2e8', c3: '#084c6e', ring: true },
  ];
  const defs = `<radialGradient id="cmHalo${uid}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff8d6" stop-opacity="0.58"/><stop offset="0.6" stop-color="#68f0ff" stop-opacity="0.18"/><stop offset="1" stop-color="#68f0ff" stop-opacity="0"/>
    </radialGradient>` + orbs.map((o, i) => `
    <radialGradient id="cmOrb${uid}_${i}" cx="0.33" cy="0.28" r="0.72">
      <stop offset="0" stop-color="${o.c1}"/><stop offset="0.48" stop-color="${o.c2}"/><stop offset="1" stop-color="${o.c3}"/>
    </radialGradient>`).join('');
  const body = `<g class="v38-cmundos">
    <circle cx="100" cy="92" r="46" fill="url(#cmHalo${uid})"/>
    <circle cx="100" cy="92" r="41" fill="none" stroke="#c9f4ff" stroke-width="1.05" stroke-dasharray="3 3.5" opacity="0.68"/>
    <ellipse cx="100" cy="92" rx="46" ry="17" transform="rotate(-24 100 92)" fill="none" stroke="#fff5c2" stroke-width="0.9" opacity="0.42"/>
    <ellipse cx="100" cy="92" rx="46" ry="17" transform="rotate(24 100 92)" fill="none" stroke="#8af2ff" stroke-width="0.9" opacity="0.42"/>
    ${orbs.map(o => `<line x1="100" y1="92" x2="${o.x}" y2="${o.y}" stroke="#fff8d6" stroke-width="1.1" opacity="0.55"/>`).join('')}
    ${orbs.map((o, i) => `<g>
      <circle cx="${o.x}" cy="${o.y}" r="14.5" fill="url(#cmOrb${uid}_${i})" stroke="#573000" stroke-width="1.1"/>
      ${o.ring ? `<ellipse cx="${o.x}" cy="${o.y}" rx="20.5" ry="5.5" transform="rotate(-20 ${o.x} ${o.y})" fill="none" stroke="#fff8cc" stroke-width="1.35" opacity="0.88"/>` : ''}
      <path d="M${o.x - 6.8} ${o.y - 4.8} A8.5 8.5 0 0 1 ${o.x + 3.2} ${o.y - 8.2}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
      <circle cx="${o.x - 4.2}" cy="${o.y - 4.5}" r="1.8" fill="#ffffff" opacity="0.9"/>
    </g>`).join('')}
    ${v38Star8(100, 92, 23, 5.2, '#fff9d6', '#e09a00', '#ffffff', '#5ef0ff', '#573000', 0.9)}
  </g>`;
  const re = /<circle cx="100" cy="92" r="40"[\s\S]*?(?=<g clip-path="url\(#v3c)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}
