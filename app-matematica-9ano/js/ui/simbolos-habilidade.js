// Símbolos das 59 habilidades (U3 da beleza uniforme, 27/12/2026): azulejo na cor da área (--area-*) e o desenho do assunto.
// Quadro de 48 x 48, desenho útil de 8 a 40 por 7 a 38, só com as cores dos tokens. Prévia aprovada: materiais/pranchas-simbolos/.
import { esc } from './comum.js';
import { COR } from './icones-ilustrados.js';
import { nomeCurto } from './nomes-curtos.js';
import { afinar } from './traco-fino.js';

const K = COR[''];
const JUNTA = 'stroke-linejoin="round" stroke-linecap="round"';
const forma = (d, c = 'br', l = 2.4) => `<path d="${d}" fill="${COR[c]}" stroke="${K}" stroke-width="${l}" ${JUNTA}/>`;
const mancha = (d, c) => `<path d="${d}" fill="${COR[c]}"/>`;
const linha = (d, l = 2.6, c = '', extra = '') => `<path d="${d}" fill="none" stroke="${COR[c]}" stroke-width="${l}" ${JUNTA} ${extra}/>`;
const bola = (x, y, r, c = 'br', l = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COR[c]}" stroke="${K}" stroke-width="${l}"/>`;
const ponto = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`;
const txt = (x, y, v, n) => `<text x="${x}" y="${y}" font-size="${n}" class="simbolo__texto" text-anchor="middle" fill="${K}">${v}</text>`;
const eixos = 'M11 8v28h28';
const balao = forma('M12 8h24a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H23l-7 7v-7h-4a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z');
const lupa = linha('M30.5 29.5L38 37', 5) + bola(22, 20.5, 11.5, 'br', 2.8);

const SIMBOLOS = {
  // Números
  '9N1.5': linha('M16 10v10M11 15h10M27 15h10M12.5 26.5l7 7M19.5 26.5l-7 7M27 30h10', 3.2) + ponto(32, 25.2) + ponto(32, 34.8),
  '9N2.1': forma('M14 14h25l-4 13H17z', 'am') + linha('M8 9h4.5L18 31h17', 2.6) + linha('M23 14l1 13M31 14l-1 13', 1.8) + bola(20, 35.5, 2.6) + bola(32, 35.5, 2.6),
  '9N1.1': txt(24, 29.5, 'dez', 19),
  '9N1.2': txt(24, 24, '2,5', 19) + forma('M9 29h9v7H9zM18 29h9v7h-9z') + forma('M33 29h5v7h-5z', 'am'),
  '9N1.7': bola(24, 22.5, 14, 'br', 2.4) + forma('M24 22.5V8.5a14 14 0 1 1-14 14z', 'am') + linha('M24 22.5v14M24 22.5h14', 2),
  '9N1.8': forma('M9 10h30v10H9z') + forma('M9 10h15v10H9z', 'am') + forma('M9 26h30v10H9z') + forma('M9 26h15v10H9z', 'am') + linha('M16.5 26v10M31.5 26v10', 2),
  '9N1.9': txt(16, 21, '½', 19) + txt(32.5, 37, '%', 17) + linha('M27 11c5 0 8 3 8 8M32 16l3 3.5 3-3.5', 2.4, '') + linha('M21 35c-5 0-8-3-8-7M10 30l3-3.5 3 3.5', 2.4),
  '9N1.4': linha('M8 25h32M12 21l-4 4 4 4M36 21l4 4-4 4M14.5 21.5v7M20 21.5v7M31 21.5v7', 2.6) + forma('M25.5 18.5c-3-4-4-5.5-4-7.5a4 4 0 0 1 8 0c0 2-1 3.5-4 7.5z', 'co', 2.2) + bola(25.5, 25, 3, 'am', 2),
  '9N2.3': txt(24, 31.5, '%', 26),
  '9N1.11': linha('M24 14L15 30M24 14l9 16', 2.6) + bola(24, 13.5, 6.5, 'am') + bola(14.5, 30.5, 6.5) + bola(33.5, 30.5, 6.5) + txt(24, 17.6, '6', 12) + txt(14.5, 34.6, '2', 12) + txt(33.5, 34.6, '3', 12),
  '9N2.4': bola(18, 22.5, 10.5) + bola(30, 22.5, 10.5) + forma('M24 13.9a10.5 10.5 0 0 1 0 17.2a10.5 10.5 0 0 1 0-17.2z', 'am', 2.2),
  '9N1.3': txt(24, 31.5, 'π', 30),
  '9N1.10': txt(24, 32.5, '0,3', 22) + linha('M28.5 13h9', 3),
  '9N1.6': txt(20, 33.5, '2', 27) + txt(33, 20.5, '3', 16),
  '9N2.2': forma('M13 9l-6 4 2.5 6 3-1.5V29h13V17.5l3 1.5L31 13l-6-4c-2 4-10 4-12 0z', 'am') + forma('M26 21h13l1.5 16h-6L32.5 28l-2 9h-6z', 'co'),
  // Álgebra
  '9A2.2': txt(24, 29, 'x=3', 18),
  '9A1.4': forma('M12 13h24a3 3 0 0 1 0 6.5H12a3 3 0 0 1 0-6.5z', 'am') + forma('M12 25.5h24a3 3 0 0 1 0 6.5H12a3 3 0 0 1 0-6.5z', 'am'),
  '9A1.3': bola(13, 32, 4.4) + bola(24, 32, 4.4) + bola(24, 22.5, 4.4) + bola(35, 32, 4.4, 'am') + bola(35, 22.5, 4.4, 'am') + bola(35, 13, 4.4, 'am'),
  '9A1.1': linha('M24 10v26M17 36.5h14M12 14h24', 2.8) + linha('M12 14l-4 10M12 14l4 10M36 14l-4 10M36 14l4 10', 1.8) + forma('M7 24h10a5 5 0 0 1-10 0zM31 24h10a5 5 0 0 1-10 0z', 'am', 2.2) + bola(24, 10, 2.6, 'co', 2),
  '9A1.2': balao + txt(24, 25.5, 'x=?', 16),
  '9A2.3': linha('M16 9c-4 0-4 2-4 5v4c0 3-1 4.5-3 4.5 2 0 3 1.5 3 4.5v4c0 3 0 5 4 5', 2.8) + txt(28.5, 20.5, 'x+y', 14) + txt(28.5, 34.5, 'x−y', 14),
  '9A2.1': forma('M9 36v-5l4-4 4 4v5z', 'am') + forma('M21 36V26l8-8 8 8v10z') + forma('M26 36v-6h6v6z', 'co', 2) + linha('M12 20c0-5 2-7 6-7M15 9.5l3.5 3.5-3.5 3.5', 2.4),
  '9A1.5': linha(eixos) + linha('M14 33L36 11', 3.4, 'am') + bola(20, 27, 3, 'co', 2) + bola(30, 17, 3, 'co', 2),
  '9A1.8': linha(eixos) + linha('M15 12c4 25 14 25 19 0', 3.4, 'am') + linha('M14 31l24-11', 3, 'br'),
  '9A2.5': forma('M9 24l4-1 4-8h13l5 8 4 2v8H9z', 'am') + forma('M18.5 17.5h4.5V23h-7zM26 17.5h3l3.5 5.5H26z', 'ci', 1.8) + forma('M20 15v-4h8v4z', 'br', 2) + bola(16, 33, 4) + bola(32, 33, 4),
  '9A1.6': balao + txt(24, 26, 'x²=?', 14),
  '9A1.7': txt(24, 31, 'x²', 25),
  '9A2.4': linha('M8 36h32', 2.8) + linha('M11 32C15 6 28 6 33 25', 2.6, 'br', 'stroke-dasharray="1 5"') + bola(33.5, 28.5, 5, 'am') + linha('M30 26c3 1 4 3 4 7', 1.6),
  // Medidas
  '9M2.1': `<g transform="rotate(-35 24 22.5)">${forma('M7 16h34v13H7z', 'am')}${linha('M12.5 16v6M18 16v4M23.5 16v6M29 16v4M34.5 16v6', 2)}</g>`,
  '9M2.2': mancha('M12 12h24v21H12z', 'br') + linha('M12 12h24v21H12z', 3.2, '', 'stroke-dasharray="4 5"') + [[12, 12], [36, 12], [12, 33], [36, 33]].map(([x, y]) => bola(x, y, 2.8, 'am', 2)).join(''),
  '9M2.3': forma('M11 10h26v25H11z', 'am') + linha('M19.7 10v25M28.3 10v25M11 18.3h26M11 26.7h26', 1.9),
  '9M2.4': forma('M12 13v19c0 3 5 5 12 5s12-2 12-5V13z') + mancha('M13.2 21c2 2 6 3 10.8 3s9-1 10.8-3v11c0 2-5 3.8-10.8 3.8S13.2 34 13.2 32z', 'ci') + `<ellipse cx="24" cy="13" rx="12" ry="4.5" fill="${COR.br}" stroke="${K}" stroke-width="2.4"/>` + linha('M12 21c2 2.5 6 3.5 12 3.5S34 23.5 36 21', 1.8),
  // Geometria
  '9G1.9': forma('M24 24h6v6h-6z', 'am', 2) + linha('M8 14h32M8 30h32', 3) + linha('M24 8v30', 3, 'br'),
  '9G1.10': mancha('M28.2 14h8a8 8 0 0 1-12.5 6.5z', 'am') + mancha('M19.2 30h8a8 8 0 0 1-12.5 6.5z', 'am') + linha('M8 14h32M8 30h32', 3) + linha('M31.5 8L15 38', 3, 'br'),
  '9G1.5': forma('M24 8l16 28H8z') + mancha('M24 10.5l4 7a8 8 0 0 1-8 0z', 'co') + mancha('M10.2 34.8l4-7a8 8 0 0 1 4 7z', 'am') + mancha('M37.8 34.8l-4-7a8 8 0 0 0-4 7z', 'ro') + linha('M24 8l16 28H8z', 2.4),
  '9G1.6': forma('M17 8l10 17H7z', 'am') + forma('M23 20h17v16H23z'),
  '9G1.4': forma('M24 7.5l13 7.5v15l-13 7.5-13-7.5V15z', 'am') + linha('M24 7.5v30M11 15l26 15M37 15L11 30', 1.5),
  '9G2.3': forma('M20 8l20 28H8z') + mancha('M20 10.5l3 4.2c-1 1.5-2 1.8-3.2 1.8s-2-.4-2.3-1z', 'co') + linha('M20 8l5 28', 2.8, 'co') + linha('M20 8l20 28H8z', 2.4),
  '9G1.7': forma('M8 36l6-12 6 12z', 'am') + forma('M20 36l10-20 10 20z'),
  '9G2.5': linha('M8 36h32', 2.8) + linha('M23 36h15', 3.6, 'br') + linha('M15.5 15.5L38 35.5', 2.4, '', 'stroke-dasharray="3 4.6"') + bola(12.5, 12.5, 4.5, 'am') + forma('M19 21.5h5V36h-5z', 'co'),
  '9G2.6': linha('M17 7l-7 31M28 7l10 31', 3, 'br') + linha('M8 13h32M8 22.5h32M8 32h32', 2.8),
  '9G2.4': forma('M12 35V9l27 26z') + linha('M12 28h7v7', 2.4),
  '9G1.8': bola(24, 22.5, 14.5, 'br', 2.8) + linha('M24 22.5L34.5 13', 2.8, 'co') + ponto(24, 22.5, 2.6),
  '9G2.7': bola(24, 22.5, 14, 'br', 4.5) + linha('M24 9v27M10.5 22.5h27M14.5 13l19 19M33.5 13l-19 19', 1.4) + bola(24, 22.5, 4, 'am', 2.2),
  '9G1.2': forma('M22 8L9 30l15 7 15-9z', 'am') + mancha('M22 9.5L24 35.5l13.5-8z', 'br') + linha('M22 8L9 30l15 7 15-9zM22 8l2 29', 2.4) + linha('M9 30l15-5 15 3', 1.5, '', 'stroke-dasharray="2.5 3"'),
  '9G1.3': [[20, 7], [11, 15.5], [20, 15.5], [29, 15.5], [20, 24], [20, 32.5]].map(([x, y], i) => `<rect x="${x - 0.2}" y="${y - 0.7}" width="8.7" height="8" fill="${COR[i === 2 ? 'am' : 'br']}" stroke="${K}" stroke-width="2"/>`).join(''),
  '9G2.8': linha(eixos) + linha('M17 30L34 13', 2.8, 'br', 'stroke-dasharray="4 4.5"') + bola(17, 30, 3.6, 'am') + bola(34, 13, 3.6, 'am'),
  '9G1.1': forma('M20 11v23H8z', 'am') + forma('M28 11v23h12z') + linha('M24 7v31', 2.2, '', 'stroke-dasharray="3 4"'),
  '9G2.1': forma('M8 26l9-3 14 4 9-3v11l-9 3-14-4-9 3z') + forma('M24 31c-7-8-9-11-9-15a9 9 0 0 1 18 0c0 4-2 7-9 15z', 'co') + bola(24, 16, 3.4, 'br', 2),
  '9G2.2': linha('M10 35c8 4 20 4 28-1', 2.6, 'br') + linha('M23 13l-9 22M25 13l9 18', 3.4) + linha('M18 25h12', 2.4) + bola(24, 11, 4, 'am') + forma('M31.5 28l4-1.5 1.5 8z', 'co', 1.8),
  // Estatística
  '9E2.4': `<g transform="rotate(-9 24 22.5)">${forma('M15 10h18a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z')}${[[17.5, 16], [30.5, 16], [24, 22.5], [17.5, 29], [30.5, 29]].map(([x, y]) => ponto(x, y, 2.6)).join('')}</g>`,
  '9E1.2': forma('M12 35V24h6.5v11z', 'ci', 2.2) + forma('M20.8 35V10h6.5v25z', 'co', 2.2) + forma('M29.5 35V17H36v18z', 've', 2.2) + linha('M8 35.5h32', 2.8),
  '9E2.1': linha(eixos) + linha('M15 29l7-8 6 4 9-13', 3) + bola(15, 29, 2.8, 'co', 2) + bola(22, 21, 2.8, 'co', 2) + bola(28, 25, 2.8, 'co', 2) + bola(36, 13, 2.8, 'co', 2),
  '9E1.5': forma('M24 27l6 10H18z', 'ro') + linha('M8 26h32', 3.2) + bola(14, 20.5, 4, 'ci') + bola(22, 20.5, 4, 'ci') + bola(22, 12, 4, 'ci') + bola(38, 20.5, 4, 'co'),
  '9E1.4': linha('M9 11v23M39 11v23M14 22.5h20M18 18l-5 4.5 5 4.5M30 18l5 4.5-5 4.5', 3),
  '9E1.1': bola(14, 17, 4.5, 'ci') + bola(34, 17, 4.5, 'co') + forma('M7 34c0-7 3-10 7-10s7 3 7 10zM27 34c0-7 3-10 7-10s7 3 7 10z') + bola(24, 14, 5.5, 'ro') + forma('M15.5 37c0-9 3.5-13 8.5-13s8.5 4 8.5 13z'),
  '9E1.3': lupa + txt(22, 27, '?', 18),
  '9E2.3': forma('M13 10h22a2 2 0 0 1 2 2v24a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z') + forma('M19 7h10v6H19z', 'co', 2) + linha('M15 19l2 2 3-4M15 26l2 2 3-4M15 33l2 2 3-4', 2.2, 've') + linha('M24.5 19.5h8M24.5 26.5h8M24.5 33.5h8', 2.2),
  '9E2.2': balao + forma('M14 27v-6h5v6z', 'ci', 1.8) + forma('M21.5 27V13h5v14z', 'co', 1.8) + forma('M29 27v-9h5v9z', 've', 1.8)
};

export const CODIGOS_COM_SIMBOLO = Object.keys(SIMBOLOS);

// Código sem desenho (habilidade nova): azulejo com "?", e o teste acusa a falta.
export function simboloHabilidade(codigo, classe = '') {
  const area = /^9[NAGME]/.test(codigo) ? codigo[1].toLowerCase() : 'n';
  return afinar(`<svg class="simbolo ${classe}" viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="5.5" width="42" height="41" rx="12" fill="${K}"/><rect class="simbolo__fundo" x="3" y="2" width="42" height="41" rx="12" fill="var(--area-${area})" stroke="${K}" stroke-width="2.4"/><path d="M7.5 12.5a7 7 0 0 1 5.5-6" fill="none" stroke="${COR.br}" stroke-width="2.2" stroke-linecap="round" stroke-opacity=".85"/>${SIMBOLOS[codigo] || txt(24, 31.5, '?', 26)}</svg>`);
}

// Símbolo, nome curto e código: o começo de cada linha em Lições, Colinhas e Treino relâmpago.
export const cabecaHabilidade = (codigo, titulo) => `<span class="hab-cabeca">${simboloHabilidade(codigo)}
  <span class="hab-cabeca__texto"><span class="hab-cabeca__nome">${esc(nomeCurto(codigo, titulo))}</span><small>${esc(codigo)}</small></span></span>`;

const SELO = {
  ouro: ['am', `<path d="m12 5.5 2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="${K}"/>`],
  feito: ['ve', `<path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="${K}" stroke-width="3" ${JUNTA}/>`],
  pratica: ['br', `<path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="${COR.ro}"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="${COR.ro}" stroke-width="2"/>`],
  fechada: ['br', `<path d="M9 11V9a3 3 0 0 1 6 0v2" fill="none" stroke="${K}" stroke-width="2"/><rect x="7" y="11" width="10" height="7" rx="1.5" fill="${K}"/>`]
};

// Selo no canto do símbolo na trilha: estrela (medalha de ouro), certo (dominada), meia volta (em prática), cadeado (fechada).
export function seloDoEstado(estado) {
  if (!SELO[estado]) return '';
  const [cor, desenho] = SELO[estado];
  return afinar(`<svg class="no__selo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.8" fill="${COR[cor]}" stroke="${K}" stroke-width="2.2"/>${desenho}</svg>`);
}
