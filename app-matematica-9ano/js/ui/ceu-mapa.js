// Céu do mapa (V6.6): uma constelação por bimestre, uma estrela por habilidade (posições em js/motor/ceu.js).
// Tocar numa estrela abre um cartão com o nome, o domínio e os caminhos. A lista do mapa continua embaixo
// (para quem prefere ler e para leitor de tela); por isso as estrelas ficam fora da leitura em voz alta.

import { constelacao, estadoEstrela, linhaLigada, contagemBimestre, ritmo } from '../motor/ceu.js';
import { esc, NOME_BIMESTRE, NOME_SITUACAO, htmlMedalha } from './comum.js';
import { visualAtual } from './visual.js';
import { formaDoPonto } from './mapa-visuais.js';

export const ponta = (x, y, r) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const raio = i % 2 ? r * 0.45 : r;
  return `${(x + raio * Math.cos(a)).toFixed(2)},${(y + raio * Math.sin(a)).toFixed(2)}`;
}).join(' ');

// Brilho de 4 pontas, no alto à direita da estrela dominada (cintila de vez em quando).
function lampejo({ x, y }) {
  const [a, b] = [Math.round((x + 2.3) * 10) / 10, Math.round((y - 2.3) * 10) / 10];
  return `<path class="estrela__lampejo" d="M${a} ${b - 2.2}Q${a + 0.25} ${b - 0.25} ${a + 2.2} ${b}Q${a + 0.25} ${b + 0.25} ${a} ${b + 2.2}Q${a - 0.25} ${b + 0.25} ${a - 2.2} ${b}Q${a - 0.25} ${b - 0.25} ${a} ${b - 2.2}Z"/>`;
}

// `vivo` = ritmo da estrela no Mapa (cintila e flutua); sem ele (Perfil, cadastro) a estrela fica parada.
export function estrela(h, p, estado, aqui = false, vivo = null) {
  const visual = visualAtual();
  if (visual !== 'ceu') { // Arquipélago (ilha): só muda o desenho, o toque é o mesmo
    return `<g class="estrela estrela--${estado}${aqui ? ' estrela--atual' : ''} mv mv--${visual}" data-estrela="${esc(h.codigo)}">
      <circle class="estrela__toque" cx="${p.x}" cy="${p.y}" r="5.5"/>${formaDoPonto(visual, p, estado)}</g>`;
  }
  const halo = estado === 'acesa' || estado === 'ouro' ? `<circle class="estrela__halo" cx="${p.x}" cy="${p.y}" r="4.6"/>` : '';
  const anel = estado === 'ouro' ? `<circle class="estrela__anel" cx="${p.x}" cy="${p.y}" r="4.2"/>` : '';
  const r = estado === 'apagada' ? 1.8 : 2.8;
  // Estrela de agora (P7a): anel que pulsa e o texto "Você está aqui" (o anel para com "menos movimento")
  const pulso = aqui ? `<circle class="estrela__pulso" cx="${p.x}" cy="${p.y}" r="3.6"/>` : '';
  // perto da borda o texto começa (ou termina) junto da estrela, para não sair do quadro
  const [ancora, xTexto] = p.x < 18 ? ['start', p.x - 4] : p.x > 82 ? ['end', p.x + 4] : ['middle', p.x];
  const texto = aqui ? `<text class="estrela__aqui" x="${xTexto}" y="${p.y + 8.6}" text-anchor="${ancora}">Você está aqui</text>` : '';
  const brilho = vivo && (estado === 'acesa' || estado === 'ouro') ? lampejo(p) : '';
  const tempo = vivo ? ` style="--t:${vivo.t}s;--a:${vivo.a}s"` : '';
  // o voo (balanço) fica num grupo de dentro, dentro do círculo de toque: a área de tocar não se mexe
  return `<g class="estrela estrela--${estado}${aqui ? ' estrela--atual' : ''}${vivo ? ' estrela--viva' : ''}" data-estrela="${esc(h.codigo)}"${tempo}>
    <circle class="estrela__toque" cx="${p.x}" cy="${p.y}" r="5.5"/>${halo}<g class="estrela__voo">${anel}${pulso}
    <polygon class="estrela__corpo" points="${ponta(p.x, p.y, r)}"/>${brilho}</g>${texto}</g>`;
}

// Uma constelação (o bimestre escolhido na fileira do Mapa). `atual` = código da habilidade de agora.
export function htmlConstelacao(b, atual) {
  const pos = constelacao(b.habilidades.length, b.numero);
  const estados = b.habilidades.map(estadoEstrela);
  const c = contagemBimestre(b.habilidades);
  const linhas = pos.slice(1).map((p, i) => `<line class="ceu-linha${linhaLigada(estados[i], estados[i + 1]) ? ' ceu-linha--ligada' : ''}"
    x1="${pos[i].x}" y1="${pos[i].y}" x2="${p.x}" y2="${p.y}"/>`).join('');
  return `<section class="constelacao${c.abertas ? '' : ' constelacao--fechada'}" style="--bim: var(--bim-${b.numero}, var(--cor-primaria))" data-bimestre="${b.numero}">
    <div class="constelacao__cab"><h2>${NOME_BIMESTRE[b.numero] || `Bimestre ${b.numero}`}</h2>
      <span class="pequeno">${c.abertas ? `${c.acesas} de ${c.total} acesas` : 'Ainda fechado'}</span></div>
    <svg class="constelacao__svg" viewBox="0 -2 100 64" aria-hidden="true">${linhas}${b.habilidades.map((h, i) => estrela(h, pos[i], estados[i], h.codigo === atual, ritmo(i, b.numero))).join('')}</svg>
    <div class="constelacao__cartao"></div></section>`;
}

function cartao(h) {
  const dominio = h.percentual === null ? NOME_SITUACAO[h.situacao] : `${NOME_SITUACAO[h.situacao]} · ${h.percentual}% de acerto`;
  const caminhos = h.aberta ? `<div class="linha">
      <a class="botao botao--compacto" href="#/habilidade/${esc(h.codigo)}">Abrir</a>
      ${h.temLicao ? `<a class="botao botao--secundario botao--compacto" href="#/ficha/${esc(h.codigo)}">Ficha</a>` : ''}</div>`
    : '<p class="pequeno suave">Abre quando o professor liberar.</p>';
  return `<div class="card pilha-sm ceu-cartao">
    <span class="rotulo">${esc(h.codigo)} ${htmlMedalha(h.medalha)}</span>
    <strong>${esc(h.titulo)}</strong><span class="pequeno suave">${esc(dominio)}</span>${caminhos}</div>`;
}

// Liga o toque nas estrelas: um cartão aberto por vez, embaixo da constelação. `bimestres` = todos (a busca é por código).
export function ligarCeu(raiz, bimestres) {
  const porCodigo = new Map(bimestres.flatMap((b) => b.habilidades).map((h) => [h.codigo, h]));
  raiz.querySelectorAll('[data-estrela]').forEach((g) => g.addEventListener('click', () => {
    const ja = g.classList.contains('estrela--escolhida');
    raiz.querySelectorAll('.estrela--escolhida').forEach((e) => e.classList.remove('estrela--escolhida'));
    raiz.querySelectorAll('.constelacao__cartao').forEach((c) => { c.innerHTML = ''; });
    if (ja) return;
    g.classList.add('estrela--escolhida');
    g.closest('.constelacao').querySelector('.constelacao__cartao').innerHTML = cartao(porCodigo.get(g.dataset.estrela));
  }));
}

// "Seu céu" do Perfil: as 4 constelações pequenas, numa figura só (sem toque).
export function htmlCeuMini(bimestres) {
  const grupos = bimestres.map((b, k) => {
    const pos = constelacao(b.habilidades.length, b.numero);
    const estados = b.habilidades.map(estadoEstrela);
    const linhas = pos.slice(1).map((p, i) => `<line class="ceu-linha${linhaLigada(estados[i], estados[i + 1]) ? ' ceu-linha--ligada' : ''}"
      x1="${pos[i].x}" y1="${pos[i].y}" x2="${p.x}" y2="${p.y}"/>`).join('');
    const estrelas = b.habilidades.map((h, i) => estrela(h, pos[i], estados[i])).join('');
    return `<g transform="translate(${(k % 2) * 104} ${Math.floor(k / 2) * 64})" style="--bim: var(--bim-${b.numero}, var(--cor-primaria))">${linhas}${estrelas}</g>`;
  }).join('');
  const acesas = bimestres.flatMap((b) => b.habilidades.map(estadoEstrela)).filter((e) => e === 'acesa' || e === 'ouro').length;
  return `<svg class="ceu-mini" viewBox="-4 0 212 128" role="img" aria-label="Seu céu: ${acesas} estrelas acesas">${grupos}</svg>`;
}
