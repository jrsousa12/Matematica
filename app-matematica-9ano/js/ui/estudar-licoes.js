// Aba Estudar, Lições (repaginação P2c, #/estudar/licoes): as lições das habilidades já abertas, por bimestre.
import * as hab from '../db/hab-repo.js';
import { agruparColinhas } from '../motor/colinhas.js';
import { esc, NOME_BIMESTRE } from './comum.js';

const habilidadeHtml = (h) => `<li class="pilha-sm"><span class="rotulo">${esc(h.codigo)} · ${esc(h.titulo)}</span>
  <ul class="lista-simples pilha-sm" role="list">${h.licoes.map((l) => `<li><a class="botao botao--fantasma botao--compacto estudar-licao"
    href="#/licao/${esc(l.id)}">${esc(l.titulo)}</a></li>`).join('')}</ul></li>`;

export async function render(container) {
  document.getElementById('titulo-pagina').textContent = 'Lições';
  const estado = await hab.carregarEstado();
  const grupos = agruparColinhas({ habilidades: estado.habilidades, licoes: await hab.listarLicoesHab(), liberadas: estado.liberadas });
  const corpo = grupos.length ? grupos.map((g) => `<section class="card pilha-sm" style="--bim: var(--bim-${g.bimestre}, var(--cor-primaria))">
      <h2>${NOME_BIMESTRE[g.bimestre] ?? ''}</h2>
      <ul class="lista-simples pilha" role="list">${g.habilidades.map(habilidadeHtml).join('')}</ul></section>`).join('')
    : '<section class="card"><p>Ainda não há lição aberta. Elas aparecem aqui quando o professor liberar uma habilidade.</p></section>';
  container.innerHTML = `<div class="pilha" id="t-estudar-licoes">${corpo}
    <a class="botao botao--fantasma botao--compacto" href="#/estudar">Voltar a Estudar</a></div>`;
}
