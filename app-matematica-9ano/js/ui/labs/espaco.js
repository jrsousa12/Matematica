// Laboratório "Espaço amostral" (F9.7, L4): os resultados possíveis viram botões; marcar os que servem dá a probabilidade.
// Contas e frases em motor/lab-espaco.js.

import * as M from '../../motor/lab-espaco.js';
import { copiar } from '../../motor/lab-numeros.js';
import { htmlEscolha, ligarEscolha, marcarEscolha } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-espaco.js';
export const INICIO = 'Escolha o experimento e toque nos resultados.';
export const estadoInicial = () => ({ p: { experimento: 'moedas', marcados: [] } });
export const comecar = (estado, i) => { estado.p = copiar(M.DESAFIOS[i].comeco); };

const PONTOS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]],
  5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };

// Um objeto do resultado: moeda (C de cara, K de coroa) ou dado com os pontos, no centro x
const peca = (v, x) => (typeof v === 'string'
  ? `<circle cx="${x}" cy="15" r="12" fill="${v === 'C' ? 'var(--lab-queijo)' : 'var(--lab-prato)'}" stroke="var(--cor-contorno)" stroke-width="2"/><text x="${x}" y="20" text-anchor="middle" font-size="14" font-weight="700" fill="${v === 'C' ? 'var(--cor-contorno)' : 'var(--cor-texto)'}">${v}</text>`
  : `<rect x="${x - 12}" y="3" width="24" height="24" rx="5" fill="var(--cor-superficie)" stroke="var(--cor-texto)" stroke-width="2"/>${PONTOS[v].map(([a, b]) => `<circle cx="${x + a * 6.5}" cy="${15 + b * 6.5}" r="2.5" fill="var(--cor-texto)"/>`).join('')}`);
const svgResultado = (r) => `<svg viewBox="0 0 ${r.length * 28} 30" aria-hidden="true">${r.map((v, i) => peca(v, 14 + i * 28)).join('')}</svg>`;

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const { experimento } = estado.p;
  const { resultados, colunas } = M.EXPERIMENTOS[experimento];
  const comMoeda = resultados[0].includes('C');
  palco.innerHTML = `${explorar ? htmlEscolha('experimento', 'Experimento', Object.entries(M.EXPERIMENTOS).map(([id, e]) => [id, e.nome])) : ''}
    <div class="lab-resultados" style="--colunas:${colunas}">${resultados.map((r, i) => `<button type="button" data-resultado="${i}" aria-label="${M.nomeResultado(r)}">${svgResultado(r)}</button>`).join('')}</div>
    ${comMoeda ? '<p class="pequeno suave lab-legenda">C: cara. K: coroa.</p>' : ''}<div class="lab-valores"></div>`;
  const pintar = () => {
    const { p } = estado;
    palco.querySelectorAll('[data-resultado]').forEach((b) => b.setAttribute('aria-pressed', String(p.marcados.includes(Number(b.dataset.resultado)))));
    palco.querySelector('.lab-valores').textContent = explorar ? M.probabilidade(p.marcados.length, M.total(p)) : `${p.marcados.length} de ${M.total(p)} marcados`;
  };
  marcarEscolha(palco, 'experimento', experimento);
  palco.querySelectorAll('[data-resultado]').forEach((b) => b.addEventListener('click', () => {
    estado.p = M.alternar(estado.p, Number(b.dataset.resultado));
    pintar();
    mexeu(M.fraseMudou(estado.p));
  }));
  ligarEscolha(palco, 'experimento', (id) => {
    estado.p = { experimento: id, marcados: [] };
    montar(palco, extras, { estado, explorar, mexeu }); // outro espaço amostral: a tela muda inteira
    palco.querySelector(`[data-opcao="${id}"]`).focus();
    mexeu(`São ${M.total(estado.p)} resultados possíveis, todos com a mesma chance.`);
  });
  pintar();
}
