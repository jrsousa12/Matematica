// Ícones ilustrados do app (U1 da beleza uniforme, 27/12/2026): a única família de ícones grandes.
// Quadro de 48 x 48, contorno grosso, luz do alto à esquerda (cor, sombra embaixo à direita, brilho em cima).
// Usados na barra de baixo, em Praticar, Estudar, Perfil e nos stories (js/ui/stories-icones.js traz os que só eles usam).
import { afinar } from './traco-fino.js';

export const COR = {
  am: 'var(--ic-amarelo)', ci: 'var(--ic-ciano)', ro: 'var(--ic-roxo)', la: 'var(--ic-laranja)', ve: 'var(--ic-verde)',
  co: 'var(--ic-coral)', br: 'var(--ic-branco)', cz: 'var(--ic-cinza)', mo: 'var(--ic-moeda-2)', '': 'var(--ic-contorno)'
};
const TRACO = 'stroke="var(--ic-contorno)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

export const forma = (d, cor) => `<path d="${d}" fill="${COR[cor]}" ${TRACO}/>`;
export const sombra = (d, forca = 0.2) => `<path d="${d}" fill="var(--ic-contorno)" fill-opacity="${forca}"/>`;
export const risco = (d, cor = '', largura = 2.4) =>
  `<path d="${d}" fill="none" stroke="${COR[cor]}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const brilho = (d, largura = 2, forca = 0.75) =>
  `<path d="${d}" fill="none" stroke="var(--ic-branco)" stroke-opacity="${forca}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const bola = (x, y, raio, cor, largura = 2.4) =>
  `<circle cx="${x}" cy="${y}" r="${raio}" fill="${COR[cor]}" stroke="var(--ic-contorno)" stroke-width="${largura}"/>`;
export const caixa = (x, y, l, a, cor, canto = 3, extra = '') =>
  `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${canto}" fill="${COR[cor]}" ${TRACO} ${extra}/>`;
const letra = (x, y, texto, tamanho, cor) =>
  `<text x="${x}" y="${y}" font-size="${tamanho}" style="font-family:var(--fonte-titulo);font-weight:var(--peso-titulo)" text-anchor="middle" fill="${COR[cor]}">${texto}</text>`;
export function estrela(x, y, raio, cor, largura = 2) {
  const pontos = Array.from({ length: 10 }, (_, i) => {
    const angulo = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? raio * 0.5 : raio;
    return `${(x + r * Math.cos(angulo)).toFixed(1)} ${(y + r * Math.sin(angulo)).toFixed(1)}`;
  });
  return `<path d="M${pontos.join('L')}Z" fill="${COR[cor]}" stroke="var(--ic-contorno)" stroke-width="${largura}" stroke-linejoin="round"/>`;
}

const DESENHOS = {
  erros: caixa(8, 6, 27, 36, 'br', 4) + sombra('M29 7h2a4 4 0 0 1 4 4v27a4 4 0 0 1-4 4h-6c3-8 5-20 4-35z', 0.1) + caixa(8, 6, 6, 36, 'ci', 3)
    + risco('M19 15h11M19 21h7', 'cz', 2.6) + bola(33, 32, 10, 'co') + sombra('M41 28a10 10 0 0 1-15 11c7 0 13-4 15-11z') + risco('M29.5 28.5l7 7M36.5 28.5l-7 7', 'br', 3.4)
    + brilho('M26 28a8 8 0 0 1 3-3', 1.8),
  raio: forma('M28 3L9 27h11l-4 18 23-26H27z', 'am') + sombra('M39 19L16 45l3-13 12-11h-6l2-2z', 0.18) + brilho('M25 9L15 23', 2.2, 0.9) + risco('M6 12h5M4 19h4M38 34h6M36 40h4', 'la', 2.6),
  jogo: forma('M15 14h18c7 0 11 6 12 15 .6 6-2 10-6 10-5 0-6-6-9-6H18c-3 0-4 6-9 6-4 0-6.6-4-6-10 1-9 5-15 12-15z', 'ro')
    + sombra('M45 29c.6 6-2 10-6 10-5 0-6-6-9-6H18c-3 0-4 6-9 6-2 0-4-1-5-3 8 1 7-7 13-7h16c6 0 9-1 11-7z')
    + brilho('M10 19c1-1.5 3-2 5-2h13') + risco('M15 20v8M11 24h8', 'br', 3.6) + bola(31, 26, 2.7, 'am', 1.6) + bola(36, 21.5, 2.7, 'co', 1.6) + risco('M24 14V9c0-3 4-2 4-5', '', 2.2),
  cartoes: `<g transform="rotate(-13 18 26)">${caixa(7, 11, 22, 30, 'ro', 4)}${brilho('M11 16v18', 1.8, 0.5)}</g><g transform="rotate(9 29 25)">${caixa(17, 7, 23, 32, 'br', 4)}${sombra('M34 8h2a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4h-9c6-9 8-20 7-31z', 0.1)}${estrela(28.5, 22, 8, 'am')}</g>`,
  alvo: sombra('M8 42h30l-3 3H12z', 0.2) + risco('M14 37l-4 7M32 37l4 7', '', 3) + bola(23, 23, 18, 'br') + bola(23, 23, 11.5, 'co') + bola(23, 23, 5, 'br', 2)
    + sombra('M41 23a18 18 0 0 1-30 13.5C26 40 36 32 36 11a18 18 0 0 1 5 12z', 0.16) + risco('M23 23L40 6', '', 3) + forma('M36 10l1-6 4-3 1 5 5 1-4 4z', 'am') + brilho('M10 16a15 15 0 0 1 6-6', 2),
  lab: forma('M18 5h12M20 5v13L8 37c-2 4 0 7 4 7h24c4 0 6-3 4-7L28 18V5z', 'br') + `<path d="M15 28h18l6 10c1 3 0 5-3 5H12c-3 0-4-2-3-5z" fill="${COR.ve}"/>`
    + sombra('M30 28h3l6 10c1 3 0 5-3 5H22c8-2 10-8 8-15z', 0.2) + risco('M14 28.5h20', '', 2) + risco('M18 5h12M20 5v13L8 37c-2 4 0 7 4 7h24c4 0 6-3 4-7L28 18V5')
    + bola(18, 36, 2.5, 'br', 0) + bola(25, 33, 1.8, 'br', 0) + bola(27, 39, 1.4, 'br', 0) + bola(35, 13, 3, 'ci', 2) + bola(40, 6, 2, 'am', 1.8) + brilho('M23 9v9l-4 6', 1.8, 0.9),
  licoes: forma('M4 12c7-4 14-3 20 1 6-4 13-5 20-1v27c-7-3-14-2-20 2-6-4-13-5-20-2z', 'ci') + forma('M8 9c6-2 12-1 16 3 4-4 10-5 16-3v25c-6-2-12-1-16 3-4-4-10-5-16-3z', 'br')
    + sombra('M24 12c2-2 4-3 6-3.5-2 8-2 18 0 25-2 .6-4 1.8-6 3.5z', 0.14) + risco('M24 12v25', '', 2)
    + risco('M12 16c3-.6 6 0 8 1.5M12 22c3-.6 6 0 8 1.5M12 28c3-.6 6 0 8 1.5M36 24c-3-.6-6 0-8 1.5', 'cz', 2.4) + forma('M32 6h6v13l-3-3-3 3z', 'co'),
  colinhas: `<g transform="rotate(7 26 26)">${caixa(12, 11, 28, 30, 'ci', 3)}</g><g transform="rotate(-5 22 25)">${forma('M8 9h28v22l-9 9H8z', 'am')}${forma('M36 31h-9v9z', 'mo')}${risco('M14 19h16M14 25h16M14 31h8', '', 2.4)}${brilho('M11 13h10', 1.8)}</g>` + bola(22, 8, 4.5, 'co') + brilho('M20 7a2 2 0 0 1 1.5-1.5', 1.6, 0.9),
  explicar: forma('M8 5h22l8 8v30H8z', 'br') + sombra('M30 5l8 8v30h-9c4-9 5-22 1-38z', 0.12) + risco('M14 15h12M14 22h8', 'ci', 2.8)
    + forma('M18 38l3-9 17-17 6 6-17 17z', 'am') + forma('M18 38l3-9 6 6z', 'co') + brilho('M25 28l12-12', 2),
  glossario: forma('M10 8a5 5 0 0 1 5-5h24v35H15a5 5 0 0 0-5 5z', 'ro') + forma('M10 43a5 5 0 0 1 5-5h24v7H15c-3 0-5 0-5-2z', 'br') + sombra('M33 4h6v34h-9c3-10 4-22 3-34z', 0.18)
    + risco('M16 4v33', '', 2) + letra(27.5, 27, 'Aa', 16, 'br') + brilho('M20 8h11', 1.8, 0.6),
  tabelas: caixa(4, 7, 40, 34, 'br', 4)
    + `<path d="M5.2 17V11a3 3 0 0 1 3-2.8h31.6a3 3 0 0 1 3 2.8v6z" fill="${COR.ve}"/><path d="M5.2 25h12v8h-12z" fill="${COR.ci}" fill-opacity=".55"/><path d="M30 25h12.8v8H30z" fill="${COR.am}"/>` + risco('M4 17h40M4 25h40M4 33h40M17 17v24M30 17v24', '', 2) + brilho('M9 12h12', 2) + caixa(4, 7, 40, 34, 'br', 4, 'fill-opacity="0"'),
  extras: risco('M18 10V7a6 6 0 0 1 12 0v3', '', 3) + forma('M10 20C10 13 15 9 24 9s14 4 14 11v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z', 'la')
    + sombra('M31 10c5 2 7 5 7 10v20a4 4 0 0 1-4 4h-8c7-9 8-22 5-34z') + forma('M5 28h5v12H8a3 3 0 0 1-3-3zM38 28h5v9a3 3 0 0 1-3 3h-2z', 'co') + caixa(15, 27, 18, 13, 'am', 3)
    + risco('M15 32h18M24 31v4', '', 2.2) + brilho('M14 20c0-4 3-6 7-6.5', 2) + estrela(24, 19.5, 4.5, 'br', 1.6),
  inicio: forma('M9 22v19a3 3 0 0 0 3 3h24a3 3 0 0 0 3-3V22z', 'br') + sombra('M32 22h7v19a3 3 0 0 1-3 3h-7z', 0.13) + forma('M24 4L3 23l4 4L24 12l17 15 4-4z', 'co')
    + brilho('M23 8L9 21', 1.8) + forma('M19 44V31a5 5 0 0 1 10 0v13z', 'ro') + bola(26, 37, 1, 'am', 1),
  mapa: forma('M4 11l13-5 14 5 13-5v31l-13 5-14-5-13 5z', 'ci') + sombra('M17 6l14 5v31l-14-5z', 0.16) + risco('M17 6v31M31 11v31', '', 1.8)
    + risco('M9 33c5-1 5-8 11-8s6-6 11-8', 'br', 2.8) + estrela(35, 15, 7, 'am') + bola(9, 33, 2.6, 'co', 1.8),
  perfil: forma('M7 45c0-9 6-14 17-14s17 5 17 14z', 'br') + sombra('M34 34c5 2 7 6 7 11h-9c2-4 3-7 2-11z', 0.14) + bola(24, 19, 15, 'br')
    + `<rect x="13" y="11" width="22" height="16" rx="8" fill="var(--mini-noite-1)" stroke="var(--ic-contorno)" stroke-width="2.4"/>` + brilho('M17 17a5 5 0 0 1 5-3', 2.2, 0.95)
    + estrela(30, 21, 3, 'ci', 0) + caixa(5, 15, 5, 9, 'ro', 2) + caixa(38, 15, 5, 9, 'ro', 2) + caixa(18, 37, 12, 6, 'am', 2),
  loja: forma('M8 17h32l-3 25a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z', 'am') + sombra('M32 17h8l-3 25a3 3 0 0 1-3 3h-7c4-8 5-18 5-28z') + risco('M16 22v-8a8 8 0 0 1 16 0v8', '', 3)
    + estrela(24, 32, 7, 'br'),
  celular: caixa(12, 3, 24, 42, 'ro', 6) + caixa(15.5, 9, 17, 27, 'ci', 2) + forma('M24 14v12M19 22l5 5 5-5', 'ci') + risco('M22 40.5h4', 'br', 2.4)
    + sombra('M31 4c3 0 5 2 5 5v30c0 4-3 6-6 6h-5c6-10 7-28 6-41z') + brilho('M15 8c0-1 1-2 2-2', 1.6),
  chefao: forma('M24 3l17 6v13c0 12-8 19-17 23C15 41 7 34 7 22V9z', 'co') + sombra('M24 3l17 6v13c0 12-8 19-17 23z') + forma('M13 19l5 4 6-9 6 9 5-4-2 14H15z', 'am')
    + brilho('M11 12l9-3', 2) + bola(24, 28, 2, 'br', 1.6)
};

export const NOMES_ILUSTRADOS = Object.keys(DESENHOS);

export const quadro = (corpo, classe = '') => `<svg class="ilustra ${classe}" viewBox="0 0 48 48" aria-hidden="true">${afinar(corpo)}</svg>`;

export function iconeIlustrado(nome, classe = '') {
  return quadro(DESENHOS[nome] || DESENHOS.extras, classe);
}
