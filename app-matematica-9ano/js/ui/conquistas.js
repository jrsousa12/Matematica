// Conquistas nas telas: grade no Perfil (as que faltam em cinza, com quanto falta), janela ao tocar e "Nova conquista" no Resultado.
// Contas em js/motor/conquistas.js, desenhos em conquistas-desenho.js. Prévia: https://claude.ai/artifact/86iWhjpgMX8ngMYKRzPmy6 (opção A).

import { resumoConquistas } from '../motor/conquistas.js';
import { desenhoConquista } from './conquistas-desenho.js';
import { abrirModal, esc, formatarNumero } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

const barra = (p) => `<span class="barra-progresso" aria-hidden="true"><span style="width:${p.percentual}%"></span></span>`;
const conta = (p) => `${formatarNumero(p.tem)} de ${formatarNumero(p.meta)} ${p.unidade}`;

function situacao(c) {
  if (c.ganha) return `<small>${c.data ? formatarDiaBr(c.data) : 'Ganha'}</small>`;
  return c.progresso ? `<small>${conta(c.progresso)}</small>${barra(c.progresso)}` : '<small>Falta ganhar</small>';
}

function cartaoPerto(c) {
  if (!c) return '';
  const faltam = c.progresso.meta - c.progresso.tem;
  return `<div class="card conquista-perto" data-perto="${c.id}">${desenhoConquista(c.id, false)}
    <div><strong>Mais perto: ${esc(c.titulo)}</strong>
      <p class="pequeno suave">${conta(c.progresso)}. ${faltam === 1 ? 'Falta 1' : `Faltam ${formatarNumero(faltam)}`}.</p>${barra(c.progresso)}</div></div>`;
}

// Seção do Perfil. abertas = 'open' na primeira visita.
export function htmlConquistas(badges, contagens, abertas) {
  const r = resumoConquistas(badges, contagens);
  return `<details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-conquistas" ${abertas}>
    <summary><h2>Conquistas (${r.ganhas} de ${r.total})</h2></summary>
    <div class="conquistas">
      ${r.ganhas === r.total ? '<div class="card"><strong>Todas as conquistas são suas!</strong></div>' : cartaoPerto(r.perto)}
      ${r.grupos.map((g) => `<section class="card" data-grupo="${g.id}">
        <h3>${esc(g.titulo)} <small>${g.ganhas} de ${g.itens.length}</small></h3>
        <div class="conquistas__grade">${g.itens.map((c) => `<button type="button" class="conquista clicavel" data-badge="${c.id}">
          ${desenhoConquista(c.id, c.ganha)}<strong>${esc(c.titulo)}</strong>${situacao(c)}</button>`).join('')}</div>
      </section>`).join('')}
    </div>
  </details>`;
}

export function ligarConquistas(container, badges, contagens) {
  const itens = resumoConquistas(badges, contagens).grupos.flatMap((g) => g.itens);
  container.querySelector('#sec-conquistas').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-badge]');
    if (!botao) return;
    const c = itens.find((i) => i.id === botao.dataset.badge);
    const { el, fechar } = abrirModal(`<div class="pilha-sm centro conquista-aberta">
      ${desenhoConquista(c.id, c.ganha)}<h2>${esc(c.titulo)}</h2>
      <p>${esc(c.ganha ? c.descricao : c.como)}</p>
      ${c.ganha ? (c.data ? `<p class="pequeno suave">Ganha em ${formatarDiaBr(c.data)}</p>` : '')
    : c.progresso ? `<p class="pequeno suave">${conta(c.progresso)}</p>${barra(c.progresso)}` : ''}
      <button type="button" class="botao botao--fantasma botao--compacto" data-f>Fechar</button></div>`);
    el.querySelector('[data-f]').onclick = () => { fechar(); botao.focus(); };
  });
}

// Resultado: um cartão com as conquistas novas da sessão, com o desenho grande.
export function blocoConquistasNovas(badges) {
  if (!badges.length) return '';
  return `<section class="card pilha-sm centro recompensa conquista-nova"><h2>${badges.length === 1 ? 'Nova conquista!' : 'Novas conquistas!'}</h2>
    <div class="conquista-nova__lista">${badges.map((b) => `<div data-nova="${b.id}">${desenhoConquista(b.id)}
      <strong>${esc(b.titulo)}</strong><p class="pequeno">${esc(b.descricao)}</p></div>`).join('')}</div></section>`;
}
