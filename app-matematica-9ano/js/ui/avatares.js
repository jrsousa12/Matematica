// Símbolos do perfil (F2.4): 8 desenhos em SVG, sem emoji. Cores dos tokens --ic-* (com reserva).
// avatar(id, tamanho) devolve o SVG num disco do céu; o nome vai no aria-label.

import { ponta } from './ceu-mapa.js';
import { AVATARES } from '../motor/loja.js';

const cor = (n) => `var(--ic-${n}, currentColor)`;
const T = `stroke="${cor('contorno')}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const estrela = (x, y, r) => `<polygon points="${ponta(x, y, r)}" fill="${cor('amarelo')}" ${T}/>`;

const DESENHOS = {
  foguete: () => `<path d="M50 14c12 10 16 28 12 46H38c-4-18 0-36 12-46z" fill="${cor('branco')}" ${T}/>
    <circle cx="50" cy="38" r="6" fill="${cor('ciano')}" ${T}/>
    <path d="M38 52l-10 14 12-4zM62 52l10 14-12-4z" fill="${cor('coral')}" ${T}/>
    <path d="M44 66h12l-6 14z" fill="${cor('laranja')}" ${T}/>`,
  lua: () => `<path d="M60 17a34 34 0 1 0 23 45A28 28 0 0 1 60 17z" fill="${cor('amarelo')}" ${T}/>
    ${estrela(74, 34, 7)}`,
  planeta: () => `<circle cx="50" cy="50" r="22" fill="${cor('roxo')}" ${T}/>
    <ellipse cx="50" cy="52" rx="38" ry="10" fill="none" stroke="${cor('amarelo')}" stroke-width="5" transform="rotate(-18 50 52)"/>`,
  cometa: () => `<path d="M16 78l30-24M14 64l26-20M30 84l22-18" stroke="${cor('ciano')}" stroke-width="6" stroke-linecap="round"/>
    <polygon points="${ponta(62, 40, 18)}" fill="${cor('amarelo')}" ${T}/>`,
  satelite: () => `<rect x="38" y="38" width="24" height="24" rx="4" fill="${cor('cinza')}" ${T}/>
    <rect x="10" y="44" width="22" height="12" fill="${cor('ciano')}" ${T}/><rect x="68" y="44" width="22" height="12" fill="${cor('ciano')}" ${T}/>
    <path d="M50 38V26" ${T} fill="none"/><circle cx="50" cy="23" r="4" fill="${cor('coral')}" ${T}/>`,
  telescopio: () => `<path d="M20 52l44-22 8 16-44 22z" fill="${cor('verde')}" ${T}/>
    <path d="M64 30l8 16" stroke="${cor('amarelo')}" stroke-width="6" stroke-linecap="round"/>
    <path d="M44 62l-10 22M44 62l12 22" fill="none" ${T}/>`,
  astronauta: () => `<rect x="30" y="52" width="40" height="30" rx="12" fill="${cor('branco')}" ${T}/>
    <circle cx="50" cy="38" r="20" fill="${cor('branco')}" ${T}/>
    <rect x="38" y="30" width="24" height="16" rx="8" fill="${cor('roxo')}" ${T}/>`,
  'buraco-negro': () => `<ellipse cx="50" cy="50" rx="40" ry="13" fill="none" stroke="${cor('laranja')}" stroke-width="6" transform="rotate(-20 50 50)"/>
    <circle cx="50" cy="50" r="17" fill="${cor('contorno')}" ${T}/>
    <ellipse cx="50" cy="50" rx="40" ry="13" fill="none" stroke="${cor('amarelo')}" stroke-width="3" stroke-dasharray="30 80" transform="rotate(-20 50 50)"/>`
};

export function avatar(id, classe = '') {
  const nome = (AVATARES.find((a) => a.id === id) || AVATARES[0]).nome;
  const d = DESENHOS[id] || DESENHOS.foguete;
  return `<svg class="avatar ${classe}" viewBox="0 0 100 100" role="img" aria-label="Símbolo: ${nome}">
    <circle cx="50" cy="50" r="47" fill="var(--ceu-2, var(--cor-primaria))" ${T}/>${d()}</svg>`;
}
