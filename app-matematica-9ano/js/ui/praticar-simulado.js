// Aba Praticar, Simulado (repaginação P2b): os mesmos cartões da Início (mini-simulado da semana e simulado
// com código). O cartão da Início fica até a P3 (decisão do professor).
import { resumoHome } from '../motor/resumos.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';
import { cardMini, cardCodigo, ligarSimulados } from './home-simulado.js';
import { cartoesDesafio } from './desafio.js';

export async function render(container, navegar) {
  document.getElementById('titulo-pagina').textContent = 'Simulado';
  const [r, miniLivre, desafios] = await Promise.all([resumoHome(), miniDaSemanaDisponivel(), cartoesDesafio()]);
  const cartoes = cardMini(r, miniLivre) + cardCodigo(r);
  container.innerHTML = `<div class="pilha" id="t-simulado">
    ${r.sessaoEmAndamento ? '' : desafios}${cartoes || `<section class="card pilha-sm"><p>Você tem uma sessão em andamento. Termine-a para fazer um simulado.</p>
      <a class="botao" href="#/pratica">Continuar a sessão</a></section>`}
    <a class="botao botao--fantasma botao--compacto" href="#/praticar">Voltar a Praticar</a>
  </div>`;
  ligarSimulados(container, navegar);
}
