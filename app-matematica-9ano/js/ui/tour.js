// Tour da primeira vez (V6.9): 3 telas curtas (o céu, a missão, a folha de estudo), pulável. Aparece logo depois
// do cadastro; quem restaura o progresso em outro celular não passa por ele.

import { ceuApagado } from './onboarding.js';
import { ICONES } from './icones.js';

const TELAS = [
  { titulo: 'O céu é o seu ano', texto: 'Cada estrela é uma habilidade de Matemática. Ela acende quando você domina a habilidade.',
    desenho: () => ceuApagado() },
  { titulo: 'Uma missão por dia', texto: '8 questões, cerca de 10 minutos. Acertos dão XP e moedas, e a sua sequência de dias cresce.',
    desenho: () => `<span class="tour__icone" aria-hidden="true">${ICONES.raio || ''}</span>` },
  { titulo: 'A folha é o estudo', texto: 'Lições curtas, exemplos passo a passo e uma ficha-resumo para revisar antes da prova.',
    desenho: () => `<span class="tour__icone" aria-hidden="true">${ICONES.livro || ''}</span>` }
];

export async function render(container, params, { navegar }) {
  let n = 0;
  const mostrar = () => {
    const t = TELAS[n];
    const ultima = n === TELAS.length - 1;
    container.innerHTML = `
      <div class="pilha tela-ceu tour">
        <div class="pontos tour__pontos" aria-hidden="true">${TELAS.map((_, i) => `<span class="${i < n ? 'feito' : i === n ? 'atual' : ''}"></span>`).join('')}</div>
        <div class="tour__desenho">${t.desenho()}</div>
        <div class="pilha-sm centro"><h1>${t.titulo}</h1><p>${t.texto}</p></div>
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
