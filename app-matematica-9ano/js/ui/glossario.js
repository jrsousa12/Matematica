// Glossário (F4.2): lista dos termos do ano, com busca (#/glossario). Aberto pela aba Estudar (#/glossario/<id> já filtra o termo) e pelos termos sublinhados na lição.

import { carregarGlossario } from '../util/extras.js';
import { buscarTermos } from '../motor/glossario.js';
import { esc, NOME_BIMESTRE } from './comum.js';

const cartao = (t) => `<li class="card pilha-sm glossario__termo" id="termo-${esc(t.id)}">
  <span class="rotulo">${NOME_BIMESTRE[t.bimestre] ?? ''}</span>
  <h2>${esc(t.termo)}</h2><p>${t.definicao}</p>
  ${t.exemplo ? `<p class="pequeno"><strong>Exemplo:</strong> ${t.exemplo}</p>` : ''}</li>`;

export async function render(container, params = []) {
  const termos = await carregarGlossario();
  if (!termos.length) {
    container.innerHTML = `<div class="card pilha-sm"><h1>Glossário</h1><p class="suave">Não foi possível abrir o glossário agora.</p>
      <a class="botao" href="#/estudar">Voltar</a></div>`;
    return;
  }
  container.innerHTML = `<div class="pilha">
    <section class="card pilha-sm"><h1>Glossário</h1>
      <p class="pequeno suave">Os termos do ano, com explicação curta e um exemplo.</p>
      <label class="sr" for="busca-glossario">Buscar um termo</label>
      <input id="busca-glossario" class="campo-busca" type="search" placeholder="Buscar um termo" autocomplete="off">
      <p class="pequeno suave" id="conta-glossario" aria-live="polite"></p></section>
    <ul class="lista-simples" role="list" id="lista-glossario"></ul>
    <a class="botao botao--fantasma" href="#/estudar">Voltar a Estudar</a></div>`;
  const lista = container.querySelector('#lista-glossario');
  const conta = container.querySelector('#conta-glossario');
  const mostrar = (q) => {
    const achados = buscarTermos(termos, q);
    lista.innerHTML = achados.map(cartao).join('');
    conta.textContent = q.trim() ? `${achados.length} ${achados.length === 1 ? 'termo encontrado' : 'termos encontrados'}.` : '';
  };
  const campo = container.querySelector('#busca-glossario');
  const alvo = termos.find((t) => t.id === params[0]); // vindo da busca da aba Estudar: já mostra o termo
  campo.value = alvo ? alvo.termo : '';
  mostrar(campo.value);
  campo.addEventListener('input', (e) => mostrar(e.target.value));
}
