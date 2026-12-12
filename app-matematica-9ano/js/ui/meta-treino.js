// Meta de treino do dia (F5.3): escolha de 5, 10 ou 15 questões e a barra que enche (reaproveita a barra do banco).
// Fica na página da habilidade, junto do treino. A missão do dia continua sendo a meta principal.

import { METAS_TREINO } from '../motor/meta.js';
import { definirMetaTreino } from '../motor/resumo-meta.js';

export function htmlMeta(m) {
  const chips = [null, ...METAS_TREINO].map((v) => `<button type="button" class="botao botao--fantasma botao--compacto" data-meta="${v ?? ''}"
    aria-pressed="${v === m.meta}">${v ?? 'Sem meta'}</button>`).join('');
  const barra = m.meta ? `<p class="pequeno banco__texto">${m.batida ? 'Meta de treino batida!' : 'Meta de treino de hoje'}: ${m.feitas} de ${m.meta} questões</p>
    <div class="banco__barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${m.percentual}">
      <span class="banco__cheio${m.batida ? ' banco__cheio--completo' : ''}" style="width:${m.percentual}%"></span></div>` : '';
  return `<div class="pilha-sm" id="meta-treino"><h3 class="rotulo">Meta extra de treino por dia</h3>
    <div class="linha" role="group" aria-label="Escolha a meta">${chips}</div>${barra}</div>`;
}

export function ligarMeta(container, aoMudar) {
  container.querySelectorAll('[data-meta]').forEach((b) => b.addEventListener('click', async () => {
    await definirMetaTreino(b.dataset.meta ? Number(b.dataset.meta) : null);
    aoMudar();
  }));
}
