// Ícones ilustrados do app — Opção B v3 (Cartoon Moderno, traço fino, 48 x 48).
// Hierarquia clara entre silhueta externa (1.85), traço interno (1.3–1.5), brilhos leves e sombras suaves.
// Mantém exatamente a mesma API exportada e compatibilidade com os tokens --ic-* e traco-fino.js.
import { afinar } from './traco-fino.js';

export const COR = {
  am: 'var(--ic-amarelo)', ci: 'var(--ic-ciano)', ro: 'var(--ic-roxo)', la: 'var(--ic-laranja)', ve: 'var(--ic-verde)',
  co: 'var(--ic-coral)', br: 'var(--ic-branco)', cz: 'var(--ic-cinza)', mo: 'var(--ic-moeda-2)', '': 'var(--ic-contorno)'
};

const TRACO = 'stroke="var(--ic-contorno)" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"';

export const forma = (d, cor, w = 1.85) =>
  `<path d="${d}" fill="${COR[cor]}" stroke="var(--ic-contorno)" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const sombra = (d, forca = 0.14) =>
  `<path d="${d}" fill="var(--ic-contorno)" fill-opacity="${forca}"/>`;
export const risco = (d, cor = '', largura = 1.85) =>
  `<path d="${d}" fill="none" stroke="${COR[cor]}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const brilho = (d, largura = 1.55, forca = 0.85) =>
  `<path d="${d}" fill="none" stroke="var(--ic-branco)" stroke-opacity="${forca}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const bola = (x, y, raio, cor, largura = 1.75) =>
  `<circle cx="${x}" cy="${y}" r="${raio}" fill="${COR[cor]}" stroke="var(--ic-contorno)" stroke-width="${largura}"/>`;
export const caixa = (x, y, l, a, cor, canto = 4, extra = '') =>
  `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${canto}" fill="${COR[cor]}" ${TRACO} ${extra}/>`;

const ponto = (x, y, r, cor = 'br', op = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${COR[cor]}" fill-opacity="${op}"/>`;
const letra = (x, y, texto, tamanho, cor) =>
  `<text x="${x}" y="${y}" font-size="${tamanho}" style="font-family:var(--fonte-titulo);font-weight:var(--peso-titulo)" text-anchor="middle" fill="${COR[cor]}">${texto}</text>`;

export function estrela(x, y, raio, cor, largura = 1.55) {
  const pontos = Array.from({ length: 10 }, (_, i) => {
    const angulo = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? raio * 0.48 : raio;
    return `${(x + r * Math.cos(angulo)).toFixed(1)} ${(y + r * Math.sin(angulo)).toFixed(1)}`;
  });
  return `<path d="M${pontos.join('L')}Z" fill="${COR[cor]}" stroke="var(--ic-contorno)" stroke-width="${largura}" stroke-linejoin="round"/>`;
}

const DESENHOS = {
  erros:
    caixa(7, 5, 27, 36, 'br', 5) +
    `<path d="M12 6a4 4 0 0 0-4 4v26a4 4 0 0 0 4 4h2V6z" fill="${COR.ci}"/>` +
    sombra('M27 6h3a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4h-6.5c2.5-6.5 3.8-20 3.5-34z', 0.08) +
    risco('M14 5.5v35', '', 1.45) +
    risco('M19 14h9.5M19 20.5h7M19 27h4', 'cz', 2.2) +
    `<circle cx="34" cy="33" r="11.6" fill="${COR.br}"/>` +
    bola(34, 33, 10, 'co', 1.85) +
    sombra('M42.2 27.3a10 10 0 0 1-14.6 13c6.4 0 12.7-5 14.6-13z', 0.16) +
    risco('M30.5 29.5l7 7M37.5 29.5l-7 7', 'br', 2.6) +
    ponto(29, 27.5, 1.3),

  contas:
    caixa(5, 5, 18, 18, 'am', 5) + caixa(25, 5, 18, 18, 'ci', 5) + caixa(5, 25, 18, 18, 'co', 5) + caixa(25, 25, 18, 18, 've', 5) +
    risco('M14 9.5v9M9.5 14h9M29.5 14h9M10.8 30.8l6.4 6.4M17.2 30.8l-6.4 6.4M29.5 34h9M34 29.8v.1M34 38.2v.1', '', 2.4),

  raio:
    forma('M29 3.5L9.5 26.5H21L16.5 44.5 38.5 19.5H27.2z', 'am', 1.9) +
    sombra('M37.4 20.2L17.8 42.5l3-11.5 10.2-10.8h-5l2.5-3.2z', 0.15) +
    brilho('M24.8 11.2L15.4 22.8', 1.7, 0.9) +
    risco('M5.5 13h4.2M4 19.8h3.2M39 33.5h4.5M37 39.8h3.2', 'la', 2.1),

  jogo:
    risco('M24 14v-3.5c0-2.4 3.8-2.4 3.8-4.8', '', 1.85) +
    forma('M15 14h18c6.8 0 11 5.5 11.8 14 .5 6-2 10.5-6.2 10.5-4 0-5.8-5.2-9-5.2H18.4c-3.2 0-5 5.2-9 5.2-4.2 0-6.7-4.5-6.2-10.5C4 19.5 8.2 14 15 14z', 'ro', 1.85) +
    sombra('M6 34.5c2 3 5.5 4 8.5 1 2.2-2.2 3.2-4 6-4h7c2.8 0 3.8 1.8 6 4 3 3 6.5 2 8.5-1l-1-6c-3 2-8 1-17 1s-14 1-17-1z', 0.15) +
    `<circle cx="15" cy="24" r="6.8" fill="var(--ic-contorno)" fill-opacity="0.14"/>` +
    risco('M15 19.6v8.8M10.6 24h8.8', 'br', 2.8) +
    bola(31.2, 26.5, 2.9, 'am', 1.45) +
    bola(36.8, 21.5, 2.9, 'co', 1.45) +
    brilho('M12.5 17.5c1.5-.8 3.2-1.1 5.2-1.1H28', 1.6, 0.72),

  cartoes:
    `<g transform="rotate(-12 18 26)">${caixa(6.5, 10, 22, 30, 'ro', 5)}${brilho('M11 16v14', 1.55, 0.55)}</g>` +
    `<g transform="rotate(8 29 25)">${caixa(17.5, 7, 23.5, 32, 'br', 5)}${sombra('M34 8h2.3a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4h-9.3c5.5-8 7.5-19 7-30z', 0.08)}${estrela(29.2, 22.8, 8.2, 'am', 1.55)}${ponto(23, 13, 1.5, 'ci', 0.95)}${risco('M23 33.5h12', 'cz', 1.8)}</g>`,

  alvo:
    risco('M13 36.5l-3 6.5M33 36.5l3 6.5', '', 2.3) +
    bola(23, 23.5, 17.5, 'br', 1.85) +
    bola(23, 23.5, 12, 'co', 1.6) +
    bola(23, 23.5, 6, 'am', 1.5) +
    ponto(23, 23.5, 2.1, 'br', 0.92) +
    sombra('M39.5 21a17.5 17.5 0 0 1-28.2 16c13.5 1.5 23.5-8.5 25-22.5 1.5 1.8 2.7 4 3.2 6.5z', 0.1) +
    risco('M23 23.5L39.5 7', '', 2.2) +
    forma('M35 11l1.2-5.5 4.3-2.5 1 4.5 4.5 1-2.5 4.3-5.5 1.2z', 'am', 1.55) +
    ponto(13.5, 14, 1.9, 'br', 0.9),

  lab:
    forma('M18 9h12v9l10 17.5A6 6 0 0 1 34.8 44H13.2A6 6 0 0 1 8 35.5L18 18V9z', 'br', 1.85) +
    `<path d="M13.6 26.8c2.8-1.4 5.8 1.4 9 0s6.2-1.4 11.8 0l5.4 9.4A4.7 4.7 0 0 1 35.6 42.7H12.4a4.7 4.7 0 0 1-4.2-6.5l5.4-9.4z" fill="${COR.ve}"/>` +
    sombra('M28 26.5c2.2 0 4.4.3 6.4.3l5.4 9.4a4.7 4.7 0 0 1-4.2 6.5H25.8c4.4-3 5-9.5 2.2-16.2z', 0.15) +
    risco('M13.6 26.8c2.8-1.4 5.8 1.4 9 0s6.2-1.4 11.8 0', '', 1.45) +
    caixa(15, 4.5, 18, 6, 'ci', 3) +
    ponto(18.8, 34.8, 2.5, 'br', 0.78) +
    ponto(27.2, 32.8, 1.9, 'br', 0.95) +
    ponto(24, 38.6, 1.3, 'br', 0.65) +
    bola(35.5, 14, 3.1, 've', 1.55) +
    bola(40.5, 7.5, 2.1, 'am', 1.45) +
    brilho('M21.5 13v5.5l-3.5 6', 1.65, 0.92),

  licoes:
    forma('M4 13.5c7-3.5 14-2.5 20 1.5 6-4 13-5 20-1.5v25c-7-2.8-14-1.8-20 2-6-3.8-13-4.8-20-2v-25z', 'ci', 1.85) +
    forma('M8.5 10c5.5-1.8 11-.6 15.5 3 4.5-3.6 10-4.8 15.5-3v24c-5.5-1.8-11-.6-15.5 3-4.5-3.6-10-4.8-15.5-3V10z', 'br', 1.75) +
    sombra('M24 13c2-1.8 4.2-2.8 6.5-3.2-1.5 7.5-1.5 16.5 0 24-2.3.5-4.5 1.5-6.5 3.2z', 0.08) +
    risco('M24 13v24', '', 1.4) +
    risco('M12.5 17.5h7.2M12.5 23h7.2M12.5 28.5h5.2M28.5 25h7M28.5 30h4.5', 'cz', 1.9) +
    forma('M30 6.5h7v14l-3.5-3.2L30 20.5z', 'co', 1.65) +
    brilho('M32 9.5v5', 1.35, 0.72),

  colinhas:
    `<g transform="rotate(7 26 26)">${caixa(12, 11, 28, 30, 'ci', 4.5)}</g>` +
    `<g transform="rotate(-5 22 25)">${forma('M8 9h28v21.5L26.5 40H8z', 'am', 1.8)}${forma('M36 30.5h-9.5V40z', 'mo', 1.6)}${risco('M14 19h16M14 25.5h16M14 32h8', '', 1.6)}${brilho('M12 13.5h9', 1.55, 0.8)}</g>` +
    bola(22, 8.5, 4.5, 'co', 1.7) +
    ponto(20.5, 7, 1.2, 'br', 0.95),

  explicar:
    forma('M7 5h21.5l8.5 8.5V43H7z', 'br', 1.85) +
    forma('M28.5 5l8.5 8.5h-8.5z', 'cz', 1.5) +
    sombra('M29 14.5h6.7V41.7h-7.2c3-7.5 3.4-18.5.5-27.2z', 0.08) +
    risco('M12.5 16h11M12.5 22.5h9M12.5 29h6', 'ci', 2.2) +
    forma('M18 39.5l3.2-9.5L37.5 13.7l6 6L27.2 36z', 'am', 1.7) +
    forma('M37.5 13.7l2.5-2.5a2.6 2.6 0 0 1 3.7 0l2.3 2.3a2.6 2.6 0 0 1 0 3.7l-2.5 2.5z', 'co', 1.6) +
    forma('M18 39.5l3.2-9.5 6 6z', 'br', 1.55) +
    forma('M18 39.5l1.4-4.2 2.8 2.8z', '', 1.3) +
    brilho('M24.8 29.2l11-11', 1.45, 0.85),

  glossario:
    forma('M9 9a6 6 0 0 1 6-6h24v34H15a6 6 0 0 0-6 6z', 'ro', 1.85) +
    forma('M9 43a5.5 5.5 0 0 1 5.5-5.5H39V44H14.5C11.5 44 9 43.5 9 43z', 'br', 1.7) +
    `<path d="M15 4a5 5 0 0 0-5 5v27.8A6 6 0 0 1 15 35.7h1V4z" fill="var(--ic-contorno)" fill-opacity="0.16"/>` +
    sombra('M32 4h6v32h-8.5c2.8-8.8 3.5-20.4 2.5-32z', 0.12) +
    risco('M16 4v32.5', '', 1.45) +
    letra(27.5, 26.5, 'Aa', 16, 'br') +
    brilho('M20 8.5h10', 1.5, 0.7),

  tabelas:
    caixa(4.5, 7, 39, 34, 'br', 5) +
    `<path d="M5.5 17v-5a4 4 0 0 1 4-4h29a4 4 0 0 1 4 4v5z" fill="${COR.ve}"/>` +
    `<rect x="5.5" y="25" width="11.5" height="8" fill="${COR.ci}" fill-opacity=".65"/>` +
    `<rect x="30" y="25" width="12.5" height="8" fill="${COR.am}"/>` +
    brilho('M9.5 12h10', 1.5, 0.72) +
    risco('M5.2 17h37.6M5.2 25h37.6M5.2 33h37.6M17 17v23.5M30 17v23.5', '', 1.4) +
    caixa(4.5, 7, 39, 34, 'br', 5, 'fill-opacity="0"'),

  extras:
    risco('M18 11V7.5a6 6 0 0 1 12 0V11', '', 2.3) +
    forma('M9.5 20.5C9.5 13 15 9.5 24 9.5s14.5 3.5 14.5 11v19A4.5 4.5 0 0 1 34 44H14a4.5 4.5 0 0 1-4.5-4.5z', 'la', 1.85) +
    sombra('M31 11c5 2 6.5 5 6.5 9.5v19A3.5 3.5 0 0 1 34 43h-7c6.5-8 7.5-21 4-32z', 0.13) +
    forma('M4.5 28h5v11.5h-2a3 3 0 0 1-3-3zM38.5 28h5v8.5a3 3 0 0 1-3 3h-2z', 'co', 1.65) +
    caixa(15, 27, 18, 13, 'am', 4) +
    risco('M15.5 32.5h17M24 31v4.5', '', 1.5) +
    estrela(24, 19.5, 4.8, 'br', 1.4) +
    brilho('M14 19c.6-3.2 3-5.2 6.5-5.6', 1.55, 0.8),

  inicio:
    forma('M9 22v18.5a3.5 3.5 0 0 0 3.5 3.5h23a3.5 3.5 0 0 0 3.5-3.5V22z', 'br', 1.85) +
    sombra('M31 22h7v18.5a2.5 2.5 0 0 1-2.5 2.5H30c2-6 2-14 1-21z', 0.09) +
    forma('M24 4.5L3.5 22.5l4.2 4.3L24 12.5l16.3 14.3 4.2-4.3z', 'co', 1.85) +
    forma('M18.5 44V31a5.5 5.5 0 0 1 11 0v13z', 'ro', 1.75) +
    ponto(26.5, 37.5, 1.6, 'am', 1) +
    brilho('M22.5 8.8L9.5 20', 1.6, 0.85),

  mapa:
    forma('M4 11.5l13-5v30.5l-13 5z', 'ci', 1.85) +
    forma('M17 6.5l14 5v30.5l-14-5z', 've', 1.85) +
    forma('M31 11.5l13-5v30.5l-13 5z', 'ci', 1.85) +
    sombra('M17 6.5l14 5v30.5l-14-5z', 0.1) +
    `<path d="M9.5 32.5c5-.8 5.5-7.5 11.5-7.5s6-5.5 11.5-7.5" fill="none" stroke="${COR.br}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3.5 3.4"/>` +
    bola(9.5, 32.5, 3.3, 'co', 1.6) +
    estrela(35.5, 16, 6.8, 'am', 1.55),

  perfil:
    forma('M6.5 44.5c0-8.8 6.5-14 17.5-14s17.5 5.2 17.5 14z', 'br', 1.85) +
    sombra('M33.5 33c4.8 2 6.8 6 7 10.5h-9c2-4 3-7 2-10.5z', 0.1) +
    caixa(4.2, 15, 5.6, 9.5, 'ro', 2.8) +
    caixa(38.2, 15, 5.6, 9.5, 'ro', 2.8) +
    bola(24, 19.5, 14.5, 'br', 1.85) +
    `<rect x="13" y="12.2" width="22" height="15" rx="7.5" fill="var(--mini-noite-1)" stroke="var(--ic-contorno)" stroke-width="1.65"/>` +
    brilho('M17.5 17.2a4.8 4.8 0 0 1 5-2.8', 1.65, 0.92) +
    ponto(16.2, 20.4, 1.1, 'br', 0.8) +
    estrela(30, 21.2, 3, 'ci', 0) +
    caixa(18.5, 36.8, 11, 5.8, 'am', 2.5),

  loja:
    risco('M16 21v-7.5a8 8 0 0 1 16 0V21', '', 2.3) +
    forma('M8.5 17h31l-2.8 24a3.5 3.5 0 0 1-3.5 3H14.8a3.5 3.5 0 0 1-3.5-3z', 'am', 1.85) +
    sombra('M31.5 17h7l-2.6 23a3 3 0 0 1-3 2.8h-6.5c4-7.5 5.2-16.8 5.1-25.8z', 0.13) +
    estrela(24, 31.5, 7.2, 'br', 1.5) +
    brilho('M13.5 21.5l-1 11', 1.6, 0.85),

  celular:
    caixa(11.5, 3, 25, 42, 'ro', 6.5) +
    sombra('M31 4c2.6 0 4.5 1.8 4.5 4.8v30c0 3.3-2.3 4.9-5.2 4.9h-4.8c5.3-9.8 6.5-26.6 5.5-39.7z', 0.15) +
    caixa(15.5, 9, 17, 27, 'ci', 3) +
    forma('M24 14.5v11.5M19 22l5 5 5-5', 'ci', 1.7) +
    risco('M21.5 40.5h5', 'br', 2) +
    brilho('M15 7.5h4', 1.4, 0.72),

  chefao:
    forma('M24 3.5l17 6v12.5c0 12-7.8 18.8-17 22.8C14.8 40.8 7 34 7 22V9.5z', 'co', 1.85) +
    sombra('M24 4l16 5.5v12.5c0 11.2-7.2 17.8-16 21.6z', 0.14) +
    forma('M13 19.5l5.2 4 5.8-8.8 5.8 8.8 5.2-4-2 13.5H15z', 'am', 1.65) +
    brilho('M11.5 12.2l8.5-2.8', 1.55, 0.85) +
    ponto(24, 28, 2.1, 'br', 0.95),

  olimpiada: // medalha com fita
    forma('M12 3.5h9l6.5 16-7.5 4z', 'ci', 1.7) + forma('M36 3.5h-9l-6.5 16 7.5 4z', 'co', 1.7) +
    bola(24, 31, 13, 'am', 1.85) + bola(24, 31, 9, 'br', 1.4) + estrela(24, 31.3, 6.6, 'la', 1.4) + brilho('M14.6 27.5c1.2-2.6 3-4.4 5.6-5.4', 1.6, 0.8),

  obmep: // lâmpada: ideia para resolver
    forma('M24 4.5c-8.3 0-14 6-14 13.4 0 5.4 2.9 8.6 5.5 11.6 1.4 1.7 2 3.2 2 5h13c0-1.8.6-3.3 2-5 2.6-3 5.5-6.2 5.5-11.6 0-7.4-5.7-13.4-14-13.4z', 'am', 1.85) +
    caixa(17.5, 34.5, 13, 8.5, 'ci', 3) + risco('M18 38.7h12', '', 1.4) + risco('M19 19.5l5 5 5-5M24 24.5V34', 'la', 2.1) + brilho('M14.4 16.5c.6-3.5 2.8-6 6-7', 1.7, 0.9),

  olitef: // moeda e broto: dinheiro que cresce
    forma('M24 23c0-8-5-12-14-12 0 8 5 12 14 12z', 've', 1.7) + forma('M24 18.5c0-7.5 5-12 14.5-12.5 0 8-5 12.5-14.5 12.5z', 've', 1.7) + risco('M24 17.5V28', '', 1.85) +
    bola(24, 35.5, 9.3, 'am', 1.85) + bola(24, 35.5, 6, 'mo', 1.3) + risco('M24 32.4v6.2', '', 1.9) + brilho('M17.6 33c.7-1.9 2-3.2 3.8-3.9', 1.4, 0.8)
};

export const NOMES_ILUSTRADOS = Object.keys(DESENHOS);

export const quadro = (corpo, classe = '') => `<svg class="ilustra ${classe}" viewBox="0 0 48 48" aria-hidden="true">${afinar(corpo)}</svg>`;

export function iconeIlustrado(nome, classe = '') {
  return quadro(DESENHOS[nome] || DESENHOS.extras, classe);
}
