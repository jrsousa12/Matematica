// Tela dos Laboratórios Interativos (Etapa 9: F9.1 a F9.12).

import { LABS, montarLab } from './labs-jogos.js';
import { esc } from './comum.js';
import { miniatura } from './miniaturas.js';
import { avisarConquistas } from './conquista-aviso.js';

export async function render(container, params) {
  let ativo = params[0] && LABS.some((l) => l.id === params[0]) ? params[0] : LABS[0].id;

  const desenhar = () => {
    const atual = LABS.find((l) => l.id === ativo);
    container.innerHTML = `
      <div class="pilha">
        <h1 class="sr">Laboratórios interativos</h1>
        <section class="card pilha-sm">
          <span class="rotulo">${esc(atual.sub)}</span>
          <h2>${esc(atual.titulo)}</h2>
          <div id="lab-palco"></div>
        </section>
        <div class="labs-grade">
          ${LABS.map((l) => `<button type="button" class="lab-card ${l.id === ativo ? 'lab-card--ativo' : ''}" data-lab="${l.id}">${miniatura(l.id)}
            <span class="lab-card__texto"><strong>${esc(l.titulo)}</strong>
            <span class="pequeno suave">${esc(l.sub)}</span>
            ${l.id === ativo ? '<span class="ver ver--aberto">Aberto</span>' : '<span class="ver" aria-hidden="true">Abrir</span>'}</span>
          </button>`).join('')}
        </div>
      </div>`;
    const palco = container.querySelector('#lab-palco');
    montarLab(ativo, palco);
    const usar = () => avisarConquistas('usados', `lab-${atual.id}`); // só abrir não conta: precisa mexer
    ['click', 'change'].forEach((ev) => palco.addEventListener(ev, usar, { once: true }));
    container.querySelectorAll('[data-lab]').forEach((b) => {
      // O laboratório aberto fica no alto da tela: sem subir, o toque num cartão de baixo parece não fazer nada
      b.addEventListener('click', () => { ativo = b.dataset.lab; desenhar(); window.scrollTo(0, 0); });
    });
  };
  desenhar();
}
