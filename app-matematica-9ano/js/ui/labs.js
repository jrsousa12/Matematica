// Tela dos Laboratórios Interativos (Etapa 9, reformados na L1 a L6). #/labs lista os 12; #/labs/<id> abre um, em tela própria,
// na moldura (labs/moldura.js). Plano: materiais/plano-laboratorios-e-jogos.md.

import { LABS } from './labs-jogos.js';
import { obterFeitos } from '../db/conquistas-repo.js';
import { cartaoLab } from './labs/cartao.js';
import { abrirLab } from './labs/moldura.js';

export async function render(container, params, ctx = {}) {
  const i = LABS.findIndex((l) => l.id === params[0]);
  if (i >= 0) { await abrirLab(container, LABS[i], LABS[(i + 1) % LABS.length], ctx); return; }
  const feitos = await obterFeitos();
  container.innerHTML = `<div class="pilha">
    <h1 class="sr">Laboratórios interativos</h1>
    <div class="labs-grade">${LABS.map((l) => cartaoLab(l, feitos, { sub: true })).join('')}</div>
  </div>`;
}
