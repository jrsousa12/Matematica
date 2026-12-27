// Laboratório "Gráfico de função" (F9.9, L6): reta e parábola pelos coeficientes; arrastar o gráfico muda onde ele corta o eixo
// y. Contas e frases em motor/lab-funcao.js.

import * as M from '../../motor/lab-funcao.js';
import { numero } from '../../motor/lab-numeros.js';
import { arrastar, htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';
import { plano } from './plano.js';

export { DESAFIOS } from '../../motor/lab-funcao.js';
export const INICIO = 'Mude os números e veja o gráfico, ou arraste o gráfico.';
export const estadoInicial = () => ({ p: { tipo: 'reta', a: 1, b: 2, c: -3 }, pontos: [] });
export const comecar = (estado, i) => { estado.p = { ...M.DESAFIOS[i].comeco }; estado.pontos = M.DESAFIOS[i].pontos ?? []; };

const Q = plano([0, 0], 7);
const cabe = ([x, y]) => Math.abs(x) <= 7 && Math.abs(y) <= 7;

function svgGrafico(p, explorar, pontos) {
  const marcas = !explorar ? pontos.map((q) => Q.ponto(q, '--lab-b'))
    : [...M.raizes(p).map((x) => [[x, 0], '--lab-c']), [[0, M.corteY(p)], '--lab-b'], ...(p.tipo === 'parabola' ? [[M.vertice(p), '--lab-d']] : [])].filter(([q]) => cabe(q)).map(([q, cor]) => Q.ponto(q, cor, '', 7));
  return `${Q.malha()}${Q.curva((x) => M.valor(p, x))}${marcas.join('')}`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const { tipo } = estado.p;
  const cor = (c) => `<i class="lab-cor" style="background:var(${c})"></i>`;
  palco.innerHTML = `${explorar ? htmlEscolha('tipo', 'Tipo de função', M.TIPOS) : ''}<svg class="lab-desenho lab-desenho--quadrado lab-arrasta" viewBox="0 0 320 320" role="img"></svg>
    <p class="lab-conta"></p>${explorar ? '<div class="lab-valores lab-valores--par"></div>' : ''}${M.chaves(tipo).map((k) => htmlPasso(k, `Valor de ${k}`)).join('')}`;
  const svg = palco.querySelector('svg');
  const pintar = () => {
    const { p } = estado;
    svg.innerHTML = svgGrafico(p, explorar, estado.pontos);
    svg.setAttribute('aria-label', `Gráfico de ${M.lei(p)}`);
    palco.querySelector('.lab-conta').textContent = M.lei(p);
    if (explorar) {
      const v = M.vertice(p);
      palco.querySelector('.lab-valores').innerHTML = [[`${cor('--lab-c')}Corta o eixo x`, M.textoRaizes(p)], p.tipo === 'reta' ? [`${cor('--lab-b')}Corta o eixo y`, numero(p.b)] : [`${cor('--lab-d')}Vértice`, `(${numero(v[0])}, ${numero(v[1])})`]]
        .map(([n, t]) => `<span><small>${n}</small>${t}</span>`).join('');
    }
    marcarEscolha(palco, 'tipo', p.tipo);
    M.chaves(p.tipo).forEach((k) => porValor(palco, k, numero(p[k]), p[k] === -M.LIMITES[k], p[k] === M.LIMITES[k]));
  };
  const por = (novo) => {
    const antes = estado.p;
    if (M.lei(novo) === M.lei(antes)) return;
    estado.p = novo;
    if (novo.tipo !== antes.tipo) {
      montar(palco, extras, { estado, explorar, mexeu }); // a parábola tem um controle a mais
      palco.querySelector(`[data-opcao="${novo.tipo}"]`).focus();
    } else pintar();
    mexeu(M.fraseMudou(antes, novo));
  };
  ligarPassos(palco, (k, v) => por(M.mudar(estado.p, k, v)));
  ligarEscolha(palco, 'tipo', (t) => por(M.trocarTipo(estado.p, t)));
  let inicio;
  arrastar(svg, (px, py, comeco) => {
    const y = Q.de(px, py)[1];
    if (comeco) inicio = y - M.corteY(estado.p);
    por(M.subir(estado.p, Math.round(y - inicio)));
  });
  pintar();
}
