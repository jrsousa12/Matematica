// Tela dos Laboratórios Interativos (Etapa 9). #/labs lista os 12; #/labs/<id> abre um. Os reformados (com `carregar`) têm
// tela própria na moldura (labs/moldura.js); os outros seguem com o cartão em cima e a lista embaixo até chegar a vez deles
// (materiais/plano-laboratorios-e-jogos.md).

import { LABS, montarLab } from './labs-jogos.js';
import { obterFeitos } from '../db/conquistas-repo.js';
import { esc } from './comum.js';
import { avisarConquistas } from './conquista-aviso.js';
import { cartaoLab } from './labs/cartao.js';
import { abrirLab } from './labs/moldura.js';

export async function render(container, params, ctx = {}) {
  const i = LABS.findIndex((l) => l.id === params[0]);
  const atual = LABS[i];
  if (atual?.carregar) { await abrirLab(container, atual, LABS[(i + 1) % LABS.length], ctx); return; }
  const feitos = await obterFeitos();
  container.innerHTML = `<div class="pilha">
    <h1 class="sr">Laboratórios interativos</h1>
    ${atual ? `<section class="card pilha-sm"><span class="rotulo">${esc(atual.sub)}</span><h2>${esc(atual.titulo)}</h2><div id="lab-palco"></div></section>` : ''}
    <div class="labs-grade">${LABS.map((l) => cartaoLab(l, feitos, { ativo: l === atual, sub: true })).join('')}</div>
  </div>`;
  if (!atual) return;
  const palco = container.querySelector('#lab-palco');
  montarLab(atual.id, palco);
  const usar = () => avisarConquistas('usados', `lab-${atual.id}`); // só abrir não conta: precisa mexer
  ['click', 'change'].forEach((ev) => palco.addEventListener(ev, usar, { once: true }));
}
