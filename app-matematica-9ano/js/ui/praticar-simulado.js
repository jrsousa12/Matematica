// Aba Praticar, Simulado (repaginação P2b): o mini-simulado da semana e os desafios do bimestre ainda abertos.
// O simulado com código abre pelo botão "Tenho um código" da aba Praticar.
import { resumoHome } from '../motor/resumos.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';
import { cardMini, ligarSimulados } from './home-simulado.js';
import { cartoesDesafio } from './desafio.js';

const aviso = (texto, botao = '') => `<section class="card pilha-sm"><p>${texto}</p>${botao}</section>`;

export async function render(container, navegar) {
  document.getElementById('titulo-pagina').textContent = 'Simulado';
  const [r, miniLivre, desafios] = await Promise.all([resumoHome(), miniDaSemanaDisponivel(), cartoesDesafio()]);
  const corpo = r.sessaoEmAndamento
    ? aviso('Você tem uma sessão em andamento. Termine-a para fazer um simulado.', '<a class="botao" href="#/pratica">Continuar a sessão</a>')
    : desafios + cardMini(r, miniLivre) || aviso('Nenhum simulado para fazer agora.');
  container.innerHTML = `<div class="pilha" id="t-simulado">${corpo}</div>`;
  ligarSimulados(container, navegar);
}
