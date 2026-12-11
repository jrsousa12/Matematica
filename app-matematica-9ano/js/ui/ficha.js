// Ficha-resumo de uma habilidade: o que as lições dizem e as contas dos exemplos, numa página só para reler.

import { listarLicoesHab, listarHabilidades } from '../db/hab-repo.js';
import { esc } from './comum.js';

const resposta = (passos) => (passos.find((p) => /^Resposta:/i.test(p)) || '').replace(/^Resposta:\s*/i, '');

function blocoLicao(l) {
  const textos = l.telas.filter((t) => t.tipo === 'texto').map((t) => `<p>${t.texto}</p>`).join('');
  const exemplos = l.telas.filter((t) => t.tipo === 'exemplo').map((t) => `<li><strong>${t.enunciado}</strong>
    ${resposta(t.passos) ? `<br><span class="pequeno">Resposta: ${resposta(t.passos)}</span>` : ''}</li>`).join('');
  return `<section class="card pilha-sm"><h2>${esc(l.titulo)}</h2>${textos}
    ${exemplos ? `<h3 class="rotulo">Exemplos</h3><ul class="lista-exemplos">${exemplos}</ul>` : ''}
    <a class="botao botao--fantasma botao--compacto" href="#/licao/${l.id}">Reabrir a lição</a></section>`;
}

export async function render(container, params, { navegar }) {
  const codigo = params[0];
  const hab = (await listarHabilidades()).find((h) => h.codigo === codigo);
  const licoes = (await listarLicoesHab()).filter((l) => l.habilidade === codigo).sort((a, b) => a.id.localeCompare(b.id));
  if (!hab || !licoes.length) return navegar('mapa');
  container.innerHTML = `<div class="pilha">
    <div class="pilha-sm"><span class="rotulo">Ficha-resumo · ${esc(codigo)}</span><h1>${esc(hab.titulo)}</h1></div>
    ${licoes.map(blocoLicao).join('')}
    <a class="botao botao--fantasma" href="#/habilidade/${esc(codigo)}">Voltar à habilidade</a></div>`;
}
