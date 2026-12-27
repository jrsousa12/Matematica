// Desenho das 36 conquistas, no estilo do Brasão V4: moldura de metal pela dificuldade (bronze, prata, ouro), forma e esmalte
// na cor do grupo e um símbolo próprio. Parado, em SVG. Conquista nova: entra em DE e em SIMBOLO (as de 27/12/2026: conquistas-simbolos.js).

import { K, est, num } from './conquistas-pecas.js';
import { SIMBOLOS_NOVOS } from './conquistas-simbolos.js';

const METAL = { br: ['#f5c592', '#8f4920', '#de965b', '#a85928', '#572a10', '#f8d7b2'], p: ['#ffffff', '#94a2c7', '#e6ecff', '#7281a8', '#465378', '#ffffff'],
  o: ['#fff8c4', '#e09a00', '#ffe36e', '#b87200', '#7d4700', '#fff8cc'] };
const GRUPO = { constancia: ['#ff9a3d', '#8f2e12'], superacao: ['#f0567a', '#751133'], habilidades: ['#1fa7c9', '#083c5e'],
  pratica: ['#35c878', '#0a4a31'], explorar: ['#8b5cff', '#2b1470'] };
const FORMA = { constancia: 'M60 11A49 49 0 1 1 59.9 11Z', superacao: 'M60 9 104 34V84L60 109 16 84V34Z',
  habilidades: 'M60 10 106 24V60C106 86 86 102 60 111 34 102 14 86 14 60V24Z',
  pratica: 'M39 11H81L109 39V81L81 109H39L11 81V39Z', explorar: 'M32 12H88Q108 12 108 32V88Q108 108 88 108H32Q12 108 12 88V32Q12 12 32 12Z' };
const DE = { streak_3: ['constancia', 'br'], streak_7: ['constancia', 'br'], streak_14: ['constancia', 'p'], streak_30: ['constancia', 'o'], streak_60: ['constancia', 'o'],
  virou_o_jogo: ['superacao', 'p'], caderno_limpo: ['superacao', 'o'], primeiro_passo: ['pratica', 'br'], medalha_bronze: ['habilidades', 'br'],
  medalha_prata: ['habilidades', 'p'], medalha_ouro: ['habilidades', 'o'], dominadas_3: ['habilidades', 'p'], dominadas_5: ['habilidades', 'o'],
  pratica_perfeita: ['pratica', 'p'], sequencia_10: ['pratica', 'p'],
  dominadas_10: ['habilidades', 'p'], dominadas_25: ['habilidades', 'o'], dominadas_59: ['habilidades', 'o'], cinco_mundos: ['habilidades', 'p'],
  questoes_100: ['pratica', 'br'], questoes_500: ['pratica', 'p'], questoes_1000: ['pratica', 'o'], mente_dificil: ['pratica', 'o'],
  volta_por_cima: ['superacao', 'br'], virada_10: ['superacao', 'p'], subindo_regua: ['superacao', 'p'],
  licoes_5: ['explorar', 'br'], licoes_20: ['explorar', 'p'], simulado_1: ['explorar', 'br'], explorador: ['explorar', 'br'],
  dias_30: ['constancia', 'p'], dias_100: ['constancia', 'o'], dia_completo: ['constancia', 'p'], cinco_selos: ['habilidades', 'o'], memoria_boa: ['superacao', 'p'], galeria: ['explorar', 'o'] };
const chama = (n) => `<path d="M61 21C65 35 86 43 86 68 86 86 75 95 60 95S34 86 34 69C34 57 41 51 45 43 48 48 50 50 52 51 51 40 54 29 61 21Z" fill="#ff5a2a" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M61 42C65 52 77 57 77 72 77 84 70 90 60 90S43 84 43 73C43 65 47 62 50 57 53 61 55 62 57 62 56 54 58 47 61 42Z" fill="#ffd23f"/>${num(n, 86, 27)}`;
const fita = (c, l) => `<path d="M43 24H57L65 50H50ZM77 24H63L55 50H70Z" fill="#6a3fe0" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="60" cy="68" r="22" fill="${c}" stroke="${K}" stroke-width="3"/><circle cx="60" cy="68" r="16.5" fill="none" stroke="${l}" stroke-width="2"/>${est(60, 68.5, 12, l, 2)}`;
const seta = 'M37 73A25 25 0 1 1 60 85';
const SIMBOLO = { ...SIMBOLOS_NOVOS,
  streak_3: () => chama(3), streak_7: () => chama(7), streak_14: () => chama(14), streak_30: () => chama(30), streak_60: () => chama(60),
  virou_o_jogo: () => `<path d="${seta}" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="${seta}" fill="none" stroke="#fff" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M22 70 51 64 40 90Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>${est(60, 60, 11)}`,
  caderno_limpo: () => `<rect x="37" y="28" width="48" height="62" rx="6" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M37 34a6 6 0 0 1 6-6h6v62h-6a6 6 0 0 1-6-6Z" fill="#6a3fe0" stroke="${K}" stroke-width="3"/>
    <path d="M32 40H42M32 53H42M32 66H42M32 79H42" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/><path d="M32 40H42M32 53H42M32 66H42M32 79H42" stroke="#dfe6ff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M56 60 64 69 79 48" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 60 64 69 79 48" fill="none" stroke="#2fbf71" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  primeiro_passo: () => `<path d="M24 92C30 72 90 72 96 92L84 99 60 107 36 99Z" fill="#e6eeff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="45" cy="88" rx="6" ry="2.6" fill="#a9b6dd"/><ellipse cx="76" cy="91" rx="5" ry="2.2" fill="#a9b6dd"/>
    <path d="M52 80V27" stroke="${K}" stroke-width="7.5" stroke-linecap="round"/><path d="M52 80V27" stroke="#dfe6ff" stroke-width="3" stroke-linecap="round"/>
    <path d="M54 28C66 22 74 36 88 29V53C74 60 66 46 54 52Z" fill="#ffd23f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`,
  medalha_bronze: () => fita('#c97a42', '#f8d7b2'), medalha_prata: () => fita('#aab6d6', '#ffffff'), medalha_ouro: () => fita('#f0ac10', '#fff3a6'),
  dominadas_3: () => `<path d="M37 74 60 40 84 74" fill="none" stroke="#c9f4ff" stroke-width="2.4" stroke-dasharray="4 4"/>${est(37, 74, 13)}${est(60, 42, 16)}${est(84, 74, 13)}`,
  dominadas_5: () => `<path d="M33 58 45 85 60 40 76 85 88 58" fill="none" stroke="#c9f4ff" stroke-width="2.4" stroke-dasharray="4 4"/>${est(33, 57, 11)}${est(45, 85, 11)}${est(60, 40, 16)}${est(76, 85, 11)}${est(88, 57, 11)}`,
  pratica_perfeita: () => `<circle cx="57" cy="64" r="28" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="57" cy="64" r="20" fill="#ff5a5f"/><circle cx="57" cy="64" r="12.5" fill="#fff"/><circle cx="57" cy="64" r="6" fill="#ff5a5f"/>
    <path d="M57 64 86 35" stroke="${K}" stroke-width="7.5" stroke-linecap="round"/><path d="M57 64 86 35" stroke="#ffd23f" stroke-width="3.4" stroke-linecap="round"/><path d="M79 42V30L89 21V32H100L91 42Z" fill="#ffd23f" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`,
  sequencia_10: () => `<path d="M68 19 34 66H55L48 101 87 50H64Z" fill="#ffd23f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M63 31 44 60H51L65 38Z" fill="#fff8cc"/>${num(10, 78, 29)}`
};
let usos = 0; // cada desenho na página precisa de gradientes com id próprio

export const temDesenho = (id) => id in DE;

// ganha = false: a mesma medalha em cinza.
export function desenhoConquista(id, ganha = true) {
  const [g, m] = DE[id], M = METAL[m], i = ++usos, d = FORMA[g];
  return `<svg class="conquista__medalha${ganha ? '' : ' conquista__medalha--falta'}" viewBox="0 0 120 120" aria-hidden="true"><defs>
    <linearGradient id="cqm${i}" x1="0" y1="0" x2="1" y2="1">${[0, 1, 2, 3].map((j) => `<stop offset="${j / 3}" stop-color="${M[j]}"/>`).join('')}</linearGradient>
    <radialGradient id="cqe${i}" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="${GRUPO[g][0]}"/><stop offset="1" stop-color="${GRUPO[g][1]}"/></radialGradient></defs>
    <path d="${d}" fill="none" stroke="${K}" stroke-width="17" stroke-linejoin="round"/><path d="${d}" fill="url(#cqe${i})" stroke="${M[4]}" stroke-width="12.5" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="url(#cqm${i})" stroke-width="9.5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${M[5]}" stroke-width="2" stroke-linejoin="round" opacity=".8"/>
    <path d="${d}" fill="none" stroke="${K}" stroke-width="2" stroke-linejoin="round" transform="translate(60 60) scale(.87) translate(-60 -60)" opacity=".8"/>${SIMBOLO[id]()}</svg>`;
}
