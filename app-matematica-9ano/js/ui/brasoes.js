// Selo das conquistas (V6.7), em SVG desenhado (sem emoji, sem imagem). O brasão do nível está em brasao-desenho.js.
// Cores dos tokens: --ic-* (Constelação) com a cor de texto como reserva.

import { ponta } from './ceu-mapa.js';

const cor = (nome, reserva = 'currentColor') => `var(--ic-${nome}, ${reserva})`;
const traco = `stroke="${cor('contorno')}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// Selo de conquista: disco com estrela; a que falta fica em silhueta com cadeado.
export function selo(conquistada) {
  return `<svg class="selo-conquista${conquistada ? '' : ' selo-conquista--falta'}" viewBox="0 0 60 60" aria-hidden="true">
    <circle cx="30" cy="30" r="25" fill="${conquistada ? cor('roxo') : 'var(--cor-borda)'}" ${traco}/>
    <circle cx="30" cy="30" r="18" fill="none" stroke="${conquistada ? cor('amarelo') : 'var(--cor-texto-suave)'}" stroke-width="2" stroke-dasharray="3 3"/>
    ${conquistada ? `<polygon points="${ponta(30, 31, 12)}" fill="${cor('amarelo')}" ${traco}/>`
    : `<rect x="21" y="29" width="18" height="13" rx="3" fill="var(--cor-texto-suave)"/><path d="M24 29v-4a6 6 0 0 1 12 0v4" fill="none" stroke="var(--cor-texto-suave)" stroke-width="3"/>`}
  </svg>`;
}
