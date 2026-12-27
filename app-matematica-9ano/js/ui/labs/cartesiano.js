// Laboratório "Plano cartesiano" (F9.5, L6): arrastar os pontos A e B e ver o ponto médio, a distância e o triângulo de
// Pitágoras. Nos desafios só o B se move e as medidas ficam escondidas. Contas e frases em motor/lab-cartesiano.js.

import * as M from '../../motor/lab-cartesiano.js';
import { arrastar, htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';
import { numero } from '../../motor/lab-numeros.js';
import { plano } from './plano.js';

export { DESAFIOS } from '../../motor/lab-cartesiano.js';
export const INICIO = 'Arraste os pontos A e B.';
export const estadoInicial = () => ({ p: { a: [-3, -2], b: [1, 1] }, qual: 'b' });
export const comecar = (estado, i) => { estado.p = structuredClone(M.DESAFIOS[i].comeco); estado.qual = 'b'; };

const Q = plano([0, 0], M.LIMITE + 0.6);

function svgPontos(p, explorar) {
  const [ax, ay, bx, by] = [Q.X(p.a[0]), Q.Y(p.a[1]), Q.X(p.b[0]), Q.Y(p.b[1])];
  const medidas = !explorar ? '' : `<path d="M${ax} ${ay}H${bx}V${by}" fill="none" stroke="var(--lab-linha)" stroke-width="2.5" stroke-dasharray="6 5"/>
    <path d="M${ax} ${ay}L${bx} ${by}" stroke="var(--cor-texto)" stroke-width="3"/>${Q.ponto(M.medio(p), '--lab-b', 'M', 6)}`;
  return `${Q.malha()}${medidas}${Q.ponto(p.a, '--lab-c', 'A', 10)}${Q.ponto(p.b, '--lab-a', 'B', 10)}`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  palco.innerHTML = `<svg class="lab-desenho lab-desenho--quadrado lab-arrasta" viewBox="0 0 320 320" role="img"></svg><div class="lab-valores lab-valores--par"></div>
    ${explorar ? htmlEscolha('qual', 'Qual ponto', [['a', 'Ponto A'], ['b', 'Ponto B']]) : ''}${htmlPasso('x', explorar ? 'x (para os lados)' : 'x do ponto B')}${htmlPasso('y', explorar ? 'y (para cima)' : 'y do ponto B')}`;
  const svg = palco.querySelector('svg');
  const pintar = () => {
    const { p, qual } = estado;
    svg.innerHTML = svgPontos(p, explorar);
    svg.setAttribute('aria-label', `Plano cartesiano com A em ${M.par(p.a)} e B em ${M.par(p.b)}`);
    palco.querySelector('.lab-valores').innerHTML = (explorar ? [['Ponto médio', M.par(M.medio(p))], ['Distância', M.distancia(p)]] : [['A', M.par(p.a)], ['B', M.par(p.b)]]).map(([n, v]) => `<span><small>${n}</small>${v}</span>`).join('');
    marcarEscolha(palco, 'qual', qual);
    ['x', 'y'].forEach((c, i) => porValor(palco, c, numero(p[qual][i]), p[qual][i] === -M.LIMITE, p[qual][i] === M.LIMITE));
  };
  const por = (x, y) => {
    const novo = M.mover(estado.p, estado.qual, x, y);
    if (M.par(novo[estado.qual]) === M.par(estado.p[estado.qual])) return;
    estado.p = novo;
    pintar();
    mexeu(M.fraseMudou(novo));
  };
  ligarPassos(palco, (c, v) => { const [x, y] = estado.p[estado.qual]; por(x + (c === 'x' ? v : 0), y + (c === 'y' ? v : 0)); });
  ligarEscolha(palco, 'qual', (q) => { estado.qual = q; pintar(); });
  // O toque pega o ponto mais perto do dedo; nos desafios, sempre o B
  arrastar(svg, (px, py, comeco) => {
    const [x, y] = Q.de(px, py);
    const longe = ([u, w]) => (u - x) ** 2 + (w - y) ** 2;
    if (comeco && explorar) { estado.qual = longe(estado.p.a) < longe(estado.p.b) ? 'a' : 'b'; pintar(); }
    por(Math.round(x), Math.round(y));
  });
  pintar();
}
