// Resultado na Constelação (V6.3b): blocos "O que você treinou hoje" e "Para revisar" e as recompensas
// que chegam uma por vez (0,5 s cada; um toque pula). Só monta HTML e revela; as contas vêm de motor/treinou.js.

import { treinouHoje, paraRevisar } from '../motor/treinou.js';
import { hoje, parseDia } from '../util/datas.js';
import { esc, plural } from './comum.js';
import { tocarSe } from './som.js';
import { confete } from './festa.js';
import { ICONES } from './icones.js';

// Números que sobem contando (P7b-3): "+N" vai de 0 a N em ~0,8 s e um brilho passa pelo cartão.
function contar(el) {
  const alvo = Number(/\d+/.exec(el.textContent)?.[0]);
  if (!alvo) return;
  const t0 = performance.now();
  const passo = (t) => {
    if (!el.isConnected) return;
    const p = Math.min((t - t0) / 800, 1);
    el.textContent = `+${Math.round(alvo * (1 - (1 - p) ** 3))}`;
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function blocoTreinou(r, titulos) {
  const lista = treinouHoje(r.itens);
  if (!lista.length) return '';
  return `<section class="card pilha-sm"><h2>O que você treinou hoje</h2>
    <ul class="lista-simples">${lista.map((x) => `<li><strong>${esc(titulos.get(x.habilidade) || x.habilidade)}</strong>:
      ${x.acertos} de ${x.total} certas</li>`).join('')}</ul></section>`;
}

export function blocoRevisar(r) {
  const rev = paraRevisar(r.itens, r.tipo, hoje());
  if (!rev) return '';
  const dia = SEMANA[parseDia(rev.quando).getDay()];
  return `<section class="card pilha-sm"><h2>Para revisar</h2>
    <p>${plural(rev.quantidade, 'questão volta', 'questões voltam')} amanhã (${dia}) na sua revisão.
    <span class="suave">Errar não tira nada: é assim que a memória fixa.</span></p></section>`;
}

// Mostra cada `.recompensa` em sequência. Um toque na tela mostra todas. Sem animação, todas de uma vez.
export function revelarRecompensas(container, tipoSessao) {
  const itens = [...container.querySelectorAll('.recompensa')];
  itens.forEach((el) => el.classList.add('recompensa--espera'));
  const mostrar = (el, animar) => {
    el.classList.remove('recompensa--espera');
    if (el.dataset.som) tocarSe({ tipo: tipoSessao }, el.dataset.som);
    if (el.hasAttribute('data-festa')) confete(el); // F7.1: só nos momentos grandes
    const xp = el.querySelector('.indicador--xp');
    if (animar) el.querySelectorAll('.indicador--xp strong, .indicador--moeda strong').forEach(contar);
    if (animar && xp) xp.classList.add('indicador--brilha');
    if (animar && xp && !xp.dataset.voou) {
      xp.dataset.voou = '1';
      const est = document.createElement('span');
      est.className = 'estrela-xp';
      est.setAttribute('aria-hidden', 'true');
      est.innerHTML = ICONES.estrela;
      xp.appendChild(est);
      setTimeout(() => est.remove(), 900);
    }
  };
  const raiz = document.documentElement.dataset;
  const parado = raiz.animacoes === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (parado) { itens.forEach((el) => mostrar(el, false)); return; }
  let fila = [...itens];
  const proximo = () => {
    if (!container.isConnected || !fila.length) return;
    mostrar(fila.shift(), true);
    setTimeout(proximo, 500);
  };
  container.addEventListener('click', () => { fila.forEach((el) => mostrar(el, false)); fila = []; }, { once: true });
  proximo();
}
