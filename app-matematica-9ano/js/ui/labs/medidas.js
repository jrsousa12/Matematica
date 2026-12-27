// Laboratório "Lab de medidas" (F9.4, L3): escada de unidades. Tocar num degrau escolhe para onde converter; o número é
// digitado. O campo nunca é redesenhado, senão perde o lugar do cursor. Contas e frases em motor/lab-medidas.js.

import * as M from '../../motor/lab-medidas.js';
import { esc } from '../comum.js';
import { htmlEscolha, ligarEscolha, marcarEscolha } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-medidas.js';
export const INICIO = 'Digite um número e toque num degrau da escada.';
export const estadoInicial = () => ({ p: { grandeza: 'comprimento', de: 0, para: 1, texto: '2,4', resposta: '' } });
export const comecar = (estado, i) => { estado.p = { ...M.DESAFIOS[i].comeco }; };

// Escada: da maior unidade (alto, à esquerda) para a menor; o arco vai de onde está o número até onde ele chega
function svgEscada(p, explorar) {
  const { unidades, fatores } = M.GRANDEZAS[p.grandeza];
  const larg = 300 / unidades.length; const alt = 24;
  const [x, y] = [(i) => 10 + i * larg, (i) => 46 + i * alt];
  const base = y(unidades.length - 1) + 40;
  const degraus = unidades.map((u, i) => {
    const cor = i === p.de ? '--lab-a' : i === p.para ? '--lab-c' : '';
    return `<g data-degrau="${i}"><rect x="${x(i)}" y="${y(i)}" width="${larg - 3}" height="${base - y(i)}" rx="6" fill="${cor ? `var(${cor})` : 'var(--lab-prato)'}" stroke="var(--lab-linha)" stroke-width="2"/>
      <text x="${x(i) + larg / 2}" y="${y(i) + 25}" text-anchor="middle" font-size="18" font-weight="700" fill="${cor ? 'var(--lab-sobre)' : 'var(--cor-texto)'}">${u}</text></g>`;
  }).join('');
  // O fator debaixo do arco não se escreve aqui: ele já está em "Conta"
  const setas = !explorar ? '' : fatores.map((f, i) => (i >= Math.min(p.de, p.para) && i < Math.max(p.de, p.para) ? '' : `<text x="${x(i + 1) + 2}" y="${y(i) + 14}" font-size="12" fill="var(--cor-texto-suave)">× ${f.toLocaleString('pt-BR')}</text>`)).join('');
  const [a, b] = [x(p.de) + larg / 2, x(p.para) + larg / 2];
  const [ya, yb] = [y(p.de) - 4, y(p.para) - 4];
  const arco = p.de === p.para ? '' : `<path d="M${a} ${ya}Q${(a + b) / 2} ${Math.min(ya, yb) - 46} ${b} ${yb}" fill="none" stroke="var(--lab-muda)" stroke-width="3.5"/><circle cx="${b}" cy="${yb}" r="5" fill="var(--lab-muda)"/>`;
  return { altura: base + 4, miolo: degraus + setas + arco };
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const { p } = estado;
  const campo = explorar ? 'texto' : 'resposta';
  const unidades = (nome, titulo) => `<div class="lab-linha"><span>${titulo}</span>${htmlEscolha(nome, titulo, M.GRANDEZAS[p.grandeza].unidades.map((u, i) => [i, u]))}</div>`;
  palco.innerHTML = `${explorar ? `<label class="lab-linha"><span>O que medir</span><select id="lab-grandeza">${Object.entries(M.GRANDEZAS).map(([id, g]) => `<option value="${id}">${g.nome}</option>`).join('')}</select></label>` : ''}
    <svg class="lab-desenho" viewBox="0 0 320 160" role="img"></svg>
    <label class="lab-campo"><span>${explorar ? 'Número' : 'Sua resposta'}</span><input id="lab-numero" type="text" inputmode="decimal" autocomplete="off" maxlength="14" value="${esc(p[campo])}"><b data-unidade></b></label>
    ${explorar ? `${unidades('de', 'De')}${unidades('para', 'Para')}<div class="lab-saida" aria-live="polite"></div>` : ''}`;
  const svg = palco.querySelector('svg');

  const pintar = () => {
    const d = svgEscada(p, explorar);
    svg.setAttribute('viewBox', `0 0 320 ${d.altura}`);
    svg.innerHTML = d.miolo;
    svg.setAttribute('aria-label', `Escada das unidades: de ${M.unidade(p, 'de')} para ${M.unidade(p, 'para')}`);
    palco.querySelector('[data-unidade]').textContent = M.unidade(p, explorar ? 'de' : 'para');
    if (!explorar) return;
    ['de', 'para'].forEach((c) => marcarEscolha(palco, c, p[c]));
    const v = M.ler(p.texto);
    palco.querySelector('.lab-saida').innerHTML = v === null ? '' : `<strong>= ${M.porExtenso(M.converter(p, v))} ${M.unidade(p, 'para')}</strong>
      <span>Conta: ${M.conta(p)}</span><span>Notação científica: ${M.cientifica(M.converter(p, v))} ${M.unidade(p, 'para')}</span>`;
  };
  const mudou = () => { pintar(); mexeu(M.fraseMudou(p)); };
  palco.querySelector('#lab-numero').addEventListener('input', (e) => { p[campo] = e.target.value; mudou(); });
  if (explorar) {
    const grandeza = palco.querySelector('#lab-grandeza');
    grandeza.value = p.grandeza;
    grandeza.addEventListener('change', () => {
      Object.assign(p, { grandeza: grandeza.value, de: 0, para: 1 });
      montar(palco, extras, { estado, explorar, mexeu }); // outras unidades: a tela muda inteira
      palco.querySelector('#lab-grandeza').focus();
      mexeu(M.fraseMudou(p));
    });
    ['de', 'para'].forEach((c) => ligarEscolha(palco, c, (v) => { p[c] = Number(v); mudou(); }));
    svg.classList.add('lab-toca');
    svg.addEventListener('click', (e) => { const d = e.target.closest('[data-degrau]'); if (d) { p.para = Number(d.dataset.degrau); mudou(); } });
  }
  pintar();
}
