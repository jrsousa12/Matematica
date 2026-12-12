// "Quero ler mais" (F4.6): campo opcional "leia_mais" da lição (lista de parágrafos). Na tela final da lição,
// o botão abre o texto completo por cima, para quem quer aprofundar.

import { destacar } from '../motor/licao.js';
import { abrirModal, esc } from './comum.js';
import { botaoOuvir } from './voz.js';

export const temLeiaMais = (licao) => Array.isArray(licao?.leia_mais) && licao.leia_mais.length > 0;

export const botaoLeiaMais = (licao) => (temLeiaMais(licao)
  ? '<button class="botao botao--fantasma" id="leia-mais" type="button">Quero ler mais</button>' : '');

export function ligarLeiaMais(container, licao) {
  container.querySelector('#leia-mais')?.addEventListener('click', () => {
    const m = abrirModal(`<div data-falar-area><h2>${esc(licao.titulo)}</h2>${botaoOuvir('Ouvir o texto')}
      ${licao.leia_mais.map((p) => `<p data-falar>${destacar(p)}</p>`).join('')}</div>
      <button class="botao" type="button" id="fechar-leia">Fechar</button>`);
    m.el.querySelector('#fechar-leia').addEventListener('click', m.fechar);
  });
}
