// Medalhas V3.3 do professor, parte 12 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';

export function v38AplicarMenteDificil(svg, id) {
  if (id !== 'mente_dificil') return svg;
  const uid = proximo();
  const defs = `
    <radialGradient id="brHalo${uid}" cx="0.5" cy="0.48" r="0.52">
      <stop offset="0" stop-color="#fff8d6" stop-opacity="0.56"/>
      <stop offset="0.55" stop-color="#ff99c2" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ff99c2" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="brLeft${uid}" cx="0.38" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#ffd1e0"/>
      <stop offset="0.48" stop-color="#eb5d8a"/>
      <stop offset="1" stop-color="#8a1942"/>
    </radialGradient>
    <radialGradient id="brRight${uid}" cx="0.62" cy="0.3" r="0.72">
      <stop offset="0" stop-color="#d8f9ff"/>
      <stop offset="0.48" stop-color="#3bb6e0"/>
      <stop offset="1" stop-color="#114b7a"/>
    </radialGradient>
    <linearGradient id="brGold${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff9d6"/><stop offset="0.5" stop-color="#f5c038"/><stop offset="1" stop-color="#9e6200"/>
    </linearGradient>`;
  const body = `<g class="v38-mente">
    <ellipse cx="100" cy="138" rx="34" ry="4.5" fill="#06291a" opacity="0.38"/>
    <circle cx="100" cy="89" r="46" fill="url(#brHalo${uid})" opacity="0.82"/>
    <circle cx="100" cy="91" r="43.5" fill="none" stroke="url(#brGold${uid})" stroke-width="1.4" opacity="0.55" stroke-dasharray="3 3"/>
    <path d="M98.5 47 C86 45 73 51 69 62 C59 64 53 75 56 86 C51 96 54 110 64 115 C66 125 77 132 88 129 C93 132 98.5 129 98.5 122 Z"
          fill="url(#brLeft${uid})" stroke="#573000" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="none" stroke="#751537" stroke-width="1.3" stroke-linecap="round" opacity="0.88">
      <path d="M97 64 C86 60 77 65 76 74 C75 80 81 84 88 81"/>
      <path d="M62 82 C69 80 76 85 75 93 C74 99 67 102 60 99"/>
      <path d="M96 92 C86 91 79 97 80 105 C81 112 89 114 96 110"/>
      <path d="M69 113 C75 110 81 114 82 121"/>
    </g>
    <path d="M72 60 C77 52 87 49 94 52 M60 78 C59 71 63 66 68 65" fill="none" stroke="#ffe6ef" stroke-width="1.35" stroke-linecap="round" opacity="0.7"/>
    <path d="M101.5 47 C114 45 127 51 131 62 C141 64 147 75 144 86 C149 96 146 110 136 115 C134 125 123 132 112 129 C107 132 101.5 129 101.5 122 Z"
          fill="url(#brRight${uid})" stroke="#573000" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="none" stroke="#0c3d66" stroke-width="1.25" stroke-linecap="round" opacity="0.78">
      <path d="M103 64 C114 60 123 65 124 74 C125 80 119 84 112 81"/>
      <path d="M138 82 C131 80 124 85 125 93 C126 99 133 102 140 99"/>
      <path d="M104 92 C114 91 121 97 120 105 C119 112 111 114 104 110"/>
      <path d="M131 113 C125 110 119 114 118 121"/>
    </g>
    <g stroke="#fff8d6" stroke-width="0.9" opacity="0.9">
      <line x1="112" y1="68" x2="128" y2="79"/>
      <line x1="128" y1="79" x2="118" y2="99"/>
      <line x1="112" y1="68" x2="118" y2="99"/>
      <line x1="118" y1="99" x2="128" y2="116"/>
    </g>
    <circle cx="112" cy="68" r="2.2" fill="#fffdf2" stroke="#0c3d66" stroke-width="0.5"/>
    <circle cx="128" cy="79" r="2.2" fill="#ffe066" stroke="#0c3d66" stroke-width="0.5"/>
    <circle cx="118" cy="99" r="2.4" fill="#fffdf2" stroke="#0c3d66" stroke-width="0.5"/>
    <circle cx="128" cy="116" r="2.0" fill="#ffe066" stroke="#0c3d66" stroke-width="0.5"/>
    <line x1="100" y1="47" x2="100" y2="125" stroke="#573000" stroke-width="1.35" stroke-linecap="round"/>
    <g transform="translate(100 39)">
      <path d="M0 -8.5 L2.3 -2.3 L8.5 0 L2.3 2.3 L0 8.5 L-2.3 2.3 L-8.5 0 L-2.3 -2.3 Z" fill="url(#brGold${uid})" stroke="#573000" stroke-width="0.7" stroke-linejoin="round"/>
    </g>
  </g>`;
  const re = /<!-- Perfil heráldico \+ cérebro luminoso[\s\S]*?(?=<g clip-path="url\(#v3c)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body);
}

export function v38AplicarPrancheta(svg, id) {
  if (id !== 'simulado_1' && id !== 'dia_completo') return svg;
  const uid = proximo();
  if (id === 'simulado_1') {
    const defs = `
      <linearGradient id="p1aBd${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#c98448"/><stop offset="0.5" stop-color="#9e5a26"/><stop offset="1" stop-color="#693410"/>
      </linearGradient>
      <linearGradient id="p1aPg${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f2e6cf"/>
      </linearGradient>
      <linearGradient id="p1aCl${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe78f"/><stop offset="0.5" stop-color="#e3a936"/><stop offset="1" stop-color="#a86e14"/>
      </linearGradient>
      <linearGradient id="p1aOk${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5ce096"/><stop offset="1" stop-color="#1f9a56"/>
      </linearGradient>
      <linearGradient id="p1aPn${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffe175"/><stop offset="1" stop-color="#e6a222"/>
      </linearGradient>`;
    const body = `<!-- Prancheta esculpida com lápis (V3.3 Opção A) -->
    <g>
      <rect x="52" y="47" width="90" height="98" rx="11" fill="#210f47" opacity="0.55" transform="translate(4 5)"/>
      <rect x="52" y="47" width="90" height="98" rx="11" fill="url(#p1aBd${uid})" stroke="#47200b" stroke-width="1.6"/>
      <path d="M59 53 H135" fill="none" stroke="#f7c894" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>
      <path d="M60 54 H134 V126 L122 138 H60 Z" fill="url(#p1aPg${uid})" stroke="#47200b" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M122 138 L122 126 L134 126 Z" fill="#dfd0b2" stroke="#47200b" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M88 38 C88 32 106 32 106 38" fill="none" stroke="#47200b" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M88 38 C88 32 106 32 106 38" fill="none" stroke="#ffe496" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="75" y="38" width="44" height="19" rx="6" fill="url(#p1aCl${uid})" stroke="#47200b" stroke-width="1.4"/>
      <circle cx="97" cy="46.5" r="3" fill="#fff6cf" stroke="#47200b" stroke-width="1.0"/>
      <circle cx="75" cy="76" r="7.5" fill="url(#p1aOk${uid})" stroke="#47200b" stroke-width="1.2"/>
      <path d="M71.5 76 L74.2 78.7 L78.8 73.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="88" y="72.5" width="36" height="6.5" rx="3.2" fill="#bfa78c"/>
      <circle cx="75" cy="97.5" r="7.5" fill="#fffdf7" stroke="#7a5130" stroke-width="1.35"/>
      <rect x="88" y="94" width="34" height="6.5" rx="3.2" fill="#d4c0a7"/>
      <circle cx="75" cy="119" r="7.5" fill="url(#p1aOk${uid})" stroke="#47200b" stroke-width="1.2"/>
      <path d="M71.5 119 L74.2 121.7 L78.8 116.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="88" y="115.5" width="29" height="6.5" rx="3.2" fill="#bfa78c"/>
      <g transform="translate(137 104) rotate(22)">
        <rect x="-5.5" y="-28" width="11" height="44" rx="2" fill="url(#p1aPn${uid})" stroke="#47200b" stroke-width="1.25"/>
        <rect x="-5.5" y="-33" width="11" height="7" rx="2" fill="#e87a7a" stroke="#47200b" stroke-width="1.2"/>
        <rect x="-5.5" y="-27" width="11" height="4.5" fill="#d9dfe8" stroke="#47200b" stroke-width="0.9"/>
        <path d="M-5.5 16 L0 27 L5.5 16 Z" fill="#f7d8b5" stroke="#47200b" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M-2.2 22.5 L0 27 L2.2 22.5 Z" fill="#47200b"/>
      </g>
    </g>`;
    const re = /<!-- Prancheta de simulado 3D -->[\s\S]*?(?=<g class="v37-fita">)/;
    if (!re.test(svg)) return svg;
    return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
  } else {
    const defs = `
      <linearGradient id="p2bBd${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#d2def5"/><stop offset="0.8" stop-color="#8b9ec4"/><stop offset="1" stop-color="#4e5e85"/>
      </linearGradient>
      <linearGradient id="p2bPg${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8eefc"/>
      </linearGradient>
      <linearGradient id="p2bCl${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff4c4"/><stop offset="0.5" stop-color="#ffd24d"/><stop offset="1" stop-color="#c48a1d"/>
      </linearGradient>
      <linearGradient id="p2bOk${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#53db92"/><stop offset="1" stop-color="#178c4b"/>
      </linearGradient>`;
    const body = `<!-- Prancheta de prata heráldica (V3.3 Opção B) -->
    <g>
      <rect x="54" y="47" width="92" height="97" rx="10" fill="#4f1207" opacity="0.42" transform="translate(3 4)"/>
      <rect x="54" y="47" width="92" height="97" rx="10" fill="url(#p2bBd${uid})" stroke="#36466b" stroke-width="1.6"/>
      <rect x="58.5" y="51.5" width="83" height="88" rx="7" fill="none" stroke="#ffffff" stroke-width="0.95" opacity="0.82"/>
      <rect x="62" y="55" width="76" height="81" rx="4.5" fill="url(#p2bPg${uid})" stroke="#36466b" stroke-width="1.2"/>
      <rect x="65" y="58" width="70" height="75" rx="3" fill="none" stroke="#96a6cb" stroke-width="0.8" opacity="0.55"/>
      <circle cx="58.5" cy="52" r="1.6" fill="#fff" stroke="#36466b" stroke-width="0.65"/>
      <circle cx="141.5" cy="52" r="1.6" fill="#fff" stroke="#36466b" stroke-width="0.65"/>
      <circle cx="58.5" cy="139" r="1.6" fill="#fff" stroke="#36466b" stroke-width="0.65"/>
      <circle cx="141.5" cy="139" r="1.6" fill="#fff" stroke="#36466b" stroke-width="0.65"/>
      <path d="M80 40 H120 L125 54 H75 Z" fill="url(#p2bCl${uid})" stroke="#36466b" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M83 43 H117" fill="none" stroke="#fffbe0" stroke-width="1.0" opacity="0.85"/>
      <circle cx="100" cy="40" r="6.5" fill="url(#p2bCl${uid})" stroke="#36466b" stroke-width="1.35"/>
      <circle cx="100" cy="40" r="2.2" fill="#fffbe0"/>
      <circle cx="78" cy="74" r="8.5" fill="url(#p2bOk${uid})" stroke="#36466b" stroke-width="1.2"/>
      <path d="M74 74 L77 77 L82.2 71" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="92" y="70.5" width="36" height="6.8" rx="3.4" fill="#8ea1c9"/>
      <line x1="69" y1="85.5" x2="131" y2="85.5" stroke="#c8d4ed" stroke-width="0.85"/>
      <circle cx="78" cy="97" r="8.5" fill="url(#p2bOk${uid})" stroke="#36466b" stroke-width="1.2"/>
      <path d="M74 97 L77 100 L82.2 94" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="92" y="93.5" width="36" height="6.8" rx="3.4" fill="#8ea1c9"/>
      <line x1="69" y1="108.5" x2="131" y2="108.5" stroke="#c8d4ed" stroke-width="0.85"/>
      <circle cx="78" cy="120" r="8.5" fill="url(#p2bOk${uid})" stroke="#36466b" stroke-width="1.2"/>
      <path d="M74 120 L77 123 L82.2 117" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="92" y="116.5" width="36" height="6.8" rx="3.4" fill="#8ea1c9"/>
    </g>`;
    const re = /<!-- Prancheta esculpida com 3 selos esmeralda -->[\s\S]*?(?=<g class="v37-fita">)/;
    if (!re.test(svg)) return svg;
    return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
  }
}

export function v38AplicarProvas(svg, id) {
  if (id !== 'questoes_100' && id !== 'questoes_500') return svg;
  const uid = proximo();
  if (id === 'questoes_100') {
    const defs = `
      <linearGradient id="q1aPg${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#efe3cb"/>
      </linearGradient>
      <linearGradient id="q1aHd${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#58e096"/><stop offset="1" stop-color="#198c50"/>
      </linearGradient>`;
    const body = `<!-- Ficha esculpida 100 (V3.3 Opção A) -->
    <g>
      <rect x="57" y="48" width="86" height="96" rx="9" fill="#092d1b" opacity="0.52" transform="translate(4 5)"/>
      <path d="M57 57 Q57 48 66 48 H134 Q143 48 143 57 V131 L130 144 H66 Q57 144 57 135 Z" fill="url(#q1aPg${uid})" stroke="#47200b" stroke-width="1.55" stroke-linejoin="round"/>
      <path d="M57 57 Q57 48 66 48 H134 Q143 48 143 57 V71 H57 Z" fill="url(#q1aHd${uid})" stroke="#47200b" stroke-width="1.45" stroke-linejoin="round"/>
      <path d="M64 53.5 H136" fill="none" stroke="#c8ffdf" stroke-width="1.05" stroke-linecap="round" opacity="0.72"/>
      <circle cx="71" cy="59.5" r="2.6" fill="#0b3b24" stroke="#47200b" stroke-width="0.9"/>
      <circle cx="100" cy="59.5" r="2.6" fill="#0b3b24" stroke="#47200b" stroke-width="0.9"/>
      <circle cx="129" cy="59.5" r="2.6" fill="#0b3b24" stroke="#47200b" stroke-width="0.9"/>
      <path d="M68 85 L71 88 L76 82" fill="none" stroke="#1e9c58" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="82" y="82.5" width="48" height="5.5" rx="2.75" fill="#c4b299"/>
      <path d="M68 98 L71 101 L76 95" fill="none" stroke="#1e9c58" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="82" y="95.5" width="39" height="5.5" rx="2.75" fill="#d4c4ac"/>
      <rect x="68" y="109" width="64" height="26" rx="7" fill="#e6f5ec" stroke="#1c8f52" stroke-width="1.05"/>
      <text x="100" y="131" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="25.5" font-weight="700" fill="#0a4a31">100</text>
      <path d="M130 144 L130 131 L143 131 Z" fill="#dfd0b4" stroke="#47200b" stroke-width="1.15" stroke-linejoin="round"/>
    </g>`;
    const re = /<!-- Prova\/ficha 3D com cabeçalho esmeralda -->[\s\S]*?(?=<g class="v37-fita">)/;
    if (!re.test(svg)) return svg;
    return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
  } else {
    const defs = `
      <linearGradient id="q2aPg${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#f0e8d7"/>
      </linearGradient>
      <linearGradient id="q2aHd${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#58e096"/><stop offset="1" stop-color="#198c50"/>
      </linearGradient>`;
    const body = `<!-- Pilha esculpida 500 (V3.3 Opção A) -->
    <g>
      <g transform="rotate(6 106 88)">
        <rect x="66" y="42" width="80" height="92" rx="9" fill="#092d1b" opacity="0.35" transform="translate(3 4)"/>
        <rect x="66" y="42" width="80" height="92" rx="9" fill="#d8ebdf" stroke="#36466b" stroke-width="1.4"/>
        <rect x="66" y="42" width="80" height="18" rx="8" fill="#84cfa5" stroke="#36466b" stroke-width="1.1"/>
      </g>
      <rect x="52" y="54" width="82" height="92" rx="9" fill="#092d1b" opacity="0.46" transform="translate(3 4)"/>
      <path d="M52 63 Q52 54 61 54 H125 Q134 54 134 63 V133 L121 146 H61 Q52 146 52 137 Z" fill="url(#q2aPg${uid})" stroke="#36466b" stroke-width="1.55" stroke-linejoin="round"/>
      <path d="M52 63 Q52 54 61 54 H125 Q134 54 134 63 V75 H52 Z" fill="url(#q2aHd${uid})" stroke="#36466b" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M59 59 H127" fill="none" stroke="#c8ffdf" stroke-width="1.0" stroke-linecap="round" opacity="0.72"/>
      <circle cx="65" cy="64.5" r="2.3" fill="#0b3b24" stroke="#36466b" stroke-width="0.85"/>
      <circle cx="93" cy="64.5" r="2.3" fill="#0b3b24" stroke="#36466b" stroke-width="0.85"/>
      <circle cx="121" cy="64.5" r="2.3" fill="#0b3b24" stroke="#36466b" stroke-width="0.85"/>
      <path d="M62 88 L65 91 L70 85" fill="none" stroke="#1e9c58" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="75" y="85.5" width="46" height="5.4" rx="2.7" fill="#b5c0d6"/>
      <path d="M62 101 L65 104 L70 98" fill="none" stroke="#1e9c58" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="75" y="98.5" width="38" height="5.4" rx="2.7" fill="#c7d1e3"/>
      <rect x="61" y="111" width="62" height="25" rx="7" fill="#e6f5ec" stroke="#1c8f52" stroke-width="1.05"/>
      <text x="92" y="132" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="25" font-weight="700" fill="#0a4a31">500</text>
      <path d="M121 146 L121 133 L134 133 Z" fill="#dfd5c2" stroke="#36466b" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M132 50 L134 55 L139 55.5 L135.2 58.6 L136.4 63.4 L132 60.8 L127.6 63.4 L128.8 58.6 L125 55.5 L130 55 Z" fill="#ffe066" stroke="#36466b" stroke-width="0.9" stroke-linejoin="round"/>
    </g>`;
    const re = /<!-- Pilha dupla de provas 3D -->[\s\S]*?(?=<g class="v37-fita">)/;
    if (!re.test(svg)) return svg;
    return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
  }
}

export function v38AplicarRaio(svg, id) {
  if (id !== 'sequencia_10') return svg;
  const uid = proximo();
  const defs = `
      <radialGradient id="raBg${uid}" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe785" stop-opacity="0.38"/><stop offset="0.6" stop-color="#229e61" stop-opacity="0.22"/><stop offset="1" stop-color="#0b4027" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="raG1${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff8c4"/><stop offset="0.45" stop-color="#ffd23f"/><stop offset="1" stop-color="#e08214"/>
      </linearGradient>
      <linearGradient id="raG2${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e8f9ff"/><stop offset="1" stop-color="#5ec7e8"/>
      </linearGradient>`;
  const body = `<!-- Raio duplo esculpido (V3.3 Opção A) -->
    <g>
      <circle cx="100" cy="92" r="50" fill="url(#raBg${uid})"/>
      <circle cx="100" cy="92" r="41" fill="none" stroke="#9cf5c4" stroke-width="1.0" stroke-dasharray="6 5" opacity="0.5"/>
      <path d="M126 44 L90 92 H112 L101 132 L144 82 H120 Z" fill="url(#raG2${uid})" stroke="#36466b" stroke-width="1.25" stroke-linejoin="round" opacity="0.92"/>
      <path d="M110 34 L58 100 H92 L79 150 L138 81 H102 Z" fill="#0b3b24" opacity="0.45" transform="translate(3 4)"/>
      <path d="M110 34 L58 100 H92 L79 150 L138 81 H102 Z" fill="url(#raG1${uid})" stroke="#36466b" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M105 45 L71 95 H91 L85 129 L117 85 H97 Z" fill="#fffbe0" opacity="0.72"/>
      <path d="M58 54 L61 61 L68 64 L61 67 L58 74 L55 67 L48 64 L55 61 Z" fill="#fff8cc" stroke="#36466b" stroke-width="0.9"/>
      <path d="M144 114 L147 119 L152 122 L147 125 L144 130 L141 125 L136 122 L141 119 Z" fill="#dff8ff" stroke="#36466b" stroke-width="0.85"/>
      <circle cx="64" cy="126" r="2.6" fill="#ffe785" stroke="#36466b" stroke-width="0.75"/>
      <circle cx="142" cy="54" r="2.3" fill="#b8f0ff" stroke="#36466b" stroke-width="0.75"/>
    </g>`;
  const re = /<!-- Raio duplo esculpido em 3D -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}
