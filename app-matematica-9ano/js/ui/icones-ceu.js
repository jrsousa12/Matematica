// Ícones pequenos (18 a 40 px) do visual Constelação — Opção B (Cartoon Moderno, traço fino, 24 x 24).
// Mesma família visual dos 25 ícones ilustrados v3: contorno fino, sombra suave e brilho leve.
// Mesmos nomes de js/ui/icones.js. As cores vêm dos tokens (--ic-*) e respeitam traco-fino.js.
import { afinar } from './traco-fino.js';

const C = {
  am: 'var(--ic-amarelo)', ci: 'var(--ic-ciano)', ro: 'var(--ic-roxo)', la: 'var(--ic-laranja)',
  ve: 'var(--ic-verde)', co: 'var(--ic-coral)', br: 'var(--ic-branco)', cz: 'var(--ic-cinza)',
  mo: 'var(--ic-moeda-2)', k: 'var(--ic-contorno)'
};
const L = 'stroke-linejoin="round" stroke-linecap="round"';
// Contorno 20% mais grosso que o do pacote (escolha do professor, 29/12/2026): no fundo branco os pequenos ficavam apagados.
const contorno = (w) => Number((w * 1.2).toFixed(2));
const f = (d, c, w = 1.35) => `<path d="${d}" fill="${C[c]}" stroke="${C.k}" stroke-width="${contorno(w)}" ${L}/>`;
const s = (d, o = 0.14) => `<path d="${d}" fill="${C.k}" fill-opacity="${o}"/>`;
const r = (d, c, w = 1.35) => `<path d="${d}" fill="none" stroke="${C[c]}" stroke-width="${w}" ${L}/>`;
const dois = (d, c, w = 1.9, borda = 2.2) => r(d, 'k', w + contorno(borda)) + r(d, c, w);
const b = (d, w = 1.15, o = 0.85) => `<path d="${d}" fill="none" stroke="${C.br}" stroke-opacity="${o}" stroke-width="${w}" ${L}/>`;
const o = (x, y, q, c, w = 1.35) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${C[c]}" stroke="${C.k}" stroke-width="${contorno(w)}"/>`;
const lua = 'M21.5 12A9.5 9.5 0 0 1 5.3 18.7C13 19.6 18.6 13 18.2 4.8A9.5 9.5 0 0 1 21.5 12z';

const estrelaPath = (cx, cy, R, rInt) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const rad = i % 2 ? rInt : R;
  return `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
}).join('L');

const engrenagemPath = (cx, cy, rOut, rIn, dentes = 8) => {
  const pts = [];
  const passo = (Math.PI * 2) / dentes;
  for (let i = 0; i < dentes; i++) {
    const a0 = i * passo - passo * 0.5;
    const a1 = a0 + passo * 0.2;
    const a2 = a0 + passo * 0.34;
    const a3 = a0 + passo * 0.66;
    const a4 = a0 + passo * 0.8;
    const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    pts.push(p(rIn, a1), p(rOut, a2), p(rOut, a3), p(rIn, a4));
  }
  return `M${pts.join('L')}Z`;
};

const DESENHOS = {
  cadeado:
    dois('M7.8 11.2V8a4.2 4.2 0 0 1 8.4 0v3.2', 'cz', 1.8, 2.2) +
    f('M6.2 10.5h11.6a2.2 2.2 0 0 1 2.2 2.2v6.6a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 19.3v-6.6a2.2 2.2 0 0 1 2.2-2.2z', 'am') +
    s('M16.2 11.2h1.6a1.4 1.4 0 0 1 1.4 1.4v6.6a1.4 1.4 0 0 1-1.4 1.4h-6.8c3.8-1.4 5.4-4.8 5.2-9.4z') +
    `<circle cx="12" cy="15" r="1.4" fill="${C.k}"/>` +
    r('M12 15.8v2.2', 'k', 1.5) +
    b('M6.6 13h3'),

  moeda:
    o(12, 12, 9.5, 'am') +
    s(lua, 0.16) +
    o(12, 12, 5.9, 'mo', 0) +
    `<path d="M${estrelaPath(12, 12, 4.4, 2.1)}Z" fill="${C.am}"/>` +
    b('M5.6 9.3a7.2 7.2 0 0 1 3.1-3.4'),

  estrela:
    f(`M${estrelaPath(12, 12.4, 10, 4.8)}Z`, 'am') +
    s('M12 18.2l5.8 3.2-1.3-6.6 4.9-4.5-4.3-.6c.5 4.2-1.4 7-5.1 8.5z', 0.14) +
    b('M10.8 6.8L9.3 9.7l-2.7.5'),

  chama:
    f('M12.4 2c.8 4.2 6.8 6.2 6.8 12.4A7.2 7.2 0 0 1 4.8 14.4c0-3.3 1.9-5.3 3.2-6.8.4 1.6 1.2 2.7 2.4 3 .2-3.3.4-5.7 2-8.6z', 'la') +
    s('M18.6 12.2c.4 5.2-2.4 8.5-6.6 9 3.8-1.9 5.5-5.6 4.8-10.8z', 0.15) +
    `<path d="M12.1 12.4c.5 1.8 2.9 2.9 2.9 5.2a3 3 0 0 1-6 0c0-2.1 2.4-3 3.1-5.2z" fill="${C.am}"/>` +
    b('M7.2 13.8c0-1 .3-2 .8-2.6'),

  contas:
    f('M4 2.5h7.2v8.7H2.5V4A1.5 1.5 0 0 1 4 2.5z', 'am') + f('M12.8 2.5H20A1.5 1.5 0 0 1 21.5 4v7.2h-8.7z', 'ci') +
    f('M2.5 12.8h8.7v8.7H4A1.5 1.5 0 0 1 2.5 20z', 'co') + f('M12.8 12.8h8.7V20a1.5 1.5 0 0 1-1.5 1.5h-7.2z', 've') +
    r('M7 5v4M5 7h4M15.2 7h4M5.4 15.7l3 3M8.4 15.7l-3 3M15.2 17.2h4M17.2 15v.1M17.2 19.3v.1', 'k', 1.4),

  raio:
    f('M14.4 2L4.6 13.2h5.7l-1.9 8.8 11-12.5h-5.8z', 'am') +
    s('M18.6 10.2L9.2 21l1.5-6.6 5.4-4.2h-2.5l1-1.5z', 0.14) +
    b('M12.4 5.6L7.9 11'),

  certo:
    o(12, 12, 9.5, 've') +
    s(lua, 0.15) +
    r('M7.4 12.3l3.1 3.1L16.6 9', 'br', 2.4),

  errado:
    o(12, 12, 9.5, 'co') +
    s(lua, 0.15) +
    r('M8.4 8.4l7.2 7.2M15.6 8.4l-7.2 7.2', 'br', 2.4),

  dica:
    f('M12 2a7.2 7.2 0 0 1 4.2 13v2.5H7.8V15A7.2 7.2 0 0 1 12 2z', 'am') +
    s('M16.9 5.2c2.2 3.6 1.4 7.3-.9 9.5v2.2h-3.6c2.7-2.7 5-7.2 4.5-11.7z', 0.14) +
    f('M8.5 17.5h7v2.3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z', 'cz', 1.25) +
    r('M9.4 19.6h5.2', 'k', 1) +
    b('M7.8 9.2A4.4 4.4 0 0 1 10.2 5.6'),

  som:
    '<g transform="translate(-.4 .4) scale(.96)">' +
    dois('M16.6 8.8a4.6 4.6 0 0 1 0 6.4M19.3 6a8.6 8.6 0 0 1 0 12', 'am', 1.45, 2) +
    f('M2.6 8.8h4.2l5.8-4.8v16l-5.8-4.8H2.6a.8.8 0 0 1-.8-.8V9.6a.8.8 0 0 1 .8-.8z', 'ci') +
    s('M12.6 9v11l-5.8-4.8H4.2C7.8 14.6 11 12.6 12.6 9z', 0.14) +
    b('M4 11h2.8l2.8-2.3') +
    '</g>',

  cuidado:
    f('M10.4 3.4a1.8 1.8 0 0 1 3.2 0l8.2 14.8A1.8 1.8 0 0 1 20.2 21H3.8a1.8 1.8 0 0 1-1.6-2.8z', 'la') +
    s('M13.6 3.4l8.2 14.8A1.8 1.8 0 0 1 20.2 21h-8.4c4.6-2.8 4.6-10.2 1.8-17.6z', 0.13) +
    r('M12 9.2v4.6', 'br', 2.2) +
    `<circle cx="12" cy="17.2" r="1.2" fill="${C.br}"/>` +
    b('M9.2 7.6L5.8 13.8', 1.05, 0.55),

  escudo:
    f('M12 2l8 2.8v6.6c0 5.3-3.3 8.6-8 10.6-4.7-2-8-5.3-8-10.6V4.8z', 'ci') +
    s('M12 2l8 2.8v6.6c0 5.3-3.3 8.6-8 10.6z', 0.14) +
    r('M8.5 11.6l2.6 2.6 4.4-4.8', 'br', 2.2) +
    b('M6.3 6.8l2.8-1'),

  medalha:
    f('M7.8 12.8L4.8 21.8l3.8-1.2 2.4 1.4 1-4.5 1 4.5 2.4-1.4 3.8 1.2-3-9z', 'ro', 1.25) +
    o(12, 9.2, 7.2, 'am') +
    s('M19.2 9.2a7.2 7.2 0 0 1-12.4 5c6.2.7 10-4.2 9.8-10.6a7.2 7.2 0 0 1 2.6 5.6z', 0.14) +
    `<path d="M${estrelaPath(12, 9.2, 4.1, 1.9)}Z" fill="${C.br}"/>` +
    b('M7.2 7.2a5.2 5.2 0 0 1 2.2-2.2', 1.05),

  alvo:
    o(12, 12, 9.5, 'br') +
    o(12, 12, 6.2, 'co', 1.25) +
    o(12, 12, 3.1, 'am', 1.15) +
    `<circle cx="12" cy="12" r="1.1" fill="${C.br}"/>` +
    s(lua, 0.1),

  refazer:
    dois('M18.8 12a6.8 6.8 0 1 1-2.5-5.3', 'ci', 2.1, 2.2) +
    f('M14 2.4l6.2 3.8-5.8 3.6z', 'ci', 1.25),

  lapis:
    f('M3 21l1.5-5.8L15.6 4.1a2.6 2.6 0 0 1 3.7 0l.6.6a2.6 2.6 0 0 1 0 3.7L8.8 19.5z', 'am') +
    s('M17.2 9.8L19.8 12.4 8.8 19.5 6.2 16.9z', 0.13) +
    f('M14.2 5.5l1.4-1.4a2.6 2.6 0 0 1 3.7 0l.6.6a2.6 2.6 0 0 1 0 3.7l-1.4 1.4z', 'co', 1.25) +
    f('M3 21l1.5-5.8 4.3 4.3z', 'br', 1.2) +
    f('M3 21l.8-2.9 2.1 2.1z', 'k', 1) +
    b('M7.8 13.6l5.4-5.4', 1.15),

  engrenagem:
    f(engrenagemPath(12, 12, 9.5, 6.8, 8), 'cz', 1.35) +
    s('M17.5 14.5a6.5 6.5 0 0 1-9 5c5.5-.5 8.5-4.5 9-9.5z', 0.12) +
    o(12, 12, 3.6, 'ro', 1.3) +
    o(12, 12, 1.5, 'br', 0),

  livro:
    f('M12 5.4C9.2 3.6 5.8 3.2 2.4 4.4v14.2c3.4-1.2 6.8-.8 9.6 1 2.8-1.8 6.2-2.2 9.6-1V4.4c-3.4-1.2-6.8-.8-9.6 1z', 'br') +
    `<path d="M12 5.4C9.2 3.6 6 3.3 3.1 4.6v12.8c3.1-.7 6.3-.4 8.9 1.4z" fill="${C.ci}" fill-opacity=".85"/>` +
    r('M12 5.4v14.2', 'k', 1.15) +
    r('M14.8 9.4c1.3-.5 2.7-.7 4-.6M14.8 12.8c1.3-.5 2.7-.7 4-.6', 'cz', 1.25) +
    f('M15 3.6h3v5.8l-1.5-1.3-1.5 1.3z', 'co', 1)
};

export const ICONES_CEU = Object.fromEntries(Object.entries(DESENHOS).map(([nome, corpo]) =>
  [nome, `<svg class="icone icone--cor" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${afinar(corpo)}</svg>`]));
