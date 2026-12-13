// Desenhos das cartas colecionáveis (F7.6): um emblema por pessoa, ligado ao que ela fez (sem rosto, decisão do professor).
// Usam currentColor, como o álbum, e servem nos três visuais. A carta pode trocar o desenho por uma imagem (campo `imagem`).

const T = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor" opacity="0.2"';
const txt = (x, y, s, t) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="currentColor" font-weight="700">${t}</text>`;

const EMBLEMAS = {
  // triângulo retângulo com os quadrados dos lados
  pitagoras: `<path d="M24 40h16V24Z" ${F}/><path d="M24 40h16V24Z" ${T}/><path d="M24 40v16h16V40M40 24h16v16H40M24 40L8 24 24 8 40 24" ${T}/>`,
  // duas circunferências que se cortam: a 1ª construção de "Os Elementos"
  euclides: `<circle cx="25" cy="34" r="14" ${F}/><circle cx="25" cy="34" r="14" ${T}/><circle cx="39" cy="34" r="14" ${T}/><path d="M25 34h14M32 22l-7 12 14 0Z" ${T}/>`,
  // astrolábio
  hipatia: `<circle cx="32" cy="34" r="18" ${F}/><circle cx="32" cy="34" r="18" ${T}/><circle cx="32" cy="34" r="10" ${T}/><path d="M32 8v8M14 34h36M32 16v36" ${T}/>`,
  // balança equilibrada: a equação
  alkhwarizmi: `<path d="M32 12v38M20 52h24M12 20h40M12 20l-6 14h12ZM52 20l-6 14h12Z" ${T}/><path d="M6 34h12l-6-14ZM46 34h12l-6-14Z" ${F}/>`,
  // parábola com o eixo de simetria
  bhaskara: `<path d="M10 52h44M32 10v44" ${T} opacity="0.5"/><path d="M14 14c6 44 30 44 36 0" ${T}/><circle cx="32" cy="46" r="3.5" fill="currentColor"/>`,
  // a letra pi e f(x)
  euler: `<rect x="10" y="12" width="44" height="40" rx="8" ${F}/>${txt(32, 38, 26, 'π')}${txt(32, 50, 10, 'f(x)')}`,
  // a soma dos pares 1 + 100
  gauss: `<path d="M14 26c0-12 36-12 36 0" ${T}/><path d="M20 34c0-8 24-8 24 0" ${T}/>${txt(16, 46, 11, '1')}${txt(48, 46, 11, '100')}${txt(32, 58, 9, '5050')}`,
  // cartão perfurado da máquina de calcular
  ada: `<path d="M14 12h30l8 8v32H14Z" ${F}/><path d="M14 12h30l8 8v32H14Z" ${T}/><g fill="currentColor"><rect x="20" y="22" width="4" height="7" rx="1"/><rect x="30" y="22" width="4" height="7" rx="1"/><rect x="25" y="33" width="4" height="7" rx="1"/><rect x="40" y="33" width="4" height="7" rx="1"/><rect x="20" y="43" width="4" height="5" rx="1"/><rect x="35" y="43" width="4" height="5" rx="1"/></g>`,
  // livro aberto ("O Homem que Calculava")
  malbatahan: `<path d="M32 18c-6-5-14-6-22-5v36c8-1 16 0 22 5 6-5 14-6 22-5V13c-8-1-16 0-22 5Z" ${F}/><path d="M32 18c-6-5-14-6-22-5v36c8-1 16 0 22 5 6-5 14-6 22-5V13c-8-1-16 0-22 5ZM32 18v36" ${T}/>${txt(21, 36, 10, '35')}`,
  // pião girando (o "pião de Kovalevskaya")
  kovalevskaya: `<path d="M32 54L16 30h32Z" ${F}/><path d="M32 54L16 30h32ZM16 30c0-8 32-8 32 0M32 22V10" ${T}/><path d="M24 12c-6 2-6 6 0 8M40 12c6 2 6 6 0 8" ${T} opacity="0.6"/>`,
  // figura simétrica com o eixo de espelho
  noether: `<path d="M32 12L48 26 42 50H22L16 26Z" ${F}/><path d="M32 12L48 26 42 50H22L16 26Z" ${T}/><path d="M32 8v48" ${T} stroke-dasharray="3 4"/>`,
  // capelo de formatura (doutorado)
  gomide: `<path d="M8 26L32 16l24 10-24 10Z" ${F}/><path d="M8 26L32 16l24 10-24 10ZM18 30v12c8 6 20 6 28 0V30M54 27v14" ${T}/><circle cx="54" cy="44" r="2.5" fill="currentColor"/>`,
  // Terra, órbita e Lua
  katherine: `<ellipse cx="32" cy="34" rx="24" ry="12" ${T} stroke-dasharray="4 4"/><circle cx="22" cy="34" r="8" ${F}/><circle cx="22" cy="34" r="8" ${T}/><circle cx="50" cy="26" r="4.5" fill="currentColor"/>`,
  // superfície em forma de rosca com uma curva fechada
  mirzakhani: `<ellipse cx="32" cy="34" rx="24" ry="14" ${F}/><ellipse cx="32" cy="34" rx="24" ry="14" ${T}/><path d="M22 34c4 4 16 4 20 0M24 35c4-3 12-3 16 0" ${T}/><path d="M32 20c-5 4-5 24 0 28" ${T} stroke-dasharray="3 3"/>`,
  // medalha
  avila: `<path d="M22 8l6 16M42 8l-6 16" ${T}/><circle cx="32" cy="38" r="15" ${F}/><circle cx="32" cy="38" r="15" ${T}/><path d="M32 30l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6Z" fill="currentColor"/>`
};

const BLOQUEADA = `<rect x="14" y="12" width="36" height="40" rx="7" ${F}/><rect x="14" y="12" width="36" height="40" rx="7" ${T}/>${txt(32, 41, 22, '?')}`;

const escAttr = (s) => String(s).replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' }[c]));

// Desenho da carta: a imagem do professor (se houver), o emblema dela ou o "?" de carta bloqueada.
export function desenhoCarta(carta, ganha, tamanho = 56) {
  if (ganha && carta.imagem) {
    return `<img src="${escAttr(carta.imagem)}" alt="" width="${tamanho}" height="${tamanho}" class="carta__imagem">`;
  }
  const corpo = ganha ? (EMBLEMAS[carta.emblema] || BLOQUEADA) : BLOQUEADA;
  return `<svg viewBox="0 0 64 64" width="${tamanho}" height="${tamanho}" aria-hidden="true">${corpo}</svg>`;
}

export const EMBLEMAS_DISPONIVEIS = Object.keys(EMBLEMAS);
