// Tabelas interativas (F10.7, #/tabelas): escolhe a tabela e vê pintada a parte que muda.
// Dados em js/motor/tabelas.js. A cor do destaque vem do token (--cor-primaria), nunca fixa na tela.

import { TABELAS, listaTabelas } from '../motor/tabelas.js';
import { esc } from './comum.js';

const celula = (partes) => `<td>${partes.map((x) => (x.d ? `<mark class="tabela-destaque">${esc(x.t)}</mark>` : esc(x.t))).join('')}</td>`;

function tabelaHtml(t) {
  return `<p class="pequeno">${esc(t.dica)}</p>
    <div class="tabela-rolagem"><table class="tabela-cores"><thead><tr>${t.colunas.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${t.linhas().map((l) => `<tr>${l.map(celula).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export async function render(container, params) {
  const id = TABELAS[params[0]] ? params[0] : 'potencias10';
  container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>Tabelas</h1>
    <p class="pequeno suave">Toque numa tabela. A parte colorida é a que muda de uma linha para a outra.</p>
    <div class="linha" role="group" aria-label="Escolha a tabela">${listaTabelas().map((t) => `<a class="botao botao--${t.id === id ? '' : 'fantasma '}botao--compacto"
      href="#/tabelas/${t.id}" ${t.id === id ? 'aria-current="page"' : ''}>${esc(t.nome)}</a>`).join('')}</div></section>
    <section class="card pilha-sm">${tabelaHtml(TABELAS[id])}</section>
    <a class="botao botao--fantasma" href="#/estudar">Voltar a Estudar</a></div>`;
}
