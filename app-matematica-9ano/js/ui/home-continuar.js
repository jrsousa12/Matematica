// Início (P3b): mini-constelação do bimestre atual e o botão "Continuar" (o único botão amarelo da tela).

import { constelacao, estadoEstrela, linhaLigada, contagemBimestre } from '../motor/ceu.js';
import { planoContinuar } from '../motor/continuar.js';
import { esc, NOME_BIMESTRE } from './comum.js';
import { ICONES } from './icones.js';
import { estrela } from './ceu-mapa.js';
import { visualAtual } from './visual.js';
import { rabiscoCadernoSvg } from './visuais-ilustra.js';

// A constelação do bimestre da habilidade atual: "N de M" no topo, a estrela de agora pulsando, toque abre o Mapa.
export function htmlMiniCeu(bimestres, atual) {
  const b = atual && bimestres.find((x) => x.habilidades.some((h) => h.codigo === atual.codigo));
  if (!b) return '';
  const pos = constelacao(b.habilidades.length, b.numero);
  const estados = b.habilidades.map(estadoEstrela);
  const c = contagemBimestre(b.habilidades);
  const linhas = pos.slice(1).map((p, i) => `<line class="ceu-linha${linhaLigada(estados[i], estados[i + 1]) ? ' ceu-linha--ligada' : ''}"
    x1="${pos[i].x}" y1="${pos[i].y}" x2="${p.x}" y2="${p.y}"/>`).join('');
  const i = b.habilidades.findIndex((h) => h.codigo === atual.codigo);
  const agora = `<circle class="estrela__agora" cx="${pos[i].x}" cy="${pos[i].y}" r="5"/>`;
  const nome = NOME_BIMESTRE[b.numero] || `Bimestre ${b.numero}`;
  return `<a class="home-ceu constelacao" href="#/mapa" style="--bim: var(--bim-${b.numero}, var(--cor-primaria))" data-bimestre="${b.numero}"
    aria-label="Abrir o mapa completo. ${nome}: ${c.acesas} de ${c.total} estrelas acesas. Agora: ${esc(atual.titulo)}">
    <span class="constelacao__cab"><strong>${nome}</strong><span class="pequeno">${c.acesas} de ${c.total} acesas</span></span>
    <svg class="constelacao__svg" viewBox="0 0 100 60" aria-hidden="true">${linhas}${agora}${b.habilidades.map((h, k) => estrela(h, pos[k], estados[k])).join('')}</svg>
    <span class="home-ceu__agora pequeno">Agora: ${esc(atual.titulo)}</span></a>`;
}

// Bloco com o texto do momento e o botão (o texto vem de planoContinuar).
export function htmlContinuar(r) {
  const p = planoContinuar(r);
  const bim = r.habilidade ? ` data-bimestre="${r.habilidade.bimestre}"` : '';
  const rabisco = visualAtual() === 'caderno' ? rabiscoCadernoSvg() : '';
  const b = p.botao;
  const botao = !b ? '' : b.href ? `<a class="botao botao--claro" href="${b.href}">${esc(b.texto)}</a>`
    : `<button class="botao" data-acao="${b.acao}">${esc(b.texto)}</button>`;
  return `<section class="lousa__missao"${bim}>${rabisco}
    <span class="rotulo">${ICONES.alvo} ${esc(p.rotulo)}</span>
    ${p.titulo ? `<h2>${esc(p.titulo)}</h2>` : ''}<p>${esc(p.texto)}</p>${botao}</section>`;
}
