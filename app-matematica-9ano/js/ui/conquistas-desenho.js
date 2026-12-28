// Medalhas das 36 conquistas (V3.3, desenhos enviados pelo professor em 28/12/2026): bronze e prata paradas, ouro, lendária e
// cósmica com brilho sutil. Os SVG prontos ficam em medalhas/<grupo>.js, gerados por ferramentas/gerar-medalhas.mjs.
// Conquista nova: desenho em materiais/medalhas-v3-3/ e rodar o gerador.

import { festaParada } from './festa.js';
import constancia from './medalhas/constancia.js';
import superacao from './medalhas/superacao.js';
import habilidades from './medalhas/habilidades.js';
import pratica from './medalhas/pratica.js';
import explorar from './medalhas/explorar.js';

const MEDALHAS = { ...constancia, ...superacao, ...habilidades, ...pratica, ...explorar };
let usos = 0; // cada desenho na página precisa de gradientes com id próprio

export const temDesenho = (id) => Object.hasOwn(MEDALHAS, id);

// ganha = false: a mesma medalha em cinza. Parada (a que falta, animações desligadas, modo leve): sem nenhum movimento.
export function desenhoConquista(id, ganha = true) {
  const svg = MEDALHAS[id].replaceAll('§', `cq${++usos}-`);
  if (ganha && !festaParada()) return svg;
  return svg.replace('class="conquista__medalha', `$& conquista__medalha--parada${ganha ? '' : ' conquista__medalha--falta'}`)
    .replace(/<animate[^>]*>/g, '').replaceAll('data-parado=', 'transform=');
}
