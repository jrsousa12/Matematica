// Topo da Início (P3a): mascote provisório (tatu-bola feliz) e o balão com a saudação. A escolha do mascote vem na P4.

import { esc } from './comum.js';
import { saudacao, fraseDoMomento } from '../motor/saudacao.js';

export function htmlMascoteSaudacao(r, hora = new Date().getHours()) {
  return `<div class="lousa__mascote">
    <img class="lousa__bicho" src="icons/mascotes/tatu-feliz.svg" alt="" width="104" height="104">
    <div class="lousa__balao"><h1>${esc(saudacao(r.nome, hora))}</h1><p>${esc(fraseDoMomento(r))}</p></div>
  </div>`;
}
