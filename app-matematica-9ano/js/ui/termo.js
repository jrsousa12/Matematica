// Termos do glossário dentro da lição (F4.2): sublinha a 1ª ocorrência de cada termo na tela; tocar abre a explicação.

import { carregarGlossario } from '../util/extras.js';
import { formasParaSublinhar, acharTermos } from '../motor/glossario.js';
import { abrirModal, esc } from './comum.js';

const PULAR = 'button, a, input, textarea, script, style, svg, .termo, [data-sem-termo]';

export function abrirTermo(t) {
  const m = abrirModal(`<h2>${esc(t.termo)}</h2><p>${t.definicao}</p>
    ${t.exemplo ? `<p class="pequeno"><strong>Exemplo:</strong> ${t.exemplo}</p>` : ''}
    <a class="botao botao--fantasma botao--compacto" href="#/glossario" data-fechar>Ver o glossário</a>
    <button class="botao" type="button" data-fechar>Fechar</button>`);
  m.el.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', m.fechar));
}

function envolver(no, achados) {
  const frag = document.createDocumentFragment();
  let pos = 0;
  for (const a of achados) {
    if (a.inicio > pos) frag.append(no.data.slice(pos, a.inicio));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'termo'; b.dataset.termo = a.id;
    b.textContent = no.data.slice(a.inicio, a.fim);
    frag.append(b);
    pos = a.fim;
  }
  if (pos < no.data.length) frag.append(no.data.slice(pos));
  no.replaceWith(frag);
}

export async function sublinharTermos(raiz) {
  const termos = await carregarGlossario();
  if (!termos.length || !raiz.isConnected) return;
  const pares = formasParaSublinhar(termos);
  const porId = new Map(termos.map((t) => [t.id, t]));
  const nos = [];
  const andador = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (andador.nextNode()) if (!andador.currentNode.parentElement.closest(PULAR)) nos.push(andador.currentNode);
  const usados = new Set();
  for (const no of nos) {
    const achados = acharTermos(no.data, pares, usados);
    achados.forEach((a) => usados.add(a.id));
    if (achados.length) envolver(no, achados);
  }
  raiz.querySelectorAll('.termo').forEach((b) => b.addEventListener('click', () => abrirTermo(porId.get(b.dataset.termo))));
}
