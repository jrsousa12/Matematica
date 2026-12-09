// Tela inicial: a Clau grande, os três temas e os atalhos para começar.

import { TEMAS } from '../dados/conteudo.js';
import { esc } from './comum.js';

export function renderizar(el) {
  el.innerHTML = `
    <div class="abertura">
      <section class="cartao capa">
        <svg class="capa__clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
        <p class="capa__dica">Bons estudos!</p>
      </section>
      <div>
        <h1>Revisão de Matemática do 7º ano</h1>
        <div class="balao">
          <svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
          <p>Oi! Eu sou a Clau. Leia o conteúdo, faça as atividades e depois teste a rapidez nos jogos.</p>
        </div>
        <ul class="temas-chips">
          ${TEMAS.map((t, i) => `<li style="--c:${t.cor}"><span class="n">${i + 1}</span>${esc(t.titulo)}</li>`).join('')}
        </ul>
        <div class="barra-acao">
          <a class="botao botao--primario" href="#conteudo">Começar a revisão</a>
          <a class="botao" href="#jogos">Ir para os jogos</a>
        </div>
      </div>
    </div>`;
}
