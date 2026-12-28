// Tela do Álbum de figurinhas (F7.5): 1 figurinha por habilidade, colada com a medalha de bronze; prata e ouro liberam acabamentos.

import { listarHabilidades, listarDominioHab } from '../db/hab-repo.js';
import { figurinhasDoAlbum, resumoAlbum } from '../motor/album.js';
import { acabamentoAtual, ACABAMENTOS } from '../motor/acabamentos.js';
import { obterEscolhas } from '../db/acabamentos-repo.js';
import { svgFigurinha, enderecoFigurinha, figurinhaViva } from './album-svg.js';
import { htmlNiveis, htmlEscolha, htmlQuadro, ligarEscolha } from './acabamento-escolha.js';
import { esc, abrirModal, NOME_BIMESTRE } from './comum.js';
import { nomeCurto } from './nomes-curtos.js';

function textoStatus(fig) {
  if (!fig.nivel) return 'Ainda faltando. Ganhe a medalha de bronze nesta habilidade para colar: 60% de acerto nas últimas 10 questões.';
  const prox = ACABAMENTOS[fig.nivel];
  return prox ? `A medalha de ${prox.medalha} libera o ${prox.nome}.` : 'Você tem todos os acabamentos!';
}

function abrirDetalhe(fig, naGrade) {
  const endereco = (id) => enderecoFigurinha(fig.codigo, id);
  const vivo = (id) => figurinhaViva(fig.codigo, id);
  const { el, fechar } = abrirModal(`
    <div class="pilha-sm centro" data-bimestre="${fig.bimestre}">
      <span class="rotulo">${esc(fig.etiqueta)} · ${esc(fig.codigo)}</span>
      <div class="figurinha-modal ${fig.colada ? 'figurinha--colada' : 'figurinha--falta'}">${fig.nivel ? vivo(fig.acabamento) : svgFigurinha(fig.codigo, null)}</div>
      <h2>${esc(fig.titulo)}</h2>
      <p class="pequeno">${esc(fig.eixoNome)} · ${NOME_BIMESTRE[fig.bimestre]}</p>
      ${htmlEscolha({ nivel: fig.nivel, atual: fig.acabamento, endereco, condicao: (a) => a.medalha })}
      <p class="pequeno suave">${textoStatus(fig)}</p>
      <div class="linha linha--centro">
        <a class="botao botao--secundario botao--compacto" href="#/habilidade/${fig.codigo}" data-ir>Ir para habilidade</a>
        <button class="botao botao--fantasma botao--compacto" data-fechar>Fechar</button>
      </div>
    </div>`);
  el.querySelector('[data-fechar]').addEventListener('click', fechar);
  el.querySelector('[data-ir]').addEventListener('click', fechar);
  ligarEscolha(el, { chave: fig.codigo, palco: el.querySelector('.figurinha-modal'), vivo, naGrade, endereco, aoTrocar: (id) => { fig.acabamento = id; } });
}

export async function render(container) {
  const [habilidades, dominio, escolhas] = await Promise.all([listarHabilidades(), listarDominioHab(), obterEscolhas()]);
  const figs = figurinhasDoAlbum(habilidades, dominio).map((f) => ({ ...f, acabamento: acabamentoAtual(f.nivel, escolhas[f.codigo]) }));
  const res = resumoAlbum(figs);
  const pct = res.total ? Math.round((res.coladas / res.total) * 100) : 0;

  container.innerHTML = `
    <div class="pilha">
      <div class="linha linha--entre">
        <h1 class="sr">Álbum de figurinhas</h1>
      </div>
      <section class="card pilha-sm">
        <div class="linha linha--entre">
          <strong>${res.coladas} de ${res.total} coladas</strong>
          <span class="pequeno suave">${pct}%</span>
        </div>
        <div class="barra-progresso" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="pequeno suave">A medalha de bronze cola a figurinha. Prata e ouro liberam acabamentos novos.</p>
      </section>
      ${res.porBimestre.map((b) => `
        <section class="pilha-sm" data-bimestre="${b.bimestre}">
          <div class="linha linha--entre">
            <h2>${NOME_BIMESTRE[b.bimestre]}</h2>
            <span class="pequeno suave">${b.coladas}/${b.total}</span>
          </div>
          <div class="album-grade">
            ${b.itens.map((f) => `
              <button type="button" class="figurinha clicavel ${f.colada ? 'figurinha--colada' : 'figurinha--falta'}"
                data-cod="${esc(f.codigo)}" aria-label="Figurinha ${f.etiqueta}: ${esc(f.titulo)} (${f.colada ? 'colada' : 'faltando'})">
                <span class="figurinha__num">${esc(f.codigo)}</span>
                ${htmlQuadro(svgFigurinha(f.codigo, f.acabamento), f.colada)}
                ${htmlNiveis(f.nivel)}
                <span class="figurinha__cod">${esc(nomeCurto(f.codigo, f.titulo))}</span>
              </button>`).join('')}
          </div>
        </section>`).join('')}
    </div>`;

  const mapa = new Map(figs.map((f) => [f.codigo, f]));
  container.querySelectorAll('.figurinha').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fig = mapa.get(btn.dataset.cod);
      if (fig) abrirDetalhe(fig, btn.querySelector('img'));
    });
  });
}
