// Glossário (F4.2): lista dos termos do ano, com busca (#/glossario). Aberto pelo Perfil e pelos termos sublinhados na lição.

import { carregarGlossario } from '../util/extras.js';
import { buscarTermos } from '../motor/glossario.js';
import { esc, NOME_BIMESTRE } from './comum.js';

const cartao = (t) => `<li class="card pilha-sm glossario__termo" id="termo-${esc(t.id)}">
  <span class="rotulo">${NOME_BIMESTRE[t.bimestre] ?? ''}</span>
  <h2>${esc(t.termo)}</h2><p>${t.definicao}</p>
  ${t.exemplo ? `<p class="pequeno"><strong>Exemplo:</strong> ${t.exemplo}</p>` : ''}</li>`;

export async function render(container) {
  const termos = await carregarGlossario();
  if (!termos.length) {
    container.innerHTML = `<div class="card pilha-sm"><h1>Glossário</h1><p class="suave">Não foi possível abrir o glossário agora.</p>
      <a class="botao" href="#/perfil">Voltar</a></div>`;
    return;
  }
  container.innerHTML = `<div class="pilha">
    <section class="card pilha-sm"><h1>Glossário</h1>
      <p class="pequeno suave">Os termos do ano, com explicação curta e um exemplo.</p>
      <label class="sr" for="busca-glossario">Buscar um termo</label>
      <input id="busca-glossario" class="campo-busca" type="search" placeholder="Buscar um termo" autocomplete="off">
      <p class="pequeno suave" id="conta-glossario" aria-live="polite"></p></section>
    <ul class="lista-simples" role="list" id="lista-glossario"></ul>
    <a class="botao botao--fantasma" href="#/perfil">Voltar ao perfil</a></div>`;
  const lista = container.querySelector('#lista-glossario');
  const conta = container.querySelector('#conta-glossario');
  const mostrar = (q) => {
    const achados = buscarTermos(termos, q);
    lista.innerHTML = achados.map(cartao).join('');
    conta.textContent = q.trim() ? `${achados.length} ${achados.length === 1 ? 'termo encontrado' : 'termos encontrados'}.` : '';
  };
  mostrar('');
  container.querySelector('#busca-glossario').addEventListener('input', (e) => mostrar(e.target.value));
}
