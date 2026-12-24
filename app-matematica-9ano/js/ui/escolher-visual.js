// Tela de escolha do visual com prévia (#/visual — Etapa 2 do V6). Só no app de teste (P1e); no principal leva a Configurações.

import { gravarVisual, visuaisLiberados } from '../db/preferencias.js';
import { VISUAIS, visualAtual, aplicarVisual } from './visual.js';
import { previaVisualSvg } from './visuais-ilustra.js';
import { toast } from './comum.js';

const DESCRICOES = {
  ceu: 'Céu estrelado à noite com estrelas por habilidade e folha limpa para estudar.',
  caderno: 'Folha quadriculada com espiral, margem vermelha, post-its e marca-texto.',
  arquipelago: 'Ilhas no mar azul, placas de pergaminho, bandeira da missão e farol.'
};

export async function render(container) {
  if (visuaisLiberados().length === 1) { location.hash = '#/configuracoes'; return; }
  const desenhar = () => {
    const atual = visualAtual();
    container.innerHTML = `<div class="pilha">
      <div class="linha linha--entre">
        <h1>Escolha o visual</h1>
        <a class="botao botao--fantasma botao--compacto" href="#/configuracoes">Voltar</a>
      </div>
      <p class="pequeno suave">Você pode trocar quando quiser. Seus pontos, missões e progresso continuam iguais.</p>
      <div class="grade-2">
        ${Object.entries(VISUAIS).map(([id, v]) => `
          <section class="card pilha-sm ${id === atual ? 'card--destaque' : ''}">
            ${previaVisualSvg(id)}
            <div class="linha linha--entre">
              <h2>${v.nome}</h2>
              ${id === atual ? '<span class="rotulo">Em uso</span>' : ''}
            </div>
            <p class="pequeno suave">${DESCRICOES[id]}</p>
            <button type="button" class="botao ${id === atual ? 'botao--secundario' : ''}" data-vis="${id}" ${id === atual ? 'disabled' : ''}>
              ${id === atual ? 'Visual ativo' : `Usar ${v.nome}`}
            </button>
          </section>`).join('')}
      </div></div>`;
    container.querySelectorAll('[data-vis]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.vis;
        gravarVisual(id, Object.keys(VISUAIS));
        aplicarVisual(id);
        toast(`Visual ${VISUAIS[id].nome} ativado!`);
        desenhar();
      };
    });
  };
  desenhar();
}
