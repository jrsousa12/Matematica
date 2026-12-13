// Resultado na Constelação (V6.3b): blocos "O que você treinou hoje" e "Para revisar" e as recompensas
// que chegam uma por vez (0,5 s cada; um toque pula). Só monta HTML e revela; as contas vêm de motor/treinou.js.

import { treinouHoje, paraRevisar } from '../motor/treinou.js';
import { hoje, parseDia } from '../util/datas.js';
import { esc, plural } from './comum.js';
import { tocarSe } from './som.js';
import { confete } from './festa.js';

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
  const mostrar = (el) => {
    el.classList.remove('recompensa--espera');
    if (el.dataset.som) tocarSe({ tipo: tipoSessao }, el.dataset.som);
    if (el.hasAttribute('data-festa')) confete(el); // F7.1: só nos momentos grandes
  };
  const raiz = document.documentElement.dataset;
  const parado = raiz.animacoes === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (parado) { itens.forEach(mostrar); return; }
  let fila = [...itens];
  const proximo = () => {
    if (!container.isConnected || !fila.length) return;
    mostrar(fila.shift());
    setTimeout(proximo, 500);
  };
  container.addEventListener('click', () => { fila.forEach(mostrar); fila = []; }, { once: true });
  proximo();
}
