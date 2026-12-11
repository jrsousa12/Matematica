// Brasões dos níveis e selos das conquistas (V6.7), em SVG desenhado (sem emoji, sem imagem).
// 10 níveis em 5 nomes (Faísca, Cometa, Estrela, Constelação, Galáxia): um desenho por nome, com o número embaixo.
// Cores dos tokens: --ic-* (Constelação) com a cor de texto como reserva.

import { ponta } from './ceu-mapa.js';

const cor = (nome, reserva = 'currentColor') => `var(--ic-${nome}, ${reserva})`;
const traco = `stroke="${cor('contorno')}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const DESENHOS = [
  // Faísca: estrela de 4 pontas
  () => `<path d="M50 30l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="${cor('amarelo')}" ${traco}/>`,
  // Cometa: estrela com cauda
  () => `<path d="M22 72l26-22M18 62l22-18M32 78l18-16" stroke="${cor('ciano')}" stroke-width="5" stroke-linecap="round"/>
    <polygon points="${ponta(58, 44, 14)}" fill="${cor('amarelo')}" ${traco}/>`,
  // Estrela: estrela grande
  () => `<polygon points="${ponta(50, 52, 22)}" fill="${cor('amarelo')}" ${traco}/>`,
  // Constelação: 3 estrelas ligadas
  () => `<path d="M30 66L48 38 70 56" fill="none" stroke="${cor('ciano')}" stroke-width="3"/>
    ${[[30, 66], [48, 38], [70, 56]].map(([x, y]) => `<polygon points="${ponta(x, y, 9)}" fill="${cor('amarelo')}" ${traco}/>`).join('')}`,
  // Galáxia: espiral com estrela no meio
  () => `<path d="M50 52c0-6 10-6 10 0 0 10-20 10-20 0 0-16 30-16 30 0 0 20-40 20-40 0" fill="none" stroke="${cor('roxo')}" stroke-width="5" stroke-linecap="round"/>
    <polygon points="${ponta(50, 52, 7)}" fill="${cor('amarelo')}" ${traco}/>`
];

export function brasao(nivel, nome) {
  const i = Math.min(DESENHOS.length - 1, Math.max(0, Math.ceil(nivel / 2) - 1));
  return `<svg class="brasao" viewBox="0 0 100 110" role="img" aria-label="Brasão do nível ${nivel}: ${nome}">
    <path d="M50 6l38 14v30c0 28-18 46-38 54C30 96 12 78 12 50V20z" fill="${'var(--ceu-2, var(--cor-primaria))'}" ${traco}/>
    ${DESENHOS[i]()}
    <rect x="30" y="80" width="40" height="18" rx="9" fill="${cor('roxo')}" ${traco}/>
    <text x="50" y="94" text-anchor="middle" class="brasao__num">${nivel}</text></svg>`;
}

// Selo de conquista: disco com estrela; a que falta fica em silhueta com cadeado.
export function selo(conquistada) {
  return `<svg class="selo-conquista${conquistada ? '' : ' selo-conquista--falta'}" viewBox="0 0 60 60" aria-hidden="true">
    <circle cx="30" cy="30" r="25" fill="${conquistada ? cor('roxo') : 'var(--cor-borda)'}" ${traco}/>
    <circle cx="30" cy="30" r="18" fill="none" stroke="${conquistada ? cor('amarelo') : 'var(--cor-texto-suave)'}" stroke-width="2" stroke-dasharray="3 3"/>
    ${conquistada ? `<polygon points="${ponta(30, 31, 12)}" fill="${cor('amarelo')}" ${traco}/>`
    : `<rect x="21" y="29" width="18" height="13" rx="3" fill="var(--cor-texto-suave)"/><path d="M24 29v-4a6 6 0 0 1 12 0v4" fill="none" stroke="var(--cor-texto-suave)" stroke-width="3"/>`}
  </svg>`;
}
