// 2º grau dentro do laboratório da equação (L6): arrastar as duas raízes no eixo e ver a equação que elas formam.
// Contas e frases em motor/lab-segundo-grau.js.

import * as M from '../../motor/lab-segundo-grau.js';
import { valor } from '../../motor/lab-funcao.js';
import { numero } from '../../motor/lab-numeros.js';
import { arrastar, htmlPasso, ligarPassos, porValor } from './pecas.js';
import { plano } from './plano.js';

export const INICIO_2 = 'Arraste as raízes no eixo x e veja a equação mudar.';
const Q = plano([0, 0], 7);

// raizes: { r, s }, guardado por quem chama
export function montarSegundoGrau(palco, raizes, mexeu) {
  palco.innerHTML = `<svg class="lab-desenho lab-desenho--quadrado lab-arrasta" viewBox="0 0 320 320" role="img"></svg><p class="lab-conta"></p>${htmlPasso('r', '1ª raiz')}${htmlPasso('s', '2ª raiz')}`;
  const svg = palco.querySelector('svg');
  const pintar = () => {
    svg.innerHTML = `${Q.malha()}${Q.curva((x) => valor(M.coeficientes(raizes), x))}${Q.ponto([raizes.r, 0], '--lab-c', '', 10)}${Q.ponto([raizes.s, 0], '--lab-b', '', 10)}`;
    svg.setAttribute('aria-label', `Parábola que corta o eixo x em ${numero(raizes.r)} e ${numero(raizes.s)}`);
    palco.querySelector('.lab-conta').textContent = M.equacao(raizes);
    ['r', 's'].forEach((k) => porValor(palco, k, numero(raizes[k]), raizes[k] === -M.LIMITE, raizes[k] === M.LIMITE));
  };
  const por = (k, v) => {
    const novo = Math.max(-M.LIMITE, Math.min(M.LIMITE, v));
    if (novo === raizes[k]) return;
    raizes[k] = novo;
    pintar();
    mexeu(M.fraseRaizes(raizes));
  };
  ligarPassos(palco, (k, v) => por(k, raizes[k] + v));
  let qual;
  arrastar(svg, (px, py, comeco) => {
    const [x] = Q.de(px, py);
    if (comeco) qual = Math.abs(x - raizes.r) < Math.abs(x - raizes.s) ? 'r' : 's';
    por(qual, Math.round(x));
  });
  pintar();
}
