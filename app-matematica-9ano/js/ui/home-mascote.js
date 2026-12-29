// Balão do astronauta na Início (P4b): "Bom dia, Nome!" mais a frase do momento. Fica por cima dos outros itens,
// some em 5 s e volta ao tocar no astronauta.

import { SEGUNDOS_BALAO } from '../motor/mascote.js';
import { esc } from './comum.js';

export const htmlFala = (fala) => `<span class="fala" role="status"><b>${esc(fala.titulo)}</b> ${esc(fala.texto)}${fala.rodape ? `<small class="fala__par">${esc(fala.rodape)}</small>` : ''}</span>`;

export function ligarMascote(raiz) {
  const botao = raiz.querySelector('.trilha-mascote');
  const fala = raiz.querySelector('.fala');
  if (!botao || !fala) return;
  let relogio = null;
  const mostrar = () => {
    fala.classList.add('fala--aberta');
    clearTimeout(relogio);
    relogio = setTimeout(() => fala.classList.remove('fala--aberta'), SEGUNDOS_BALAO * 1000);
  };
  botao.addEventListener('click', mostrar);
  mostrar();
}
