// Aba Conteúdo: sub-abas com os 3 temas. O tema aberto fica no endereço (#/conteudo/juros).

import { TEMAS } from '../dados/conteudo.js';
import { esc } from './comum.js';

export function renderizar(el, [id]) {
  const tema = TEMAS.find((t) => t.id === id) || TEMAS[0];
  el.innerHTML = `
    <h1>Conteúdo</h1>
    <div class="subabas" role="group" aria-label="Temas">
      ${TEMAS.map((t) => `<button class="botao" type="button" data-id="${t.id}" aria-pressed="${t.id === tema.id}">${esc(t.titulo)}</button>`).join('')}
    </div>
    <article class="cartao">${tema.html}</article>
    <div class="barra-acao">
      <a class="botao botao--primario" href="#/atividades/${tema.id}">Praticar este tema</a>
    </div>`;
  el.querySelectorAll('.subabas button').forEach((b) => {
    b.addEventListener('click', () => { location.hash = `#/conteudo/${b.dataset.id}`; });
  });
}
