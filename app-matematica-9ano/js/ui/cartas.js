// Telas de Cartas colecionáveis (F7.6) e Ranking no aparelho (F7.4).

import * as repo from '../db/progress-repo.js';
import { cartasDoBau } from '../db/bau-repo.js';
import { contarAcertos, cartasDesbloqueadas, cartasNovas, proximaCarta, rankingAparelho } from '../motor/cartas.js';
import { carregarCartas } from '../util/extras.js';
import { desenhoCarta } from './cartas-svg.js';
import { esc, abrirModal, plural } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

function abrirCarta(c) {
  const { el, fechar } = abrirModal(`<div class="pilha-sm centro carta-aberta">
    <span class="rotulo">${c.ganha ? `${esc(c.tema)} · ${esc(c.epoca)}` : `${c.meta} acertos`}</span>
    <div class="carta__desenho">${desenhoCarta(c, c.ganha, 96)}</div><h2>${esc(c.ganha ? c.nome : 'Carta bloqueada')}</h2>
    <p class="pequeno">${c.ganha ? esc(c.fato) : `Chegue a ${c.meta} acertos no app para ganhar esta carta.`}</p>
    <button type="button" class="botao botao--fantasma botao--compacto" data-f>Fechar</button></div>`);
  el.querySelector('[data-f]').onclick = fechar;
}

export async function renderCartas(container) {
  const [respostas, cartas, doBau] = await Promise.all([repo.listarRespostas(), carregarCartas(), cartasDoBau()]);
  const acertos = contarAcertos(respostas);
  const lista = cartasDesbloqueadas(cartas, acertos, doBau);
  const ganhas = lista.filter((c) => c.ganha).length;
  const prox = proximaCarta(cartas, acertos, doBau);

  container.innerHTML = `<div class="pilha">
    <div class="linha linha--entre"><h1>Cartas colecionáveis</h1><a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar</a></div>
    <section class="card pilha-sm"><strong>${ganhas} de ${lista.length} cartas</strong>
      <p class="pequeno suave">Você tem ${plural(acertos, 'acerto', 'acertos')}. ${prox ? `Faltam ${prox.faltam} para a próxima carta.` : 'Você tem todas as cartas!'}
      Cada carta traz uma pessoa importante da história da Matemática.</p></section>
    <div class="album-grade">
      ${lista.map((c) => `<button type="button" class="figurinha ${c.ganha ? 'figurinha--colada' : 'figurinha--falta'}" data-c="${c.id}">
        <span class="figurinha__num">${c.meta} acertos</span>${desenhoCarta(c, c.ganha, 48)}
        <span class="figurinha__cod">${esc(c.ganha ? c.nome : 'Bloqueada')}</span></button>`).join('')}
    </div></div>`;

  const mapa = new Map(lista.map((c) => [c.id, c]));
  container.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
    const c = mapa.get(b.dataset.c);
    if (c) abrirCarta(c);
  }));
}

// Resultado da sessão: cartão "Carta nova!" quando os acertos desta sessão alcançaram a meta de uma carta.
export async function blocoCartaNova(r) {
  if (!r || r.tipo === 'diagnostica' || !r.acertos) return { html: '', cartas: [] };
  const [respostas, cartas, doBau] = await Promise.all([repo.listarRespostas(), carregarCartas(), cartasDoBau()]);
  const depois = contarAcertos(respostas);
  const novas = cartasNovas(cartas, depois - r.acertos, depois, doBau);
  if (!novas.length) return { html: '', cartas: [] };
  const html = `<button type="button" class="card card--destaque centro pilha-sm recompensa carta-nova" data-som="nivel" data-festa data-carta-nova>
    <h2>${novas.length > 1 ? `${novas.length} cartas novas!` : 'Carta nova!'}</h2>
    <div class="carta-nova__desenhos">${novas.map((c) => desenhoCarta(c, true, 64)).join('')}</div>
    <p>${novas.map((c) => `<strong>${esc(c.nome)}</strong>`).join(', ')}</p>
    <span class="pequeno suave">Toque para ver a carta.</span></button>`;
  return { html, cartas: novas.map((c) => ({ ...c, ganha: true })) };
}

export function ligarCartaNova(container, cartas) {
  container.querySelector('[data-carta-nova]')?.addEventListener('click', (e) => { e.stopPropagation(); abrirCarta(cartas[0]); });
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
