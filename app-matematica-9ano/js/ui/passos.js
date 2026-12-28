// "Ver passo a passo" (F10.2): quadro que sobe por cima da correção e mostra a resolução um passo de cada vez.
// Aparece na missão, no treino, no exercício guiado e no "Anterior"; nunca antes da resposta nem em prova.
// O alto-falante lê o passo da vez ([data-falar], js/ui/voz.js). Regras puras em js/motor/passos.js.

import { desenhar } from '../figuras/figuras.js';
import { temPassos, ehUltimo, figuraNoPasso, passoAnterior, ladosDaConta } from '../motor/passos.js';
import { botaoOuvir, pararVoz } from './voz.js';

const ESCADA = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g style="stroke:var(--ic-contorno);stroke-width:calc(1.8px * var(--traco-peca, 1));stroke-linejoin:round"><rect x="3" y="15" width="6" height="6" rx="1.4" style="fill:var(--ic-ciano)"/><rect x="9" y="9" width="6" height="12" rx="1.4" style="fill:var(--ic-amarelo)"/><rect x="15" y="3" width="6" height="18" rx="1.4" style="fill:var(--ic-verde)"/></g></svg>';

export const botaoPassos = (q) => (temPassos(q)
  ? `<button type="button" class="botao botao--secundario pp-abrir" data-passos>${ESCADA}<span>Ver passo a passo</span></button>` : '');

function htmlConta(conta) {
  const lados = ladosDaConta(conta);
  return lados ? `<p class="pp-conta pp-conta--igual" data-falar><span>${lados[0]}</span><b> = </b><span>${lados[1]}</span></p>`
    : `<p class="pp-conta" data-falar>${conta}</p>`;
}

function htmlPasso(p, k, agora, ultimo) {
  const html = `<span class="pp-num">${k + 1}</span><p data-falar>${p.texto}</p>${p.conta ? htmlConta(p.conta) : ''}`;
  return `<li class="${agora ? 'pp-agora' : ''}${ultimo ? ' pp-fim' : ''}">${agora ? html : html.replaceAll(' data-falar', '')}</li>`;
}

// Tira a sobra em volta do desenho, para os números ficarem maiores.
function aparar(svg) {
  const c = svg.getBBox();
  svg.setAttribute('viewBox', [c.x - 6, c.y - 6, c.width + 12, c.height + 12].join(' '));
}

export function abrirPassos(passos) {
  let i = 0;
  let figura = null;
  const q = document.createElement('dialog');
  q.className = 'pp-quadro';
  q.setAttribute('aria-labelledby', 'pp-titulo');
  q.dataset.falarArea = '';
  q.innerHTML = `<header><h2 id="pp-titulo">Passo a passo</h2>${botaoOuvir('Ouvir este passo')}
      <button type="button" class="pp-x" data-pp-fechar aria-label="Fechar">×</button></header>
    <figure class="figura pp-figura" hidden></figure>
    <ol class="pp-lista" aria-live="polite" tabindex="-1"></ol>
    <footer><div class="pp-pontos" aria-hidden="true">${passos.map(() => '<i></i>').join('')}</div>
      <button type="button" class="botao botao--secundario" data-pp-volta></button>
      <button type="button" class="botao" data-pp-vai></button></footer>`;
  const el = (s) => q.querySelector(s);

  function mostrarFigura() {
    const nova = figuraNoPasso(passos, i);
    if (nova === figura) return;
    figura = nova;
    const svg = nova ? desenhar(nova).svg : '';
    el('.pp-figura').innerHTML = svg;
    el('.pp-figura').hidden = !svg;
    if (svg) aparar(el('.pp-figura svg'));
  }

  function mostrar() {
    const fim = ehUltimo(passos, i);
    pararVoz();
    mostrarFigura();
    el('.pp-lista').innerHTML = passos.slice(0, i + 1).map((p, k) => htmlPasso(p, k, k === i, ehUltimo(passos, k))).join('');
    q.querySelectorAll('.pp-pontos i').forEach((p, k) => p.classList.toggle('feito', k <= i));
    el('[data-pp-volta]').textContent = fim ? 'Ver de novo' : 'Anterior';
    el('[data-pp-volta]').disabled = i === 0;
    el('[data-pp-vai]').textContent = fim ? 'Entendi' : 'Próximo passo';
    el('[data-pp-vai]').setAttribute('aria-label', fim ? 'Entendi, fechar' : `Próximo passo, ${i + 2} de ${passos.length}`);
    el('.pp-lista').scrollTop = el('.pp-lista').scrollHeight;
  }

  const fechar = () => q.close();
  q.addEventListener('click', (e) => {
    if (e.target === q || e.target.closest('[data-pp-fechar]')) { fechar(); return; }
    if (e.target.closest('[data-pp-vai]')) {
      if (ehUltimo(passos, i)) { fechar(); return; }
      i += 1; mostrar();
    } else if (e.target.closest('[data-pp-volta]')) { i = passoAnterior(passos, i); mostrar(); el('[data-pp-vai]').focus(); }
  });
  q.addEventListener('close', () => { pararVoz(); window.removeEventListener('hashchange', fechar); q.remove(); });
  window.addEventListener('hashchange', fechar);
  document.body.append(q);
  q.showModal();
  mostrar();
  el('[data-pp-vai]').focus();
}

// Liga o botão, se a questão tiver passo a passo.
export function ligarPassos(area, q) {
  area.querySelector('[data-passos]')?.addEventListener('click', () => abrirPassos(q.resolucao));
}
