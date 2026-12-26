// Desenho do brasão V3 detalhado (15 níveis), em SVG, sem imagem. Cada nível mantém o anterior e
// acrescenta uma peça; moldura bronze (1 a 6), prata (7 a 10) e ouro (11 a 15).
// Bronze e Prata ficam foscos e limpos; brilho e movimento sutil entram só no Ouro (11 a 15).
// Regras de desbloqueio em js/motor/brasao.js.
// Símbolos em brasao-simbolos.js, camadas de fundo e de cima em brasao-camadas.js.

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

let usos = 0; // cada desenho na página precisa de gradientes com id próprio

// escolha: { forma, cor, simbolo } já válida (normalizarBrasao).
export function brasao(nivel, nome, escolha) {
  const i = ++usos;
  const d = FORMAS[escolha.forma] || FORMAS.escudo;
  const [c1, c2, cHi, cMid] = CORES[escolha.cor] || CORES.anil;
  const isOuro = nivel >= 11;
  const isPrata = nivel >= 7 && nivel < 11;
  const metalId = isOuro ? 'o' : isPrata ? 'p' : 'br';
  const metal = `url(#${metalId}${i})`;
  const metalDk = isOuro ? '#8c5300' : isPrata ? '#4e5b80' : '#5e2f12';
  const metalLt = isOuro ? '#fff7c2' : isPrata ? '#ffffff' : '#f7cfa5';
  const trimCor = isOuro ? '#ffe57a' : isPrata ? '#e3ecff' : '#f2c191';
  const berryCor = isOuro ? '#ffe066' : isPrata ? '#dce7ff' : '#e6a063';

  let o = fundo(nivel, i, metal, metalDk, metalLt, berryCor);

  o += `<path d="${d}" fill="${metalDk}" stroke="${K}" stroke-width="19" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metalDk}" stroke-width="13.5" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metal}" stroke-width="10.2" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metalLt}" stroke-width="2.4" stroke-linejoin="round" opacity=".82"/>
    <path d="${d}" fill="url(#c${i})" stroke="${K}" stroke-width="3.2" stroke-linejoin="round"/>`;

  let grav = `<circle cx="100" cy="103" r="47" fill="none" stroke="${cHi}" stroke-width="1.1" opacity=".32"/>
    <circle cx="100" cy="103" r="39" fill="none" stroke="${cHi}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".4"/>
    <circle cx="100" cy="103" r="24" fill="none" stroke="${cHi}" stroke-width="0.9" opacity=".28"/>
    <path d="M40 103H160M100 32V172M55 58L145 148M145 58L55 148" stroke="${cHi}" stroke-width="0.9" opacity=".24"/>`;
  for (let a = 0; a < 360; a += 15) {
    const r1 = a % 45 === 0 ? 40 : 43;
    const rad = (a * Math.PI) / 180;
    grav += `<line x1="${(100 + r1 * Math.cos(rad)).toFixed(1)}" y1="${(103 + r1 * Math.sin(rad)).toFixed(1)}" x2="${(100 + 47 * Math.cos(rad)).toFixed(1)}" y2="${(103 + 47 * Math.sin(rad)).toFixed(1)}" stroke="${cHi}" stroke-width="${a % 45 === 0 ? 1.3 : 0.8}" opacity=".4"/>`;
  }
  o += `<g clip-path="url(#cp${i})" opacity=".55">${grav}</g>`;
  o += `<path d="${d}" fill="url(#vin${i})" clip-path="url(#cp${i})" opacity=".45"/>`;

  if (nivel >= 2) {
    const dash = nivel >= 9 ? 'none' : '8 5';
    o += `<path d="${d}" fill="none" stroke="${K}" stroke-width="4.4" stroke-dasharray="${dash}" transform="translate(100 103) scale(.83) translate(-100 -103)" opacity=".55"/>`;
    o += `<path d="${d}" fill="none" stroke="${trimCor}" stroke-width="2.1" stroke-dasharray="${dash}" transform="translate(100 103) scale(.83) translate(-100 -103)"/>`;
    if (nivel >= 9) {
      o += `<path d="${d}" fill="none" stroke="${metalLt}" stroke-width="1" opacity=".65" transform="translate(100 103) scale(.76) translate(-100 -103)"/>`;
    }
  }

  o += simbolo(escolha.simbolo, metalId, i);

  if (nivel >= 3) {
    const cravos = CRAVOS_POR_FORMA[escolha.forma] || CRAVOS_POR_FORMA.escudo;
    o += cravos.map(([x, y]) =>
      `<g>
        <circle cx="${x}" cy="${y}" r="5.1" fill="${K}"/>
        <circle cx="${x}" cy="${y}" r="3.9" fill="${metalDk}"/>
        <circle cx="${x}" cy="${y}" r="2.8" fill="${metal}"/>
        <circle cx="${x - 0.9}" cy="${y - 0.9}" r="1.05" fill="${metalLt}"/>
      </g>`).join('');
  }

  const clsAnim = isOuro ? ' v3-anim' : '';
  return `<svg class="brasao${clsAnim}" viewBox="0 0 200 200" role="img" aria-label="Brasão do nível ${nivel}: ${escaparTexto(nome)}"><defs>
    ${gradiente(`br${i}`, ['#f5c592', '#8f4920', '#de965b', '#a85928'])}
    ${gradiente(`p${i}`, ['#ffffff', '#94a2c7', '#e6ecff', '#7281a8'])}
    ${gradiente(`o${i}`, ['#fff8c4', '#e09a00', '#ffe36e', '#b87200'])}
    ${gradiente(`c${i}`, [c1, cMid, c2])}
    ${gradiente(`fx${i}`, [c1, cMid, c2], 0, 1)}
    <radialGradient id="pl${i}" cx=".34" cy=".3"><stop offset="0" stop-color="#88f7ff"/><stop offset=".55" stop-color="#1ca2c9"/><stop offset="1" stop-color="#0a3966"/></radialGradient>
    <radialGradient id="orb${i}" cx=".35" cy=".3"><stop offset="0" stop-color="#ffb1a3"/><stop offset=".6" stop-color="#ff6a5b"/><stop offset="1" stop-color="#9e2a25"/></radialGradient>
    <radialGradient id="vin${i}" cx=".5" cy=".4" r=".7"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050718" stop-opacity=".85"/></radialGradient>
    <clipPath id="cp${i}"><path d="${d}"/></clipPath>
    <radialGradient id="h${i}"><stop offset=".28" stop-color="${cHi}" stop-opacity=".75"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
    </defs>${o}${topo(nivel, i, nome, c2, cHi, trimCor, metalDk, metalLt)}</svg>`;
}
