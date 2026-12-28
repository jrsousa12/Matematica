// "Minhas colinhas" (F4.4): as fichas-resumo de todas as habilidades já abertas, num lugar só, por bimestre (#/colinhas).
// Reaproveita o corpo da ficha (ficha-corpo.js); cada habilidade abre/fecha e leva à ficha completa.

import * as hab from '../db/hab-repo.js';
import { dadosFicha } from '../motor/ficha.js';
import { agruparColinhas } from '../motor/colinhas.js';
import { corpoFicha } from './ficha-corpo.js';
import { esc, NOME_BIMESTRE } from './comum.js';
import { cabecaHabilidade } from './simbolos-habilidade.js';
import { contarMissao } from '../db/missoes-repo.js';
import { mostrarBausPendentes } from './bau.js';

const habilidadeHtml = (h) => `<li><details class="erro-caderno colinha">
  <summary>${cabecaHabilidade(h.codigo, h.titulo)}</summary>
  <div class="pilha-sm">${h.licoes.map((l) => `<h3>${esc(l.titulo)}</h3>${corpoFicha(dadosFicha(l))}`).join('')}
    <a class="botao botao--fantasma botao--compacto" href="#/ficha/${esc(h.codigo)}">Abrir a ficha</a></div></details></li>`;

export async function render(container) {
  const estado = await hab.carregarEstado();
  const grupos = agruparColinhas({ habilidades: estado.habilidades, licoes: await hab.listarLicoesHab(), liberadas: estado.liberadas });
  const corpo = grupos.length ? grupos.map((g) => `<section class="card pilha-sm" style="--bim: var(--bim-${g.bimestre}, var(--cor-primaria))">
      <span class="rotulo">${NOME_BIMESTRE[g.bimestre] ?? ''}</span>
      <ul class="lista-simples" role="list">${g.habilidades.map(habilidadeHtml).join('')}</ul></section>`).join('')
    : `<section class="card pilha-sm"><p class="suave">Ainda não há fichas. Elas aparecem aqui quando o professor abrir uma habilidade que tenha lição.</p></section>`;
  container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1 class="sr">Minhas colinhas</h1>
    <p class="pequeno suave">As fichas-resumo das habilidades já abertas, para estudar antes da prova.</p></section>
    ${corpo}</div>`;
  // Missões do dia (P5b): abrir uma colinha conta como "ler uma colinha".
  container.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) contarMissao({ tipo: 'estudo' }).then(mostrarBausPendentes).catch(() => {});
  }));
}
