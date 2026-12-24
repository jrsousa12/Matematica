// Tour da primeira vez (V6.9, P4c): 3 telas contadas pelo astronauta, puláveis. Aparece logo depois do cadastro;
// quem restaura o progresso em outro celular não passa por ele. Os textos e as poses estão em js/motor/tour.js.

import { telasDoTour } from '../motor/tour.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { obterPerfil } from '../db/progress-repo.js';
import { esc } from './comum.js';

export async function render(container, params, { navegar }) {
  const telas = telasDoTour((await obterPerfil())?.nome);
  const desenhos = await Promise.all(telas.map((t) => carregarPose(t.pose)));
  let n = 0;
  const mostrar = () => {
    const t = telas[n];
    const ultima = n === telas.length - 1;
    container.innerHTML = `
      <div class="pilha tela-ceu tour">
        <div class="pontos tour__pontos" aria-hidden="true">${telas.map((_, i) => `<span class="${i < n ? 'feito' : i === n ? 'atual' : ''}"></span>`).join('')}</div>
        <div class="tour__astro">${htmlMascote(desenhos[n], 'mascote--respira')}</div>
        <div class="tour__balao" role="status"><h1>${esc(t.titulo)}</h1><p>${esc(t.texto)}</p></div>
        <button class="botao" id="tour-proximo">${ultima ? 'Começar' : 'Próximo'}</button>
        ${ultima ? '' : '<button class="botao botao--fantasma" id="pular-tour">Pular</button>'}
      </div>`;
    container.querySelector('#tour-proximo').addEventListener('click', () => {
      if (ultima) navegar('home'); else { n += 1; mostrar(); }
    });
    container.querySelector('#pular-tour')?.addEventListener('click', () => navegar('home'));
  };
  mostrar();
}
