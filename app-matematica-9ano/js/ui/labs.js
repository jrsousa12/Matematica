// Tela dos Laboratórios Interativos (Etapa 9: F9.1 a F9.12).

import { LABS, montarLab } from './labs-jogos.js';
import { esc } from './comum.js';

export async function render(container, params) {
  let ativo = params[0] && LABS.some((l) => l.id === params[0]) ? params[0] : LABS[0].id;

  const desenhar = () => {
    const atual = LABS.find((l) => l.id === ativo);
    container.innerHTML = `
      <div class="pilha">
        <div class="linha linha--entre">
          <h1>Laboratórios interativos</h1>
          <a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar</a>
        </div>
        <section class="card pilha-sm">
          <span class="rotulo">${esc(atual.cod)} · ${esc(atual.sub)}</span>
          <h2>${esc(atual.titulo)}</h2>
          <div id="lab-palco"></div>
        </section>
        <div class="labs-grade">
          ${LABS.map((l) => `<button type="button" class="lab-card ${l.id === ativo ? 'lab-card--ativo' : ''}" data-lab="${l.id}">
            <span class="pequeno suave">${esc(l.cod)}</span>
            <strong>${esc(l.titulo)}</strong>
            <span class="pequeno suave">${esc(l.sub)}</span>
          </button>`).join('')}
        </div>
      </div>`;
    montarLab(ativo, container.querySelector('#lab-palco'));
    container.querySelectorAll('[data-lab]').forEach((b) => {
      b.addEventListener('click', () => { ativo = b.dataset.lab; desenhar(); });
    });
  };
  desenhar();
}
