// Mapa do ano: o céu com uma constelação por bimestre (V6.6, ceu-mapa.js) e, embaixo, a lista das habilidades
// de cada bimestre, abertas ou fechadas, com domínio e medalha.
// Também aceita o código de liberação digitado pelo aluno (quando o professor não usa o calendário).

import { resumoMapa } from '../motor/resumos.js';
import { aceitarCodigo } from '../db/hab-repo.js';
import { esc, toast, NOME_SITUACAO, htmlMedalha } from './comum.js';
import { ICONES } from './icones.js';
import { htmlConstelacao, ligarCeu } from './ceu-mapa.js';
import { bimestrePadrao, htmlTotal, htmlFileira } from './mapa-fileira.js';
import { palavra, visualAtual } from './visual.js';

function itemHabilidade(h, atual) {
  const detalhe = h.percentual === null ? NOME_SITUACAO[h.situacao] : `${NOME_SITUACAO[h.situacao]} · ${h.percentual}% de acerto`;
  const barra = h.percentual === null ? '' : `<div class="barra-progresso barra-progresso--dominio" aria-hidden="true">
    <span style="width:${h.percentual}%"></span></div>`;
  const marca = h.aberta ? `<span class="trilha__num" aria-hidden="true">${h.ordem}</span>`
    : `<span class="trilha__num" aria-hidden="true">${ICONES.cadeado}</span>`;
  const conteudo = `${marca}
    <div class="trilha__corpo pilha-sm">
      <strong>${esc(h.titulo)}</strong>
      <span class="pequeno suave">${esc(h.codigo)} · ${esc(detalhe)}</span>
      ${barra}
    </div>${htmlMedalha(h.medalha)}`;
  const classe = `card trilha__item trilha__item--${h.situacao}${h.codigo === atual ? ' trilha__item--atual' : ''}`;
  return h.aberta
    ? `<li><a class="${classe}" href="#/habilidade/${h.codigo}" data-habilidade="${h.codigo}">${conteudo}</a></li>`
    : `<li><div class="${classe}" aria-disabled="true">${conteudo}</div></li>`;
}

let ultimoBimestre = null; // o que estava aberto: quem volta de uma habilidade reencontra o mesmo bimestre

export async function render(container, params, ctx, bimEscolhido = null) {
  const mapa = await resumoMapa();
  const escolhido = bimEscolhido || (ctx.voltando && ultimoBimestre) || bimestrePadrao(mapa.bimestres, mapa.atual);
  ultimoBimestre = escolhido;
  const b = mapa.bimestres.find((x) => x.numero === escolhido);
  container.innerHTML = `
    <div class="pilha">
      <div class="pilha-sm">
        <h1>${palavra('mapa')}</h1>
        <p class="suave pequeno">${visualAtual() === 'arquipelago' ? 'Cada ilha é um bimestre e cada parada é uma habilidade.' : 'Cada estrela é uma habilidade. Ela acende quando você domina a habilidade. Toque numa estrela.'}</p>
      </div>
      ${htmlTotal(mapa.bimestres)}
      ${htmlFileira(mapa.bimestres, escolhido)}
      ${htmlConstelacao(b, mapa.atual)}
      <details class="mapa-lista">
        <summary>Ver como lista</summary>
        <ol class="trilha">${b.habilidades.map((h) => itemHabilidade(h, mapa.atual)).join('')}</ol>
      </details>
      <details class="card mapa-codigo" id="bloco-codigo">
        <summary>Tem um código de liberação?</summary>
        <form class="pilha-sm" id="form-codigo" novalidate>
          <p class="pequeno suave">Se o professor passou um código (por exemplo L-4K7P), digite aqui.</p>
          <div class="campo">
            <label for="codigo">Código</label>
            <input id="codigo" name="codigo" autocomplete="off" autocapitalize="characters" placeholder="L-XXXX">
            <span class="erro-campo" id="erro-codigo"></span>
          </div>
          <button class="botao botao--secundario" type="submit">Liberar</button>
          ${mapa.calendarioVersao ? `<p class="pequeno suave">Calendário do professor: ${esc(mapa.calendarioVersao)}</p>` : ''}
        </form>
      </details>
    </div>`;

  ligarCeu(container, mapa.bimestres);
  container.querySelectorAll('[data-bim]').forEach((bt) => bt.addEventListener('click', () => render(container, params, ctx, Number(bt.dataset.bim))));
  container.querySelector('#form-codigo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await aceitarCodigo(e.target.codigo.value);
    container.querySelector('#erro-codigo').textContent = r.ok ? '' : 'Código não confere. Veja se digitou tudo certo.';
    if (!r.ok) return;
    toast(r.repetido ? 'Esse código já estava liberado.' : 'Habilidades liberadas.');
    render(container, params, ctx, escolhido);
  });
}
