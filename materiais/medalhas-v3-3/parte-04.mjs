// Medalhas V3.3 do professor, parte 4 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { RARIDADES, V3N_INK, v3nFaixa, v3nPlacaRomana } from './parte-01.mjs';
import { LOTE1 } from './parte-02.mjs';
import { v3nMoldura2, v3nStar8, v3nMedalhaFita } from './parte-03.mjs';

export const LOTE2 = {
  // ========== HABILIDADES (10) ==========
  medalha_bronze: (ganha = true) => v3nMoldura2('habilidades', 'br',
    v3nMedalhaFita('#c97a42', '#fae0c2', '#6a3fe0', '#4824a8', '#ffd23f'),
    (g) => v3nPlacaRomana('br', g), ganha),

  medalha_prata: (ganha = true) => v3nMoldura2('habilidades', 'p',
    v3nMedalhaFita('#96a6cb', '#ffffff', '#2e5fe0', '#1c3e9c', '#5ef0ff'),
    (g) => v3nPlacaRomana('p', g), ganha),

  medalha_ouro: (ganha = true) => v3nMoldura2('habilidades', 'o',
    `${v3nMedalhaFita('#e09a00', '#fff8cc', '#8a2be2', '#521599', '#68f0ff')}
     <path d="M58 64 L61 70 L67 73 L61 76 L58 82 L55 76 L49 73 L55 70 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.4"/>
     <path d="M142 64 L145 70 L151 73 L145 76 L142 82 L139 76 L133 73 L139 70 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.4"/>`,
    (g) => v3nPlacaRomana('o', g), ganha),

  dominadas_3: (ganha = true) => v3nMoldura2('habilidades', 'p',
    `<path d="M58 108 Q100 58 142 108" fill="none" stroke="#b8f6ff" stroke-width="3" stroke-dasharray="5 5"/>
     ${v3nStar8(58, 108, 22, '#fff8cc', '#d89200', '#dce6fa', '#5ef0ff')}
     ${v3nStar8(100, 74, 30, '#fff8cc', '#e89e00', '#ffffff', '#5ef0ff')}
     ${v3nStar8(142, 108, 22, '#fff8cc', '#d89200', '#dce6fa', '#5ef0ff')}`,
    (g) => v3nFaixa('3 HAB.', 'p', g, false, 16), ganha),

  dominadas_10: (ganha = true) => v3nMoldura2('habilidades', 'p',
    `<g fill="none">
       <ellipse cx="100" cy="88" rx="46" ry="20" transform="rotate(-24 100 88)" stroke="${V3N_INK}" stroke-width="6.5"/>
       <ellipse cx="100" cy="88" rx="46" ry="20" transform="rotate(-24 100 88)" stroke="#dce6fa" stroke-width="3"/>
       <ellipse cx="100" cy="88" rx="46" ry="20" transform="rotate(24 100 88)" stroke="${V3N_INK}" stroke-width="5.5" opacity="0.65"/>
       <ellipse cx="100" cy="88" rx="46" ry="20" transform="rotate(24 100 88)" stroke="#8ef0ff" stroke-width="2"/>
     </g>
     <g stroke="#b8f6ff" stroke-width="1.5" opacity="0.78">
       <path d="M58 62 L73 50 L86 58 M142 62 L127 50 L114 58" fill="none"/>
       <circle cx="58" cy="62" r="3" fill="#fff" stroke="${V3N_INK}" stroke-width="1.4"/>
       <circle cx="142" cy="62" r="3" fill="#fff" stroke="${V3N_INK}" stroke-width="1.4"/>
     </g>
     ${v3nStar8(100, 86, 44)}`,
    (g) => v3nFaixa('10 HAB.', 'p', g, false, 16), ganha),

  dominadas_25: (ganha = true) => v3nMoldura2('habilidades', 'o',
    `<circle cx="100" cy="90" r="46" fill="none" stroke="${V3N_INK}" stroke-width="7"/>
     <circle cx="100" cy="90" r="46" fill="none" stroke="#ffe066" stroke-width="3.2"/>
     <ellipse cx="100" cy="90" rx="50" ry="18" transform="rotate(-20 100 90)" fill="none" stroke="#68f0ff" stroke-width="2.2"/>
     ${v3nStar8(100, 90, 40, '#fff8cc', '#e89e00', '#68f0ff', '#ffffff')}
     <circle cx="62" cy="64" r="5" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="2"/>
     <circle cx="138" cy="116" r="5" fill="#68f0ff" stroke="${V3N_INK}" stroke-width="2"/>`,
    (g) => v3nFaixa('25 HAB.', 'o', g, false, 16), ganha),

  dominadas_40: (ganha = true) => v3nMoldura2('habilidades', 'o',
    `<circle cx="100" cy="92" r="48" fill="#0b3e66" stroke="${V3N_INK}" stroke-width="3.4"/>
     <ellipse cx="100" cy="92" rx="48" ry="18" fill="none" stroke="#ffe066" stroke-width="2"/>
     <ellipse cx="100" cy="92" rx="18" ry="48" fill="none" stroke="#8af2ff" stroke-width="2"/>
     ${v3nStar8(100, 92, 42, '#fff8cc', '#e89e00', '#ffe26a', '#68f0ff')}
     <path d="M84 52 L82 40 L92 46 L100 34 L108 46 L118 40 L116 52 Z" fill="#ffe066" stroke="${V3N_INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
    (g) => v3nFaixa('40 HAB.', 'o', g, false, 16), ganha),

  dominadas_59: (ganha = true) => v3nMoldura2('habilidades', 'l',
    `<circle cx="100" cy="92" r="52" fill="#171e63" opacity="0.72"/>
     <ellipse cx="100" cy="92" rx="48" ry="18" fill="none" stroke="#8af2ff" stroke-width="1.6" opacity="0.55"/>
     <ellipse cx="100" cy="92" rx="18" ry="48" fill="none" stroke="#ffe066" stroke-width="1.5" opacity="0.5"/>
     <path d="M58 66 L76 54 L94 64 L124 54 L142 74 L132 108 L108 124 L72 118 L56 96 Z" fill="none" stroke="#7ef0ff" stroke-width="1.6" opacity="0.7"/>
     <path d="M62 84 A10 10 0 1 0 74 96 A7.5 7.5 0 1 1 62 84 Z" fill="#ffe478" stroke="${V3N_INK}" stroke-width="1.8"/>
     <g transform="translate(132 82) rotate(-18)">
       <ellipse cx="0" cy="0" rx="14" ry="4" fill="none" stroke="#ffe26a" stroke-width="2"/>
       <circle cx="0" cy="0" r="7" fill="#ff6b93" stroke="${V3N_INK}" stroke-width="1.8"/>
       <path d="M-14 0 A14 4 0 0 0 14 0" fill="none" stroke="#ffe26a" stroke-width="2"/>
     </g>
     ${v3nStar8(100, 92, 42, '#fff8cc', '#e6a30a', '#68f0ff', '#68f0ff')}`,
    (g) => v3nFaixa('59 / 59', 'l', g, true), ganha),

  cinco_mundos: (ganha = true) => v3nMoldura2('habilidades', 'o',
    `<circle cx="100" cy="92" r="40" fill="none" stroke="#c9f4ff" stroke-width="2.2" stroke-dasharray="4 4"/>
     ${[['#8b5cff',100,52],['#ff9a3d',138,80],['#2fbf71',123,125],['#f0567a',77,125],['#5ef0ff',62,80]].map(([c,x,y]) =>
       `<line x1="100" y1="92" x2="${x}" y2="${y}" stroke="#fff" stroke-width="2.4" opacity="0.7"/>
        <circle cx="${x}" cy="${y}" r="14" fill="${c}" stroke="${V3N_INK}" stroke-width="3"/>
        <ellipse cx="${x-3}" cy="${y-4}" rx="4.5" ry="2.6" fill="#fff" opacity="0.55"/>`).join('')}
     ${v3nStar8(100, 92, 22, '#fff8cc', '#e09a00', '#ffffff', '#68f0ff')}`,
    (g) => v3nFaixa('5 ÁREAS', 'o', g, false, 15.5), ganha),

  cinco_selos: (ganha = true) => v3nMoldura2('habilidades', 'o',
    `${[['#8b5cff',100,56],['#ff9a3d',134,80],['#2fbf71',121,120],['#f0567a',79,120],['#5ef0ff',66,80]].map(([c,x,y]) =>
       `<path d="M${x-6} ${y+10} V${y+26} L${x} ${y+21} L${x+6} ${y+26} V${y+10} Z" fill="${c}" stroke="${V3N_INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="${V3N_INK}" stroke-width="3"/>
        <circle cx="${x}" cy="${y}" r="10.5" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.7"/>
        <circle cx="${x}" cy="${y}" r="4.5" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.5"/>`).join('')}`,
    (g) => v3nFaixa('5 SELOS', 'o', g, false, 15.5), ganha),

  // ========== PRÁTICA (7) ==========
  primeiro_passo: (ganha = true) => v3nMoldura2('pratica', 'br',
    `<!-- Solo em relevo + pegadas + bandeira dourada -->
     <path d="M40 132 Q100 100 160 132 L144 150 H56 Z" fill="#e6eeff" stroke="${V3N_INK}" stroke-width="3.6" stroke-linejoin="round"/>
     <ellipse cx="74" cy="128" rx="9" ry="4" fill="#9fb0d8"/><ellipse cx="122" cy="130" rx="8" ry="3.5" fill="#9fb0d8"/>
     <path d="M84 120 V46" stroke="${V3N_INK}" stroke-width="10" stroke-linecap="round"/>
     <path d="M84 120 V46" stroke="#dce6fa" stroke-width="4.5" stroke-linecap="round"/>
     <path d="M87 48 C108 38 124 60 146 50 V88 C124 98 108 76 87 86 Z" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3.6" stroke-linejoin="round"/>
     <path d="M87 48 C106 41 120 55 138 52 V64 C120 67 106 53 87 60 Z" fill="#fff3aa" opacity="0.65"/>`,
    (g) => v3nFaixa('INÍCIO', 'br', g), ganha),

  questoes_100: (ganha = true) => v3nMoldura2('pratica', 'br',
    `<!-- Prova/ficha 3D com cabeçalho esmeralda -->
     <rect x="58" y="48" width="84" height="96" rx="9" fill="#0d3b26" transform="translate(5 5)"/>
     <rect x="58" y="48" width="84" height="96" rx="9" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6"/>
     <rect x="58" y="48" width="84" height="22" rx="9" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3.2"/>
     <path d="M72 86 H128 M72 100 H116 M72 114 H124" stroke="#9fb0d8" stroke-width="5" stroke-linecap="round"/>
     <text x="100" y="138" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="28" font-weight="800" fill="#0a4a31">100</text>`,
    (g) => v3nPlacaRomana('br', g), ganha),

  pratica_perfeita: (ganha = true) => v3nMoldura2('pratica', 'p',
    `<!-- Alvo 3D + flecha dourada cravada no centro -->
     <circle cx="96" cy="96" r="46" fill="#fff" stroke="${V3N_INK}" stroke-width="4"/>
     <circle cx="96" cy="96" r="34" fill="#ff5258" stroke="${V3N_INK}" stroke-width="2.4"/>
     <circle cx="96" cy="96" r="22" fill="#fff" stroke="${V3N_INK}" stroke-width="2"/>
     <circle cx="96" cy="96" r="10" fill="#ff5258" stroke="${V3N_INK}" stroke-width="2"/>
     <path d="M96 96 L146 46" stroke="${V3N_INK}" stroke-width="10" stroke-linecap="round"/>
     <path d="M96 96 L146 46" stroke="#ffe066" stroke-width="4.8" stroke-linecap="round"/>
     <path d="M134 58 V38 L152 24 V44 H170 L154 58 Z" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>`,
    (g) => v3nFaixa('100%', 'p', g), ganha),

  sequencia_10: (ganha = true) => v3nMoldura2('pratica', 'p',
    `<!-- Raio duplo esculpido em 3D -->
     <circle cx="100" cy="92" r="44" fill="#186b42" stroke="${V3N_INK}" stroke-width="3" opacity="0.55"/>
     <path d="M114 34 L62 100 H96 L84 150 L142 82 H106 Z" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="4" stroke-linejoin="round"/>
     <path d="M108 46 L76 94 H92 L114 58 Z" fill="#fff8cc"/>
     <path d="M62 56 L65 62 L71 65 L65 68 L62 74 L59 68 L53 65 L59 62 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.3"/>
     <path d="M142 114 L145 120 L151 123 L145 126 L142 132 L139 126 L133 123 L139 120 Z" fill="#fff8cc" stroke="${V3N_INK}" stroke-width="1.3"/>`,
    (g) => v3nFaixa('10 SEG.', 'p', g, false, 16), ganha),

  questoes_500: (ganha = true) => v3nMoldura2('pratica', 'p',
    `<!-- Pilha dupla de provas 3D -->
     <rect x="66" y="42" width="80" height="92" rx="9" fill="#cfe9da" stroke="${V3N_INK}" stroke-width="3.4"/>
     <rect x="52" y="54" width="80" height="92" rx="9" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6"/>
     <rect x="52" y="54" width="80" height="20" rx="8" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3"/>
     <path d="M64 88 H118 M64 100 H108" stroke="#9fb0d8" stroke-width="4.5" stroke-linecap="round"/>
     <text x="92" y="136" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="28" font-weight="800" fill="#0a4a31">500</text>`,
    (g) => v3nPlacaRomana('p', g), ganha),

  mente_dificil: (ganha = true) => v3nMoldura2('pratica', 'o',
    `<!-- Perfil heráldico + cérebro luminoso + estrela-ideia -->
     <path d="M72 140 V120 C52 108 46 80 60 60 C74 38 112 36 128 54 C140 68 138 80 146 96 L134 102 V116 Q134 126 122 126 H112 V140 Z"
           fill="#ffe4c9" stroke="${V3N_INK}" stroke-width="3.8" stroke-linejoin="round"/>
     <path d="M74 68 C80 50 106 48 118 60 C130 72 124 94 110 98 C102 108 82 104 80 92 C68 88 68 76 74 68 Z"
           fill="#ff7aa0" stroke="${V3N_INK}" stroke-width="3"/>
     <path d="M90 64 Q98 72 90 82 M108 64 Q102 74 112 84" fill="none" stroke="#6e1030" stroke-width="3" stroke-linecap="round"/>
     ${v3nStar8(136, 48, 18, '#fff8cc', '#e09a00', '#ffffff', '#68f0ff')}`,
    (g) => v3nFaixa('DIFÍCIL', 'o', g, false, 16), ganha),

  questoes_1000: (ganha = true) => v3nMoldura2('pratica', 'l',
    `<!-- Pilha tripla triunfal + selo dourado -->
     <rect x="74" y="38" width="76" height="88" rx="9" fill="#9de8c4" stroke="${V3N_INK}" stroke-width="3.2"/>
     <rect x="62" y="48" width="76" height="88" rx="9" fill="#d9f7e8" stroke="${V3N_INK}" stroke-width="3.4"/>
     <rect x="50" y="58" width="76" height="88" rx="9" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6"/>
     <rect x="50" y="58" width="76" height="20" rx="8" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3"/>
     <path d="M62 92 H112 M62 104 H102" stroke="#9fb0d8" stroke-width="4.5" stroke-linecap="round"/>
     <circle cx="122" cy="118" r="19" fill="#ffe066" stroke="${V3N_INK}" stroke-width="3.2"/>
     <path d="M114 118 L120 124 L131 112" fill="none" stroke="#0a4a31" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    (g) => v3nFaixa('1.000', 'l', g, true, 18.5), ganha),

  // ========== ESTUDO, PROVAS E JOGOS (5) ==========
  simulado_1: (ganha = true) => v3nMoldura2('explorar', 'br',
    `<!-- Prancheta de simulado 3D -->
     <rect x="56" y="48" width="88" height="96" rx="10" fill="#24134f" transform="translate(5 5)"/>
     <rect x="56" y="48" width="88" height="96" rx="10" fill="#fff" stroke="${V3N_INK}" stroke-width="3.6"/>
     <rect x="78" y="38" width="44" height="20" rx="6" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="3.2"/>
     ${[78, 100, 122].map((y, idx) => `
       <circle cx="74" cy="${y}" r="7.5" fill="${idx === 1 ? '#fff' : '#2fbf71'}" stroke="${V3N_INK}" stroke-width="2.6"/>
       <rect x="88" y="${y-3.5}" width="40" height="7" rx="3.5" fill="#b9c6e8"/>`).join('')}`,
    (g) => v3nFaixa('PROVA', 'br', g), ganha),

  licoes_5: (ganha = true) => v3nMoldura2('explorar', 'br',
    `<!-- Livro aberto 3D com fita marcadora -->
     <path d="M100 66 Q72 52 46 58 V124 Q72 118 100 132 Q128 118 154 124 V58 Q128 52 100 66 Z" fill="#fff" stroke="${V3N_INK}" stroke-width="3.8" stroke-linejoin="round"/>
     <line x1="100" y1="66" x2="100" y2="132" stroke="${V3N_INK}" stroke-width="3.2"/>
     <path d="M58 76 Q76 72 90 79 M58 92 Q76 88 90 95 M110 79 Q124 72 142 76 M110 95 Q124 88 142 92" fill="none" stroke="#9fb0d8" stroke-width="3.6" stroke-linecap="round"/>
     <path d="M104 66 H116 V112 L110 106 L104 112 Z" fill="#ff5a7a" stroke="${V3N_INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
    (g) => v3nFaixa('5 LIÇÕES', 'br', g, false, 15.5), ganha),

  explorador: (ganha = true) => v3nMoldura2('explorar', 'br',
    `<!-- Bússola náutica heráldica 3D -->
     <circle cx="100" cy="92" r="46" fill="#dce6fa" stroke="${V3N_INK}" stroke-width="4"/>
     <circle cx="100" cy="92" r="38" fill="#fff" stroke="${V3N_INK}" stroke-width="2.6"/>
     <g stroke="${V3N_INK}" stroke-width="3.5" stroke-linecap="round">
       <line x1="100" y1="58" x2="100" y2="66"/><line x1="100" y1="118" x2="100" y2="126"/>
       <line x1="66" y1="92" x2="74" y2="92"/><line x1="126" y1="92" x2="134" y2="92"/>
     </g>
     <polygon points="126,64 109,101 91,83" fill="#ff5258" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
     <polygon points="74,120 91,83 109,101" fill="#8ca2d4" stroke="${V3N_INK}" stroke-width="3" stroke-linejoin="round"/>
     <circle cx="100" cy="92" r="7" fill="#ffd23f" stroke="${V3N_INK}" stroke-width="2.4"/>`,
    (g) => v3nFaixa('EXPLORAR', 'br', g, false, 15), ganha),

  licoes_20: (ganha = true) => v3nMoldura2('explorar', 'p',
    `<!-- Estante com 4 livros em relevo -->
     ${[['46','#f0567a',70],['68','#ffd23f',82],['90','#5ef0ff',74]].map(([x,c,h]) =>
       `<rect x="${x}" y="${128-h}" width="20" height="${h}" rx="3.5" fill="${c}" stroke="${V3N_INK}" stroke-width="3.2"/>
        <rect x="${+x+4}" y="${140-h}" width="12" height="5" rx="2" fill="#fff" opacity="0.65"/>`).join('')}
     <rect x="114" y="54" width="20" height="74" rx="3.5" fill="#2fbf71" stroke="${V3N_INK}" stroke-width="3.2" transform="rotate(-11 124 128)"/>
     <rect x="38" y="128" width="124" height="12" rx="4" fill="#d58b4e" stroke="${V3N_INK}" stroke-width="3.2"/>`,
    (g) => v3nFaixa('20 LIÇÕES', 'p', g, false, 15), ganha),

  galeria: (ganha = true) => v3nMoldura2('explorar', 'l',
    `<!-- Leque triunfal de 3 cartas colecionáveis -->
     <g transform="rotate(-16 100 132)">
       <rect x="52" y="52" width="52" height="76" rx="8" fill="#5ef0ff" stroke="${V3N_INK}" stroke-width="3.4"/>
       <rect x="58" y="58" width="40" height="50" rx="5" fill="#0d5b80" stroke="${V3N_INK}" stroke-width="2"/>
     </g>
     <g transform="rotate(16 100 132)">
       <rect x="96" y="52" width="52" height="76" rx="8" fill="#ff6b93" stroke="${V3N_INK}" stroke-width="3.4"/>
       <rect x="102" y="58" width="40" height="50" rx="5" fill="#82143a" stroke="${V3N_INK}" stroke-width="2"/>
     </g>
     <g>
       <rect x="70" y="44" width="60" height="86" rx="9" fill="#ffe26a" stroke="${V3N_INK}" stroke-width="3.8"/>
       <rect x="77" y="51" width="46" height="56" rx="5" fill="#fffdf2" stroke="${V3N_INK}" stroke-width="2.4"/>
       ${v3nStar8(100, 79, 19, '#fff8cc', '#e09a00', '#68f0ff', '#ff5e8a')}
       <rect x="82" y="114" width="36" height="7" rx="3.5" fill="#8a5000"/>
     </g>`,
    (g) => v3nFaixa('19 / 19', 'l', g, true), ganha)
};

export const DESENHOS = { ...LOTE1, ...LOTE2 };

export const temDesenho = (id) => id in DESENHOS;

export const raridadeDaConquista = (id) => RARIDADES[id] || 'br';

// ganha = false: a mesma medalha em cinza (sem animações).

export function v32Elevar(svg, rar) {
  if (rar !== 'o' && rar !== 'l') return svg;
  const uid = proximo();
  if (rar === 'o') {
    const gemaTopo = `<g transform="translate(100 18)"><polygon points="0,-7.5 6.5,0 0,7.5 -6.5,0" fill="#fff6c2" stroke="#573000" stroke-width="1.2" stroke-linejoin="round"/><polygon points="0,-4.5 3.6,0 0,4.5 -3.6,0" fill="#ffd94d"/><circle cx="-1.4" cy="-1.6" r="1.2" fill="#ffffff"/></g>`;
    const domeDef = `<radialGradient id="o32d${uid}" cx=".34" cy=".24" r=".58"><stop offset="0" stop-color="#fff8cc" stop-opacity="0.22"/><stop offset="1" stop-color="#fff8cc" stop-opacity="0"/></radialGradient>`;
    const domeEl = `<circle cx="100" cy="84" r="54" fill="url(#o32d${uid})" pointer-events="none"/>`;
    const sparkles = `<g opacity="0.9"><path d="M56 54 L57.5 58 L61.5 59.5 L57.5 61 L56 65 L54.5 61 L50.5 59.5 L54.5 58 Z" fill="#fff6c2" stroke="#573000" stroke-width="0.65"/><path d="M144 54 L145.5 58 L149.5 59.5 L145.5 61 L144 65 L142.5 61 L138.5 59.5 L142.5 58 Z" fill="#fff6c2" stroke="#573000" stroke-width="0.65"/></g>`;
    return svg.replace('</defs>', `${domeDef}</defs>`).replace('</svg>', `${domeEl}${sparkles}${gemaTopo}</svg>`);
  }
  const haloDef = `<radialGradient id="l32h${uid}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8af2ff" stop-opacity="0.34"/><stop offset="0.52" stop-color="#ffe47a" stop-opacity="0.14"/><stop offset="1" stop-color="#b76dff" stop-opacity="0"/></radialGradient>`;
  const rays = [...Array(12)].map((_, k) => {
    const a = (k * 30) * Math.PI / 180;
    return `<line x1="100" y1="100" x2="${(100 + 104 * Math.cos(a)).toFixed(1)}" y2="${(100 + 104 * Math.sin(a)).toFixed(1)}" stroke="${k % 2 ? '#ffe47a' : '#8af2ff'}" stroke-width="${k % 2 ? '1.1' : '1.7'}" opacity="0.28"/>`;
  }).join('');
  const haloBg = `<g class="l32-halo"><circle cx="100" cy="100" r="102" fill="url(#l32h${uid})"/>${rays}</g>`;
  const cometas = `<g class="n-twinkle"><circle cx="13" cy="126" r="3.6" fill="#e9fdff" stroke="#1f174d" stroke-width="0.9"/><circle cx="13" cy="126" r="1.6" fill="#68f0ff"/><circle cx="187" cy="74" r="3.6" fill="#fff8cc" stroke="#573000" stroke-width="0.9"/><circle cx="187" cy="74" r="1.6" fill="#ffd94d"/><path d="M24 148 L25.6 152 L29.6 153.6 L25.6 155.2 L24 159.2 L22.4 155.2 L18.4 153.6 L22.4 152 Z" fill="#8af2ff" stroke="#1f174d" stroke-width="0.7"/><path d="M174 32 L175.6 36 L179.6 37.6 L175.6 39.2 L174 43.2 L172.4 39.2 L168.4 37.6 L172.4 36 Z" fill="#fff8cc" stroke="#573000" stroke-width="0.7"/></g>`;
  const gemaInferior = `<g transform="translate(100 185)"><polygon points="0,-6.5 6.5,0 0,6.5 -6.5,0" fill="#68f0ff" stroke="#1f174d" stroke-width="1.1"/><polygon points="0,-3.5 3.5,0 0,3.5 -3.5,0" fill="#e9fdff"/></g>`;
  return svg.replace('</defs>', `${haloDef}</defs>${haloBg}`).replace('</svg>', `${cometas}${gemaInferior}</svg>`);
}

export function v33SemOrbita(svg) {
  return svg.replace(/<g class="n-orb"[\s\S]*?<\/g>/g, '');
}
