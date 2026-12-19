// Aba Praticar, Treino relâmpago (repaginação P2b): o aluno escolhe a habilidade; a última praticada vem primeiro.
import { listaRelampago, iniciarRelampago } from '../motor/sessao-relampago.js';
import { sessaoEmAndamento } from '../motor/sessao.js';
import { esc, toast } from './comum.js';

const voltar = '<a class="botao botao--fantasma botao--compacto" href="#/praticar">Voltar a Praticar</a>';

export async function render(container, navegar) {
  document.getElementById('titulo-pagina').textContent = 'Treino relâmpago';
  const lista = await listaRelampago();
  const itens = lista.map((h, i) => `<li><button type="button" class="card relampago-hab" data-hab="${esc(h.codigo)}">
      <span class="relampago-hab__codigo">${esc(h.codigo)}</span>
      <span class="relampago-hab__titulo">${esc(h.titulo)}</span>
      ${i === 0 && h.praticada ? '<span class="relampago-hab__marca">Última praticada</span>' : ''}
    </button></li>`).join('');
  container.innerHTML = `<div class="pilha" id="t-relampago">
    <p>60 segundos para acertar o máximo. Escolha a habilidade:</p>
    ${lista.length ? `<ul class="lista-relampago" role="list">${itens}</ul>`
    : '<section class="card"><p>Ainda não há habilidade aberta com questões rápidas. Volte quando o professor liberar mais.</p></section>'}
    ${voltar}
  </div>`;
  container.querySelectorAll('[data-hab]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar um treino.'); b.disabled = false; return; }
    await iniciarRelampago(b.dataset.hab);
    navegar('pratica');
  }));
}
