// Telas de Cartas colecionáveis (F7.6) e Ranking no aparelho (F7.4).

import * as repo from '../db/progress-repo.js';
import { CARTAS, cartasDesbloqueadas, rankingAparelho } from '../motor/cartas.js';
import { esc, abrirModal } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

function svgCarta(ganha, idx) {
  const cor = ganha ? 'var(--primaria)' : 'var(--texto-suave)';
  const forma = idx % 3 === 0
    ? `<circle cx="32" cy="26" r="10" fill="${cor}" opacity="0.22" stroke="${cor}" stroke-width="2.4"/><path d="M16 52c2-9 30-9 32 0" fill="none" stroke="${cor}" stroke-width="2.4" stroke-linecap="round"/>`
    : idx % 3 === 1
      ? `<polygon points="32,12 48,46 16,46" fill="${cor}" opacity="0.2" stroke="${cor}" stroke-width="2.4" stroke-linejoin="round"/>`
      : `<rect x="18" y="16" width="28" height="32" rx="6" fill="${cor}" opacity="0.2" stroke="${cor}" stroke-width="2.4"/><path d="M24 28h16M24 36h10" stroke="${cor}" stroke-width="2.2" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">${forma}</svg>`;
}

export async function renderCartas(container) {
  const respostas = await repo.listarRespostas();
  const acertos = respostas.filter((r) => r.correta && r.origem !== 'diagnostica').length;
  const lista = cartasDesbloqueadas(acertos);
  const ganhas = lista.filter((c) => c.ganha).length;

  container.innerHTML = `<div class="pilha">
    <div class="linha linha--entre"><h1>Cartas colecionáveis</h1><a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar</a></div>
    <section class="card pilha-sm"><strong>${ganhas} de ${CARTAS.length} cartas</strong>
      <p class="pequeno suave">Você tem ${acertos} acertos acumulados. Cada marca desbloqueia uma figura histórica da Matemática.</p></section>
    <div class="album-grade">
      ${lista.map((c, i) => `<button type="button" class="figurinha ${c.ganha ? 'figurinha--colada' : 'figurinha--falta'}" data-c="${c.id}">
        <span class="figurinha__num">${c.meta} acertos</span>${svgCarta(c.ganha, i)}
        <span class="figurinha__cod">${esc(c.ganha ? c.nome : 'Bloqueada')}</span></button>`).join('')}
    </div></div>`;

  const mapa = new Map(lista.map((c, i) => [c.id, { ...c, i }]));
  container.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
    const c = mapa.get(b.dataset.c);
    if (!c) return;
    const { el, fechar } = abrirModal(`<div class="pilha-sm centro">
      <span class="rotulo">${esc(c.tema)} · ${esc(c.epoca)}</span>
      ${svgCarta(c.ganha, c.i)}<h2>${esc(c.ganha ? c.nome : 'Carta bloqueada')}</h2>
      <p class="pequeno">${c.ganha ? esc(c.fato) : `Acerte ${c.meta} questões no app para desbloquear esta carta.`}</p>
      <button type="button" class="botao botao--fantasma botao--compacto" data-f>Fechar</button></div>`);
    el.querySelector('[data-f]').onclick = fechar;
  }));
}

export async function renderRanking(container) {
  const [sessoes, progresso, recorde] = await Promise.all([
    repo.listarSessoes(), repo.obterProgresso(), repo.obterConfig('recorde_relampago')
  ]);
  const r = rankingAparelho(sessoes, progresso, recorde);
  container.innerHTML = `<div class="pilha">
    <div class="linha linha--entre"><h1>Recordes no aparelho</h1><a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar</a></div>
    <div class="indicadores">
      <div class="indicador"><strong>${r.xpTotal}</strong><span class="pequeno">XP total</span></div>
      <div class="indicador"><strong>${r.maiorSequencia}</strong><span class="pequeno">maior sequência</span></div>
      <div class="indicador"><strong>${r.recordeRelampago}</strong><span class="pequeno">recorde 60s</span></div>
    </div>
    <section class="card pilha-sm"><h2>Melhores sessões por XP</h2>
      ${r.topXp.length ? `<ol class="lista-simples">${r.topXp.map((s) => `<li><strong>+${s.xp_ganho} XP</strong> · ${s.acertos}/${s.total} acertos (${formatarDiaBr(s.data)})</li>`).join('')}</ol>` : '<p class="pequeno suave">Nenhuma sessão registrada ainda.</p>'}
    </section>
    <section class="card pilha-sm"><h2>Melhores aproveitamentos</h2>
      ${r.melhorPct.length ? `<ol class="lista-simples">${r.melhorPct.map((s) => `<li><strong>${s.pct}%</strong> (${s.acertos}/${s.total}) · ${formatarDiaBr(s.data)}</li>`).join('')}</ol>` : '<p class="pequeno suave">Conclua uma sessão de 5+ questões para aparecer aqui.</p>'}
    </section></div>`;
}
