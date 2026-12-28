// Miniaturas de "Jogos e laboratórios": um desenho por jogo e por laboratório (160 x 90).
// Versão V2.1 em camadas, aprovada pelo professor em 25/12/2026.

import { JOGOS } from './miniaturas-jogos.js';
import { LABS } from './miniaturas-labs.js';
import { afinar } from './traco-fino.js';

export function miniatura(id) {
  const jogo = id in JOGOS;
  return `<svg class="mini mini--${jogo ? 'jogo' : 'lab'}" viewBox="0 0 160 90" aria-hidden="true" focusable="false">${afinar((jogo ? JOGOS : LABS)[id]())}</svg>`;
}
