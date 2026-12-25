// Troféu novo no Resultado do chefão: surge pequeno, gira em 3D crescendo, para com brilho e cintilações e voa para o
// cartão "Chefão derrotado!". Um toque, Esc ou o botão pulam. Roteiro em motor/trofeu-animacao.js.
// Com animações desligadas, "reduzir movimento", modo leve ou sem 3D no aparelho, não abre: o cartão já mostra o troféu.

import { esc } from './comum.js';
import { festaParada } from './festa.js';
import { tocarSe } from './som.js';
import { criarTrofeu3d } from './trofeu-3d.js';
import { DURACAO, quadroDoTrofeu } from '../motor/trofeu-animacao.js';
import { TROFEUS_BIMESTRE } from '../motor/chefao.js';

const LADO = 260; // tamanho do troféu no centro da tela, em px (o mesmo de css/trofeu.css)
const CINTILACOES = [[-115, -90, 24, 0], [105, -105, 30, 0.25], [-105, 70, 18, 0.5], [118, 40, 20, 0.15],
  [10, -150, 18, 0.4], [-140, -5, 14, 0.65], [92, 95, 16, 0.55]]; // x, y, tamanho e atraso

const htmlCintilacao = ([x, y, t, d]) => `<svg class="trofeu-festa__cintila" viewBox="0 0 20 20" style="--x:${x}px;--y:${y}px;--t:${t}px;--d:${d}s">
  <path d="M10 0q1.500 8.500 10 10-8.500 1.500-10 10-1.500-8.500-10-10Q8.500 8.500 10 0z"/></svg>`;

// alvo: a <img> do troféu no cartão. Devolve uma promessa (termina no pouso) ou null se não há animação.
export function festaDoTrofeu(bimestre, alvo) {
  if (festaParada()) return null;
  const tela = document.createElement('div');
  tela.className = 'trofeu-festa';
  tela.innerHTML = `<div class="trofeu-festa__veu"></div>
    <div class="trofeu-festa__luz" aria-hidden="true"><i class="trofeu-festa__raios"></i><i class="trofeu-festa__halo"></i>${CINTILACOES.map(htmlCintilacao).join('')}</div>
    <canvas class="trofeu-festa__trofeu" width="640" height="640" aria-hidden="true"></canvas>
    <div class="trofeu-festa__titulo"><h2 id="trofeu-festa-titulo">Troféu conquistado!</h2>
      <p>${esc(TROFEUS_BIMESTRE.find((t) => t.bimestre === bimestre).nome)}</p></div>
    <button type="button" class="trofeu-festa__pular">Pular</button>`;
  const canvas = tela.querySelector('canvas');
  const trofeu = criarTrofeu3d(canvas, bimestre);
  if (!trofeu) return null;
  tela.setAttribute('role', 'dialog');
  tela.setAttribute('aria-modal', 'true');
  tela.setAttribute('aria-labelledby', 'trofeu-festa-titulo');
  document.body.appendChild(tela);
  tela.querySelector('button').focus({ preventScroll: true });
  alvo.style.visibility = 'hidden';

  return new Promise((resolver) => {
    let inicio = null, fase = '', destino = null, pedido = 0;
    const centro = () => [innerWidth / 2, innerHeight * 0.42];
    const terminar = () => {
      cancelAnimationFrame(pedido);
      document.removeEventListener('keydown', tecla);
      removeEventListener('hashchange', terminar);
      trofeu.soltar();
      tela.remove();
      alvo.style.visibility = '';
      resolver();
    };
    const tecla = (e) => { if (e.key === 'Escape') terminar(); };
    const passo = (agora) => {
      inicio ??= agora;
      const q = quadroDoTrofeu(agora - inicio);
      if (agora - inicio >= DURACAO) { terminar(); return; }
      if (q.fase !== fase) {
        fase = tela.dataset.fase = q.fase;
        if (fase === 'brilha') {
          tocarSe(null, 'vitoria');
          alvo.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' }); // atrás do véu: no pouso o cartão está à vista
        }
      }
      const [cx, cy] = centro();
      if (fase === 'voa') destino = alvo.getBoundingClientRect(); // a cada quadro: a página pode rolar
      const dx = destino ? destino.left + destino.width / 2 - cx : 0, dy = destino ? destino.top + destino.height / 2 - cy : 0;
      const tamanho = q.tamanho + (destino ? (destino.width / LADO - 1) * q.voo : 0);
      canvas.style.opacity = q.opacidade;
      canvas.style.transform = `translate(${cx - LADO / 2 + dx * q.voo + 50 * q.arco}px, ${cy - LADO / 2 + dy * q.voo - 20 * q.arco - q.sobe}px) scale(${tamanho})`;
      trofeu.desenhar(q.giro, q.inclinacao);
      pedido = requestAnimationFrame(passo);
    };
    tela.addEventListener('click', terminar);
    document.addEventListener('keydown', tecla);
    addEventListener('hashchange', terminar); // o aluno voltou de tela no meio
    pedido = requestAnimationFrame(passo);
  });
}
