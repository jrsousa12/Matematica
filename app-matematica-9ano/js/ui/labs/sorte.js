// Laboratório "Simulador de sorte" (F9.8, L4): lançar muitas vezes e ver a linha da frequência chegar perto da probabilidade.
// Contas e frases em motor/lab-sorte.js; aqui só entra o sorteio (Math.random).

import * as M from '../../motor/lab-sorte.js';
import { numero } from '../../motor/lab-numeros.js';
import { htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-sorte.js';
export const INICIO = 'Lance uma vez, depois muitas, e acompanhe a linha.';
export const estadoInicial = () => ({ p: M.zerar('moeda'), modo: 'lancar' });
export const comecar = (estado, i) => { estado.p = { ...M.DESAFIOS[i].comeco }; estado.modo = M.DESAFIOS[i].modo; };

const y = (porcento) => 14 + (1 - porcento / 100) * 120;

function svgLinha(p) {
  const t = M.teorica(p);
  const fim = Math.max(10, p.vezes);
  const pontos = p.linha.map(([v, c]) => `${(40 + (v / fim) * 268).toFixed(1)},${y((c * 100) / v).toFixed(1)}`);
  const ultimo = pontos.at(-1)?.split(',');
  const marcas = [0, 50, 100].map((m) => `<path d="M40 ${y(m)}H308" stroke="var(--lab-linha)" stroke-opacity="0.45"/><text x="34" y="${y(m) + 5}" text-anchor="end" font-size="13" fill="var(--cor-texto-suave)">${m}%</text>`).join('');
  return `${marcas}<path d="M40 ${y(t)}H308" stroke="var(--lab-muda)" stroke-width="2.5" stroke-dasharray="7 5"/>
    <polyline points="${pontos.join(' ')}" fill="none" stroke="var(--lab-a)" stroke-width="3" stroke-linejoin="round"/>
    ${ultimo ? `<circle cx="${ultimo[0]}" cy="${ultimo[1]}" r="5" fill="var(--lab-a)"/>` : ''}
    <text x="40" y="152" font-size="13" fill="var(--cor-texto-suave)">0</text><text x="308" y="152" text-anchor="end" font-size="13" fill="var(--cor-texto-suave)">${numero(fim)} lançamentos</text>`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const palpite = !explorar && estado.modo === 'palpite';
  palco.innerHTML = palpite ? htmlPasso('palpite', 'Seu palpite')
    : `${explorar ? htmlEscolha('objeto', 'O que lançar', Object.entries(M.OBJETOS).map(([id, o]) => [id, o.nome])) : ''}
    <svg class="lab-desenho" viewBox="0 0 320 158" role="img"></svg><p class="pequeno suave lab-legenda"></p><div class="lab-valores lab-valores--par"></div>
    <div class="lab-ops" role="group" aria-label="Lançar">${[1, 10, 100].map((k) => `<button type="button" class="lab-tecla" data-lancar="${k}">Lançar ${k}</button>`).join('')}</div>`;
  extras.innerHTML = palpite ? '' : '<button type="button" class="botao botao--fantasma" id="lab-zerar">Zerar</button>';

  const pintar = () => {
    const { p } = estado;
    if (palpite) { porValor(palco, 'palpite', p.palpite, p.palpite === M.PALPITE.min, p.palpite === M.PALPITE.max); return; }
    const { evento, fracao } = M.OBJETOS[p.objeto];
    const svg = palco.querySelector('svg');
    svg.innerHTML = svgLinha(p);
    svg.setAttribute('aria-label', `Frequência de sair ${evento}: ${numero(M.frequencia(p), 1)}% em ${p.vezes} lançamentos`);
    palco.querySelector('.lab-legenda').textContent = `Linha tracejada: a probabilidade de sair ${evento}, ${fracao}.`;
    palco.querySelector('.lab-valores').innerHTML = `<span><small>Saiu ${evento}</small>${numero(p.certos)} de ${numero(p.vezes)}</span><span><small>Frequência</small>${p.vezes ? `${numero(M.frequencia(p), 1)}%` : '?'}</span>`;
    palco.querySelectorAll('[data-lancar]').forEach((b) => { b.disabled = p.vezes >= M.MAXIMO; });
    marcarEscolha(palco, 'objeto', p.objeto);
  };
  const por = (p) => { estado.p = p; pintar(); mexeu(M.fraseMudou(p)); };
  ligarPassos(palco, (_, v) => por(M.mudarPalpite(estado.p, v)));
  ligarEscolha(palco, 'objeto', (id) => por(M.zerar(id)));
  palco.querySelectorAll('[data-lancar]').forEach((b) => b.addEventListener('click', () => por(M.lancar(estado.p, Number(b.dataset.lancar), Math.random))));
  extras.querySelector('#lab-zerar')?.addEventListener('click', () => por(M.zerar(estado.p.objeto)));
  pintar();
}
