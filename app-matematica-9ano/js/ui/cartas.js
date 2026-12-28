// Telas de Cartas colecionáveis (F7.6) e Ranking no aparelho (F7.4).

import * as repo from '../db/progress-repo.js';
import { cartasDoBau } from '../db/bau-repo.js';
import { contarAcertos, cartasDesbloqueadas, cartasNovas, proximaCarta, rankingAparelho } from '../motor/cartas.js';
import { acabamentoAtual, acertosDoNivel, proximoDaCarta } from '../motor/acabamentos.js';
import { obterEscolhas } from '../db/acabamentos-repo.js';
import { carregarCartas } from '../util/extras.js';
import { desenhoCarta, enderecoCarta, cartaViva } from './cartas-svg.js';
import { htmlNiveis, htmlEscolha, htmlQuadro, ligarEscolha } from './acabamento-escolha.js';
import { esc, abrirModal, plural, formatarNumero } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

// Junta a cada carta o acabamento que aparece e o que falta para o próximo.
const vestir = (lista, escolhas, acertos, doBau) => lista.map((c) => ({
  ...c, acabamento: acabamentoAtual(c.nivel, escolhas[c.id]), proximo: proximoDaCarta(c.meta, acertos, doBau.includes(c.id)), acertos
}));

const faltam = (n) => (n === 1 ? 'Falta 1 acerto' : `Faltam ${formatarNumero(n)} acertos`);
const barra = (acertos, meta) => `<div class="barra-progresso barra-carta" aria-hidden="true"><span style="width:${Math.round((acertos / meta) * 100)}%"></span></div>`;

function textoProximo(c) {
  if (!c.ganha) return `Chegue a ${formatarNumero(c.meta)} acertos no app para ganhar esta carta. ${faltam(c.meta - c.acertos)}.`;
  return c.proximo ? `${faltam(c.proximo.faltam)} para o ${c.proximo.nome}.` : 'Você tem todos os acabamentos!';
}

function abrirCarta(c, naGrade) {
  const endereco = (id) => enderecoCarta(c, id);
  const vivo = (id) => cartaViva(c, id);
  const { el, fechar } = abrirModal(`<div class="pilha-sm centro carta-aberta">
    <span class="rotulo">${c.ganha ? `${esc(c.tema)} · ${esc(c.epoca)}` : `${formatarNumero(c.meta)} acertos`}</span>
    <div class="carta__desenho">${c.ganha ? vivo(c.acabamento) : desenhoCarta(c, null, 160)}</div><h2>${esc(c.ganha ? c.nome : 'Carta bloqueada')}</h2>
    ${c.ganha ? `<p class="pequeno">${esc(c.fato)}</p>` : ''}
    ${htmlEscolha({ nivel: c.nivel, atual: c.acabamento, endereco, condicao: (a) => `${acertosDoNivel(c.meta, a.nivel)} acertos` })}
    <p class="pequeno suave">${textoProximo(c)}</p>${c.ganha ? '' : barra(c.acertos, c.meta)}
    <button type="button" class="botao botao--fantasma botao--compacto" data-f>Fechar</button></div>`);
  el.querySelector('[data-f]').onclick = fechar;
  ligarEscolha(el, { chave: c.id, palco: el.querySelector('.carta__desenho'), vivo, naGrade, endereco, aoTrocar: (id) => { c.acabamento = id; } });
}

// No alto da coleção: a sombra da próxima carta e quanto falta para ela.
function htmlProxima(prox, acertos) {
  if (!prox) return `<section class="card pilha-sm"><h2>Você tem todas as cartas!</h2>
    <p class="pequeno suave">São ${plural(acertos, 'acerto', 'acertos')}. Continue acertando para liberar os acabamentos Vitral e Metálico.</p></section>`;
  return `<section class="card proxima-carta">${desenhoCarta(prox.carta, null, 92)}<div class="pilha-sm"><h2>Próxima carta</h2>
    <p>${faltam(prox.faltam)}</p>${barra(acertos, prox.carta.meta)}
    <p class="pequeno suave">${formatarNumero(acertos)} de ${formatarNumero(prox.carta.meta)}</p></div></section>`;
}

export async function renderCartas(container) {
  const [respostas, cartas, doBau, escolhas] = await Promise.all([repo.listarRespostas(), carregarCartas(), cartasDoBau(), obterEscolhas()]);
  const acertos = contarAcertos(respostas);
  const lista = vestir(cartasDesbloqueadas(cartas, acertos, doBau), escolhas, acertos, doBau);
  const ganhas = lista.filter((c) => c.ganha).length;
  const prox = proximaCarta(cartas, acertos, doBau);

  container.innerHTML = `<div class="pilha">
    <h1 class="sr">Cartas colecionáveis</h1>
    ${htmlProxima(prox, acertos)}
    <div class="linha linha--entre"><h2>Sua coleção</h2><span class="pequeno suave" id="cartas-conta">${ganhas} de ${lista.length} cartas</span></div>
    <div class="album-grade">
      ${lista.map((c) => `<button type="button" class="figurinha clicavel ${c.ganha ? 'figurinha--colada' : 'figurinha--falta'}" data-c="${c.id}">
        <span class="figurinha__num">${formatarNumero(c.meta)} acertos</span>${htmlQuadro(desenhoCarta(c, c.acabamento, 84), c.ganha)}${htmlNiveis(c.nivel)}
        <span class="figurinha__cod">${esc(c.ganha ? c.nome : 'Bloqueada')}</span></button>`).join('')}
    </div></div>`;

  const mapa = new Map(lista.map((c) => [c.id, c]));
  container.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
    const c = mapa.get(b.dataset.c);
    if (c) abrirCarta(c, b.querySelector('img'));
  }));
}

// Resultado da sessão: cartão "Carta nova!" quando os acertos desta sessão alcançaram a meta de uma carta.
export async function blocoCartaNova(r) {
  if (!r || r.tipo === 'diagnostica' || !r.acertos) return { html: '', cartas: [] };
  const [respostas, cartas, doBau] = await Promise.all([repo.listarRespostas(), carregarCartas(), cartasDoBau()]);
  const depois = contarAcertos(respostas);
  const ids = cartasNovas(cartas, depois - r.acertos, depois, doBau).map((c) => c.id);
  const novas = vestir(cartasDesbloqueadas(cartas, depois, doBau).filter((c) => ids.includes(c.id)), {}, depois, doBau);
  if (!novas.length) return { html: '', cartas: [] };
  const html = `<button type="button" class="card card--destaque centro pilha-sm recompensa carta-nova" data-som="nivel" data-festa data-carta-nova>
    <h2>${novas.length > 1 ? `${novas.length} cartas novas!` : 'Carta nova!'}</h2>
    <div class="carta-nova__desenhos">${novas.map((c) => desenhoCarta(c, c.acabamento, 96)).join('')}</div>
    <p>${novas.map((c) => `<strong>${esc(c.nome)}</strong>`).join(', ')}</p>
    <span class="pequeno suave">Toque para ver a carta.</span></button>`;
  return { html, cartas: novas };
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
    <h1 class="sr">Recordes no aparelho</h1>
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
