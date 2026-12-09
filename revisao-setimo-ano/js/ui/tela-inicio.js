// Tela inicial: QR code grande para o aluno abrir a revisão no celular, com a Clau e os três temas.
// ENDERECO é o link do GitHub Pages (versão instalável); vazio, o QR usa o endereço da própria página.

import { TEMAS } from '../dados/conteudo.js';
import { esc } from './comum.js';

export const ENDERECO = 'https://jrsousa12.github.io/Matematica/revisao-setimo-ano/';

// Desenha o QR como SVG (biblioteca qrcode-generator em vendor/qrcode.js).
function qrSvg(texto) {
  if (typeof window.qrcode !== 'function') return '<p class="suave">Não foi possível gerar o QR code.</p>';
  const qr = window.qrcode(0, 'M');
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  let caminho = '';
  for (let l = 0; l < n; l++) {
    for (let c = 0; c < n; c++) if (qr.isDark(l, c)) caminho += `M${c} ${l}h1v1h-1z`;
  }
  return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QR code para abrir a revisão" shape-rendering="crispEdges"><path d="${caminho}" fill="#1b2240"/></svg>`;
}

export function renderizar(el) {
  const endereco = ENDERECO || location.href.split('#')[0];
  el.innerHTML = `
    <div class="abertura">
      <section class="cartao qr">
        <div class="qr__codigo">${qrSvg(endereco)}</div>
        <p class="qr__dica">Aponte a câmera do celular</p>
        <p class="qr__link">${esc(endereco)}</p>
      </section>
      <div>
        <h1>Revisão de Matemática do 7º ano</h1>
        <div class="balao">
          <svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
          <p>Oi! Eu sou a Clau. Leia o conteúdo, faça as atividades e depois teste a rapidez nos jogos.</p>
        </div>
        <ul class="temas-chips">
          ${TEMAS.map((t, i) => `<li style="--c:${t.cor}"><span class="n">${i + 1}</span>${esc(t.titulo)}</li>`).join('')}
        </ul>
        <div class="barra-acao">
          <a class="botao botao--primario" href="#conteudo">Começar a revisão</a>
          <a class="botao" href="#jogos">Ir para os jogos</a>
        </div>
      </div>
    </div>`;
}
