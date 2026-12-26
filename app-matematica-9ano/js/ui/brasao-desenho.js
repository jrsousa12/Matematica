// Desenho do brasão V4 detalhado (15 níveis), em SVG puro, sem imagem.
// Cada nível mantém o anterior e acrescenta uma peça; moldura bronze (1–6), prata (7–10) e ouro (11–15).
// Bronze e Prata ficam 100% foscos e estáticos; brilho, aura e movimento sutil entram só no Ouro (11–15).
// Regras de desbloqueio em js/motor/brasao.js.
// Símbolos em brasao-simbolos.js, camadas de fundo e de cima em brasao-camadas.js, estrelas e gema em brasao-pecas.js.

import { K } from './brasao-pecas.js';
import { simbolo } from './brasao-simbolos.js';
import { fundo, topo, escaparTexto } from './brasao-camadas.js';

const FORMAS = {
  escudo: 'M100 42 148 58V100C148 134 126 155 100 167 74 155 52 134 52 100V58Z',
  hexagono: 'M100 40 153 71V134L100 165 47 134V71Z',
  redondo: 'M100 42a62 62 0 1 1-.1 0Z',
  cristal: 'M100 36 132 60 154 102 128 146 100 170 72 146 46 102 68 60Z',
  ogiva: 'M100 34C130 50 148 80 148 112L156 162 122 150 100 168 78 150 44 162 52 112C52 80 70 50 100 34Z'
};

const CRAVOS_POR_FORMA = {
  escudo: [[62, 65], [138, 65], [64, 128], [136, 128]],
  hexagono: [[100, 50], [144, 75], [144, 130], [100, 155], [56, 130], [56, 75]],
  redondo: [[100, 51], [152, 103], [100, 155], [48, 103]],
  cristal: [[100, 47], [142, 102], [100, 159], [58, 102]],
  ogiva: [[100, 48], [136, 91], [139, 141], [61, 141], [64, 91]]
};

// Mantém os hexadecimais base do app (inclui #2fbf71 em mata para compatibilidade com e2e-ceu.mjs).
const CORES = {
  anil: ['#4a3bc4', '#160d52', '#8f7fff', '#2c208c'],
  mar: ['#1fa7c9', '#083c5e', '#63e8ff', '#107199'],
  mata: ['#2fbf71', '#0a4a31', '#78f5b2', '#17824c'],
  rubi: ['#f0567a', '#751133', '#ff96b2', '#b3244f'],
  sol: ['#ff9a3d', '#8f2e12', '#ffd670', '#cf5c19'],
  noite: ['#3a3f63', '#090b1f', '#9baaff', '#23284a']
};

export const coresDoBrasao = (id) => (CORES[id] ? CORES[id].slice(0, 2) : CORES.anil.slice(0, 2));

const gradiente = (id, paradas, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${paradas.map((c, j) =>
    `<stop offset="${j / (paradas.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

// Guilhochê / gravação interna personalizada por cor do brasão.
function gravacaoDeFundo(corId, cHi) {
  let g = '';
  if (corId === 'anil') {
    // Malha cartesiana suave + arco de parábola
    for (let x = 52; x <= 148; x += 16) {
      g += `<line x1="${x}" y1="40" x2="${x}" y2="165" stroke="${cHi}" stroke-width="0.7" opacity=".22"/>`;
    }
    for (let y = 55; y <= 155; y += 16) {
      g += `<line x1="44" y1="${y}" x2="156" y2="${y}" stroke="${cHi}" stroke-width="0.7" opacity=".22"/>`;
    }
    g += `<path d="M58 142Q100 42 142 142" fill="none" stroke="${cHi}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".38"/>
      <circle cx="100" cy="92" r="2.2" fill="${cHi}" opacity=".42"/>`;
  } else if (corId === 'mar') {
    // Ondas concêntricas e meridianos náuticos
    [22, 34, 46, 58].forEach((r, idx) => {
      g += `<circle cx="100" cy="103" r="${r}" fill="none" stroke="${cHi}" stroke-width="${idx % 2 === 0 ? 1.1 : 0.7}" stroke-dasharray="${idx === 1 ? '4 4' : 'none'}" opacity="${0.34 - idx * 0.05}"/>`;
    });
    g += `<ellipse cx="100" cy="103" rx="22" ry="52" fill="none" stroke="${cHi}" stroke-width="0.8" opacity=".25"/>
      <ellipse cx="100" cy="103" rx="46" ry="18" fill="none" stroke="${cHi}" stroke-width="0.8" opacity=".24"/>`;
  } else if (corId === 'mata') {
    // Grade hexagonal geométrica
    const pts = [[100, 74], [125, 88], [125, 117], [100, 131], [75, 117], [75, 88]];
    const hex = pts.map(([x, y]) => `${x},${y}`).join(' ');
    g += `<polygon points="${hex}" fill="none" stroke="${cHi}" stroke-width="1.1" opacity=".35"/>`;
    const pts2 = [[100, 56], [140, 79], [140, 126], [100, 149], [60, 126], [60, 79]];
    g += `<polygon points="${pts2.map(([x, y]) => `${x},${y}`).join(' ')}" fill="none" stroke="${cHi}" stroke-width="0.8" stroke-dasharray="4 3" opacity=".28"/>`;
    pts2.forEach(([x, y]) => {
      g += `<line x1="100" y1="103" x2="${x}" y2="${y}" stroke="${cHi}" stroke-width="0.6" opacity=".2"/>`;
    });
  } else if (corId === 'rubi') {
    // Facetas radiais em leque
    for (let a = 0; a < 360; a += 22.5) {
      const rad = (a * Math.PI) / 180;
      g += `<line x1="100" y1="103" x2="${(100 + 68 * Math.cos(rad)).toFixed(1)}" y2="${(103 + 68 * Math.sin(rad)).toFixed(1)}" stroke="${cHi}" stroke-width="${a % 45 === 0 ? 1.1 : 0.6}" opacity=".26"/>`;
    }
    g += `<polygon points="100,56 144,103 100,150 56,103" fill="none" stroke="${cHi}" stroke-width="1" opacity=".34"/>`;
  } else if (corId === 'sol') {
    // Mostrador de transferidor / graus de bússola
    g += `<circle cx="100" cy="103" r="46" fill="none" stroke="${cHi}" stroke-width="1.1" opacity=".34"/>
      <circle cx="100" cy="103" r="36" fill="none" stroke="${cHi}" stroke-width="0.8" stroke-dasharray="2 4" opacity=".3"/>`;
    for (let a = 0; a < 360; a += 15) {
      const r1 = a % 45 === 0 ? 37 : 42;
      const rad = (a * Math.PI) / 180;
      g += `<line x1="${(100 + r1 * Math.cos(rad)).toFixed(1)}" y1="${(103 + r1 * Math.sin(rad)).toFixed(1)}" x2="${(100 + 46 * Math.cos(rad)).toFixed(1)}" y2="${(103 + 46 * Math.sin(rad)).toFixed(1)}" stroke="${cHi}" stroke-width="${a % 45 === 0 ? 1.4 : 0.8}" opacity=".42"/>`;
    }
  } else {
    // Noite: constelação sutil
    const stars = [[64, 68], [82, 58], [122, 62], [138, 86], [132, 132], [86, 146], [62, 122]];
    g += `<path d="M64 68L82 58L122 62L138 86L132 132M82 58L62 122L86 146L132 132" fill="none" stroke="${cHi}" stroke-width="0.8" stroke-dasharray="2 3" opacity=".28"/>`;
    stars.forEach(([sx, sy], idx) => {
      g += `<circle cx="${sx}" cy="${sy}" r="${idx % 2 === 0 ? 1.8 : 1.2}" fill="${cHi}" opacity=".55"/>`;
    });
  }
  return g;
}

let usos = 0; // cada desenho na página precisa de gradientes com id próprio

// escolha: { forma, cor, simbolo } já válida (normalizarBrasao).
export function brasao(nivel, nome, escolha) {
  const i = ++usos;
  const formaId = FORMAS[escolha.forma] ? escolha.forma : 'escudo';
  const corId = CORES[escolha.cor] ? escolha.cor : 'anil';
  const d = FORMAS[formaId];
  const [c1, c2, cHi, cMid] = CORES[corId];
  const isOuro = nivel >= 11;
  const isPrata = nivel >= 7 && nivel < 11;
  const metalId = isOuro ? 'o' : isPrata ? 'p' : 'br';
  const metal = `url(#${metalId}${i})`;
  const metalDk = isOuro ? '#7d4700' : isPrata ? '#465378' : '#572a10';
  const metalLt = isOuro ? '#fff8cc' : isPrata ? '#ffffff' : '#f8d7b2';
  const trimCor = isOuro ? '#ffe57a' : isPrata ? '#e3ecff' : '#f2c191';
  const berryCor = isOuro ? '#ffe066' : isPrata ? '#dce7ff' : '#e6a063';

  let o = fundo(nivel, i, metal, metalDk, metalLt, berryCor);

  // Moldura com bevel duplo esculpido (borda externa escura + sulco + crista metálica + filete especular)
  o += `<path d="${d}" fill="${metalDk}" stroke="${K}" stroke-width="20" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metalDk}" stroke-width="14.4" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metal}" stroke-width="10.8" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metalLt}" stroke-width="2.6" stroke-linejoin="round" opacity=".84"/>
    <path d="${d}" fill="none" stroke="${K}" stroke-width="4.2" stroke-linejoin="round" opacity=".75"/>
    <path d="${d}" fill="url(#c${i})" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;

  // Guilhochê específico da cor selecionada
  o += `<g clip-path="url(#cp${i})" opacity=".72">${gravacaoDeFundo(corId, cHi)}</g>`;
  o += `<path d="${d}" fill="url(#vin${i})" clip-path="url(#cp${i})" opacity=".48"/>`;

  // Moldura interna (nível 2+) com filete duplo (contínuo no nível 9+)
  if (nivel >= 2) {
    const dash = nivel >= 9 ? 'none' : '8 5';
    o += `<path d="${d}" fill="none" stroke="${K}" stroke-width="4.6" stroke-dasharray="${dash}" transform="translate(100 103) scale(.83) translate(-100 -103)" opacity=".55"/>`;
    o += `<path d="${d}" fill="none" stroke="${trimCor}" stroke-width="2.2" stroke-dasharray="${dash}" transform="translate(100 103) scale(.83) translate(-100 -103)"/>`;
    if (nivel >= 9) {
      o += `<path d="${d}" fill="none" stroke="${metalLt}" stroke-width="1" opacity=".68" transform="translate(100 103) scale(.76) translate(-100 -103)"/>`;
    }
  }

  // Varredura luminosa sutil exclusivamente em Ouro 14–15 (respeita prefers-reduced-motion)
  if (nivel >= 14) {
    o += `<g clip-path="url(#cp${i})"><rect class="v4-sheen" x="-80" y="20" width="44" height="170" fill="#fff" opacity=".18" transform="skewX(-22)"/></g>`;
  }

  o += simbolo(escolha.simbolo, metalId, i);

  // Cravos / garras de engaste (nível 3+)
  if (nivel >= 3) {
    const cravos = CRAVOS_POR_FORMA[formaId];
    o += cravos.map(([x, y]) =>
      `<g>
        <circle cx="${x}" cy="${y}" r="5.3" fill="${K}"/>
        <circle cx="${x}" cy="${y}" r="4.1" fill="${metalDk}"/>
        <circle cx="${x}" cy="${y}" r="2.9" fill="${metal}"/>
        <circle cx="${x - 0.9}" cy="${y - 0.9}" r="1.1" fill="${metalLt}"/>
      </g>`).join('');
  }

  const clsAnim = isOuro ? ' v4-anim' : '';
  return `<svg class="brasao${clsAnim}" viewBox="0 0 200 200" role="img" aria-label="Brasão do nível ${nivel}: ${escaparTexto(nome)}"><defs>
    ${gradiente(`br${i}`, ['#f5c592', '#8f4920', '#de965b', '#a85928'])}
    ${gradiente(`p${i}`, ['#ffffff', '#94a2c7', '#e6ecff', '#7281a8'])}
    ${gradiente(`o${i}`, ['#fff8c4', '#e09a00', '#ffe36e', '#b87200'])}
    ${gradiente(`c${i}`, [c1, cMid, c2])}
    ${gradiente(`fx${i}`, [c1, cMid, c2], 0, 1)}
    <radialGradient id="pl${i}" cx=".34" cy=".3"><stop offset="0" stop-color="#88f7ff"/><stop offset=".55" stop-color="#1ca2c9"/><stop offset="1" stop-color="#0a3966"/></radialGradient>
    <radialGradient id="orb${i}" cx=".35" cy=".3"><stop offset="0" stop-color="#ffb1a3"/><stop offset=".6" stop-color="#ff6a5b"/><stop offset="1" stop-color="#9e2a25"/></radialGradient>
    <radialGradient id="vin${i}" cx=".5" cy=".4" r=".7"><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050718" stop-opacity=".86"/></radialGradient>
    <clipPath id="cp${i}"><path d="${d}"/></clipPath>
    <radialGradient id="h${i}"><stop offset=".28" stop-color="${cHi}" stop-opacity=".75"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
    </defs>${o}${topo(nivel, i, nome, c2, cHi, trimCor, metalDk, metalLt)}</svg>`;
}
