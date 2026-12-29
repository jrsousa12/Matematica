// Balão do astronauta na Início (P4b): "Bom dia, Nome!" mais a frase do momento. No começo da trilha, a fala fica na tela;
// no meio dela, cobriria as bolinhas: some em 5 s e volta ao tocar no astronauta.

import { SEGUNDOS_BALAO } from '../motor/mascote.js';
import { esc } from './comum.js';

export const htmlFala = (fala) => `<span class="fala" role="status"><b>${esc(fala.titulo)}</b> ${esc(fala.texto)}${fala.rodape ? `<small class="fala__par">${esc(fala.rodape)}</small>` : ''}</span>`;

export function ligarMascote(raiz) {
  const botao = raiz.querySelector('.trilha-mascote');
  const fala = raiz.querySelector('.fala');
  if (!botao || !fala) return;
  raiz.style.setProperty('--alto-fala', `${fala.offsetHeight}px`); // o espaço reservado em cima da trilha
  const temLugar = !botao.closest('.no-linha').previousElementSibling; // começo da trilha: a fala fica
  let relogio = null;
  const mostrar = () => {
    fala.classList.add('fala--aberta');
    if (temLugar) return;
    clearTimeout(relogio);
    relogio = setTimeout(() => fala.classList.remove('fala--aberta'), SEGUNDOS_BALAO * 1000);
  };
  botao.addEventListener('click', mostrar);
  mostrar();
}
