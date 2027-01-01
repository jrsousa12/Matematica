// Aba Praticar, Revisão com código: o aluno digita o código R- que o professor passou.
import { abrirRevisao } from '../motor/sessao-revisao.js';
import { toast } from './comum.js';

export async function render(container, navegar) {
  document.getElementById('titulo-pagina').textContent = 'Revisão com código';
  container.innerHTML = `<div class="pilha" id="t-revisao"><section class="card pilha-sm">
    <form class="pilha-sm" id="form-revisao" novalidate>
      <p class="pequeno suave">Digite o código do professor. Você vê a correção em cada questão e pode refazer quando quiser.</p>
      <div class="campo campo-codigo">
        <label for="codigo-revisao">Código</label>
        <input id="codigo-revisao" name="codigo" autocomplete="off" autocapitalize="characters" placeholder="R-7QK2-M9PA-4TD">
        <span class="erro-campo" id="erro-revisao"></span>
      </div>
      <button class="botao" type="submit">Abrir revisão</button>
    </form></section></div>`;
  container.querySelector('#form-revisao').addEventListener('submit', async (e) => {
    e.preventDefault();
    const botao = e.target.querySelector('button');
    botao.disabled = true;
    const r = await abrirRevisao(e.target.codigo.value);
    container.querySelector('#erro-revisao').textContent = r.erro ?? '';
    botao.disabled = false;
    if (r.erro) return;
    if (r.aviso) toast(r.aviso, 7000);
    navegar('pratica');
  });
}
