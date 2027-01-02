// Troféu em tela própria (prévia aprovada em 27/12/2026): tocar em Minha coleção > Troféus abre o troféu em 3D, girando; o dedo vira.
// O que falta aparece em cinza, com o jeito de ganhar. Sem animação ou sem 3D no aparelho, fica a imagem parada.

import { esc } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';
import { htmlTrofeu } from './chefao-svg.js';
import { festaParada } from './festa.js';
import { abrirNoite } from './janela-noite.js';
import { criarTrofeu3d } from './trofeu-3d.js';
import { FRENTE, INCLINACAO } from '../motor/trofeu-animacao.js';

const PASSO = 0.018; // giro por quadro
const DEDO = 0.012; // giro por pixel arrastado

// Gira sozinho e para enquanto o dedo segura. Devolve a função que desliga.
function girar(tela, trofeu) {
  let giro = FRENTE, dedo = null, pedido = 0;
  const quadro = () => {
    if (dedo === null) giro += PASSO;
    trofeu.desenhar(giro, INCLINACAO);
    tela.dataset.giro = giro.toFixed(3);
    pedido = requestAnimationFrame(quadro);
  };
  tela.addEventListener('pointerdown', (e) => { dedo = e.clientX; tela.setPointerCapture(e.pointerId); });
  tela.addEventListener('pointermove', (e) => { if (dedo !== null) { giro += (e.clientX - dedo) * DEDO; dedo = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach((n) => tela.addEventListener(n, () => { dedo = null; }));
  quadro();
  return () => { cancelAnimationFrame(pedido); trofeu.soltar(); };
}

// t = item de resumoPerfil().trofeus: { bimestre, nome, conquistado, data }.
export function abrirTrofeu(t) {
  let desligar = () => {};
  const el = abrirNoite(t.nome, `<div class="janela-noite__peca">${htmlTrofeu(t.bimestre, t.conquistado, true)}</div>
    <h2>${esc(t.nome)}</h2>
    <p>${t.conquistado ? `Ganho em ${formatarDiaBr(t.data)}.` : 'Vença o chefão do bimestre para ganhar este troféu.'}<span data-dica></span></p>`, () => desligar());
  if (!t.conquistado || festaParada()) return;
  const tela = document.createElement('canvas');
  tela.width = tela.height = 640;
  tela.setAttribute('role', 'img');
  tela.setAttribute('aria-label', 'Troféu girando');
  const trofeu = criarTrofeu3d(tela, t.bimestre);
  if (!trofeu) return;
  el.querySelector('.janela-noite__peca').replaceChildren(tela);
  el.querySelector('[data-dica]').textContent = ' Arraste para girar.';
  desligar = girar(tela, trofeu);
}
