// Tela do Álbum de figurinhas (F7.5): coleciona 1 figurinha por habilidade dominada.

import { listarHabilidades, listarDominioHab } from '../db/hab-repo.js';
import { figurinhasDoAlbum, resumoAlbum } from '../motor/album.js';
import { svgFigurinha } from './album-svg.js';
import { esc, abrirModal, NOME_BIMESTRE } from './comum.js';

function abrirDetalhe(fig) {
  const status = fig.colada
    ? `Colada no álbum${fig.medalha ? ` (medalha de ${fig.medalha})` : ''}.`
    : 'Ainda faltando. Domine esta habilidade no mapa ou nas missões para colar.';
  const { el, fechar } = abrirModal(`
    <div class="pilha-sm centro" data-bimestre="${fig.bimestre}">
      <span class="rotulo">${esc(fig.etiqueta)} · ${esc(fig.codigo)}</span>
      <div class="figurinha-modal ${fig.colada ? 'figurinha--colada' : 'figurinha--falta'}">${svgFigurinha(fig)}</div>
      <h2>${esc(fig.titulo)}</h2>
      <p class="pequeno">${esc(fig.eixoNome)} · ${NOME_BIMESTRE[fig.bimestre]}</p>
      <p class="pequeno suave">${status}</p>
      <div class="linha linha--centro">
        <a class="botao botao--secundario botao--compacto" href="#/habilidade/${fig.codigo}" data-ir>Ir para habilidade</a>
        <button class="botao botao--fantasma botao--compacto" data-fechar>Fechar</button>
      </div>
    </div>`);
  el.querySelector('[data-fechar]').addEventListener('click', fechar);
  el.querySelector('[data-ir]').addEventListener('click', fechar);
}

export async function render(container) {
  const [habilidades, dominio] = await Promise.all([listarHabilidades(), listarDominioHab()]);
  const figs = figurinhasDoAlbum(habilidades, dominio);
  const res = resumoAlbum(figs);
  const pct = res.total ? Math.round((res.coladas / res.total) * 100) : 0;

  container.innerHTML = `
    <div class="pilha">
      <div class="linha linha--entre">
        <h1>Álbum de figurinhas</h1>
        <a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar</a>
      </div>
      <section class="card pilha-sm">
        <div class="linha linha--entre">
          <strong>${res.coladas} de ${res.total} coladas</strong>
          <span class="pequeno suave">${pct}%</span>
        </div>
        <div class="barra-progresso" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="pequeno suave">Cada habilidade dominada cola uma figurinha geométrica nova no seu álbum.</p>
      </section>
      ${res.porBimestre.map((b) => `
        <section class="pilha-sm" data-bimestre="${b.bimestre}">
          <div class="linha linha--entre">
            <h2>${NOME_BIMESTRE[b.bimestre]}</h2>
            <span class="pequeno suave">${b.coladas}/${b.total}</span>
          </div>
          <div class="album-grade">
            ${b.itens.map((f) => `
              <button type="button" class="figurinha ${f.colada ? 'figurinha--colada' : 'figurinha--falta'}"
                data-cod="${esc(f.codigo)}" aria-label="Figurinha ${f.etiqueta}: ${esc(f.titulo)} (${f.colada ? 'colada' : 'faltando'})">
                <span class="figurinha__num">${f.etiqueta}</span>
                ${svgFigurinha(f)}
                <span class="figurinha__cod">${esc(f.codigo)}</span>
              </button>`).join('')}
          </div>
        </section>`).join('')}
    </div>`;

  const mapa = new Map(figs.map((f) => [f.codigo, f]));
  container.querySelectorAll('.figurinha').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fig = mapa.get(btn.dataset.cod);
      if (fig) abrirDetalhe(fig);
    });
  });
}
