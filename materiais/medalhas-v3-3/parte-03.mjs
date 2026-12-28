// Medalhas V3.3 do professor, parte 3 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { V3N_INK, v31Refinar, V3N_METAL, V3N_ESM, v3nLouros, v3nOrbitaTras, v3nOrbitaFrente } from './parte-01.mjs';

export function v3nMoldura2(grupo, rar, innerContent, footerHtml, ganha = true) {
  const i = proximo();
  const M = V3N_METAL[rar];
  const E = V3N_ESM[grupo][rar];
  const isL = rar === 'l';
  const isO = rar === 'o';
  const vb = isL ? '-8 -10 216 220' : '0 0 200 200';
  const animCls = `conquista__medalha cq-v3 cq-v3--${rar}${isL ? ' n-anim-l' : isO ? ' n-anim-o' : ''}${ganha ? '' : ' conquista__medalha--falta'}`;

  let outerD = '', innerD = '', rivets = '', bgPat = '';
  if (grupo === 'habilidades') {
    outerD = "M100 18 L172 38 V96 C172 138 142 164 100 179 C58 164 28 138 28 96 V38 Z";
    innerD = "M100 31 L160 47 V94 C160 129 135 151 100 165 C65 151 40 129 40 94 V47 Z";
    if (rar !== 'br') {
      const pts = rar === 'p' ? [[40,46],[160,46],[100,24]] : [[40,46],[160,46],[100,24],[34,100],[166,100]];
      rivets = pts.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${M[5]}" stroke="${M[4]}" stroke-width="1.3"/>`).join('');
    }
    bgPat = `<g fill="none" stroke="#9ef2ff" opacity="0.16">
      <circle cx="100" cy="88" r="56" stroke-width="1.2" stroke-dasharray="4 4"/><circle cx="100" cy="88" r="40" stroke-width="1.2"/>
      <path d="M36 122 Q100 98 164 122" stroke-width="1.4"/><path d="M40 138 Q100 116 160 138" stroke-width="1.4"/>
      <line x1="100" y1="28" x2="100" y2="168" stroke-width="1.1"/></g>`;
  } else if (grupo === 'pratica') {
    outerD = "M68 18 H132 L174 60 V124 L132 166 H68 L26 124 V60 Z";
    innerD = "M73 31 H127 L161 65 V119 L127 153 H73 L39 119 V65 Z";
    if (rar !== 'br') {
      const pts = [[68,24],[132,24],[167,60],[167,124],[33,60],[33,124]];
      rivets = pts.slice(0, rar === 'p' ? 2 : 6).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${M[5]}" stroke="${M[4]}" stroke-width="1.3"/>`).join('');
    }
    bgPat = `<g fill="none" stroke="#9cf5c4" stroke-width="1.3" opacity="0.15">
      <path d="M44 50 L150 156M64 30 L170 136M28 74 L130 176"/><path d="M156 50 L50 156M136 30 L30 136M172 74 L70 176"/></g>`;
  } else {
    outerD = "M58 20 H142 Q172 20 172 50 V134 Q172 164 142 164 H58 Q28 164 28 134 V50 Q28 20 58 20 Z";
    innerD = "M62 33 H138 Q159 33 159 54 V130 Q159 151 138 151 H62 Q41 151 41 130 V54 Q41 33 62 33 Z";
    if (rar !== 'br') {
      const pts = [[46,38],[154,38],[46,146],[154,146]];
      rivets = pts.slice(0, rar === 'p' ? 2 : 4).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${M[5]}" stroke="${M[4]}" stroke-width="1.3"/>`).join('');
    }
    bgPat = `<g fill="none" stroke="#d8c6ff" stroke-width="1.3" opacity="0.16">
      <circle cx="100" cy="92" r="52" stroke-dasharray="4 5"/><circle cx="100" cy="92" r="34"/>
      <path d="M100 32 L106 86 L160 92 L106 98 L100 152 L94 98 L40 92 L94 86 Z"/></g>`;
  }

  const sheen = (isO || isL) ? `<g clip-path="url(#v3c${i})"><rect class="n-sheen" x="10" y="0" width="28" height="200" fill="#fff" opacity="0"/></g>` : '';
  return v31Refinar(`<svg class="${animCls}" viewBox="${vb}" aria-hidden="true">
    <defs>
      <linearGradient id="v3m${i}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${M[0]}"/><stop offset="0.30" stop-color="${M[1]}"/>
        <stop offset="0.66" stop-color="${M[2]}"/><stop offset="1" stop-color="${M[3]}"/>
      </linearGradient>
      <radialGradient id="v3e${i}" cx=".40" cy=".30" r=".78">
        <stop offset="0" stop-color="${E[0]}"/><stop offset="0.54" stop-color="${E[1]}"/><stop offset="1" stop-color="${E[2]}"/>
      </radialGradient>
      <clipPath id="v3c${i}"><path d="${innerD}"/></clipPath>
    </defs>
    ${v3nOrbitaTras(rar)}
    ${v3nLouros(rar)}
    <path d="${outerD}" fill="${V3N_INK}" stroke="${V3N_INK}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="${outerD}" fill="url(#v3m${i})" stroke="${M[4]}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${outerD}" fill="none" stroke="${M[5]}" stroke-width="1.2" opacity="0.72" transform="translate(100 92) scale(.915) translate(-100 -92)" stroke-linejoin="round"/>
    <path d="${innerD}" fill="url(#v3e${i})" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    ${rivets}
    <g clip-path="url(#v3c${i})">${bgPat}</g>
    ${innerContent}
    ${sheen}
    ${footerHtml(`v3m${i}`)}
    ${v3nOrbitaFrente(rar)}
  </svg>`, rar);
}

// Helper: estrela polar split-tone 8 pontas
export function v3nStar8(cx, cy, r, cLight='#fff8cc', cDark='#e89e00', cSec='#dce6fa', gem='#5ef0ff') {
  return `<g transform="translate(${cx} ${cy})">
    <path d="M0 ${-r*0.65} L${r*0.18} ${-r*0.18} L${r*0.65} 0 L${r*0.18} ${r*0.18} L0 ${r*0.65} L${-r*0.18} ${r*0.18} L${-r*0.65} 0 L${-r*0.18} ${-r*0.18} Z" transform="rotate(45)" fill="${cSec}" stroke="${V3N_INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <polygon points="0,${-r} ${r*0.22},${-r*0.22} 0,0" fill="${cLight}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="0,${-r} ${-r*0.22},${-r*0.22} 0,0" fill="${cDark}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="${r},0 ${r*0.22},${-r*0.22} 0,0" fill="${cLight}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="${r},0 ${r*0.22},${r*0.22} 0,0" fill="${cDark}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="0,${r} ${r*0.22},${r*0.22} 0,0" fill="${cDark}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="0,${r} ${-r*0.22},${r*0.22} 0,0" fill="${cLight}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="${-r},0 ${-r*0.22},${-r*0.22} 0,0" fill="${cLight}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <polygon points="${-r},0 ${-r*0.22},${r*0.22} 0,0" fill="${cDark}" stroke="${V3N_INK}" stroke-width="2.2"/>
    <circle cx="0" cy="0" r="${r*0.18}" fill="${gem}" stroke="${V3N_INK}" stroke-width="2.2"/>
  </g>`;
}

// Helper: medalhão com fita para medalha_bronze/prata/ouro
export function v3nMedalhaFita(cRim, cLight, cRibbon, cRibDark, gem) {
  return `<g>
    <path d="M68 42 H92 L106 88 H82 Z" fill="${cRibbon}" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M132 42 H108 L94 88 H118 Z" fill="${cRibDark}" stroke="${V3N_INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="100" cy="106" r="38" fill="${cRim}" stroke="${V3N_INK}" stroke-width="4"/>
    <circle cx="100" cy="106" r="30" fill="none" stroke="${cLight}" stroke-width="2.4"/>
    <circle cx="100" cy="106" r="24" fill="${cRibDark}" opacity="0.22"/>
    ${v3nStar8(100, 106, 22, cLight, cRim, '#ffffff', gem)}
  </g>`;
}
