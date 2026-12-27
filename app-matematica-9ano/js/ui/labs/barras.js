// Laboratório "Barras e reta numérica" (F9.12, L4): arrastar as 5 barras e ver média, mediana e moda; a reta mostra os mesmos
// valores em ordem. Nos desafios as medidas ficam escondidas: o aluno calcula e confere. Contas em motor/lab-barras.js.

import * as M from '../../motor/lab-barras.js';
import { copiar, numero } from '../../motor/lab-numeros.js';
import { arrastar, htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-barras.js';
export const INICIO = 'Arraste uma barra para cima ou para baixo.';
export const estadoInicial = () => ({ p: { valores: [4, 7, 3, 9, 7] }, qual: 0 });
export const comecar = (estado, i) => { estado.p = copiar(M.DESAFIOS[i].comeco); estado.qual = 0; };

const [ALTO, BASE, LARG] = [22, 172, 60]; // topo do valor 10, linha do zero e largura de cada coluna
const y = (v) => BASE - (v / M.MAXIMO) * (BASE - ALTO);
const x = (v) => 20 + (v / M.MAXIMO) * 280;

function svgBarras({ valores }, qual, explorar) {
  const barras = valores.map((v, i) => `<rect x="${17 + i * LARG}" y="${y(v)}" width="46" height="${BASE - y(v)}" rx="6" fill="var(${i === qual ? '--lab-a' : '--lab-linha'})"/>
    <path d="M${28 + i * LARG} ${y(v)}h24" stroke="var(--cor-texto)" stroke-width="4" stroke-linecap="round"/>
    <text x="${40 + i * LARG}" y="${y(v) - 7}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--cor-texto)">${v}</text>`).join('');
  const media = M.media({ valores });
  // Reta: valores repetidos empilham
  const vistos = {};
  const bolas = valores.map((v, i) => { const n = vistos[v] = (vistos[v] ?? 0) + 1; return `<circle cx="${x(v)}" cy="${250 - n * 11}" r="5" fill="var(${i === qual ? '--lab-a' : '--lab-linha'})"/>`; }).join('');
  const riscos = Array.from({ length: 11 }, (_, v) => `<path d="M${x(v)} 246v8" stroke="var(--cor-texto)" stroke-width="2"/><text x="${x(v)}" y="270" text-anchor="middle" font-size="13" fill="var(--cor-texto-suave)">${v}</text>`).join('');
  const medidas = !explorar ? '' : `<path d="M12 ${y(media)}H308" stroke="var(--lab-muda)" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M${x(media)} 254l-6 0l6 -11l6 11z" fill="var(--lab-muda)"/>`;
  return `<path d="M12 ${BASE}H308" stroke="var(--cor-texto)" stroke-width="2"/>${barras}<path d="M14 250H306" stroke="var(--cor-texto)" stroke-width="2"/>${riscos}${bolas}${medidas}`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  palco.innerHTML = `<svg class="lab-desenho lab-arrasta" viewBox="0 0 320 276" role="img"></svg>
    ${explorar ? '<p class="pequeno suave lab-legenda">Tracejado e triângulo: a média.</p><div class="lab-valores lab-valores--par lab-valores--tres"></div>' : ''}
    ${htmlEscolha('qual', 'Qual barra', estado.p.valores.map((_, i) => [i, `${i + 1}ª`]))}${htmlPasso('v', 'Valor da barra')}`;
  const svg = palco.querySelector('svg');
  const pintar = () => {
    const { p, qual } = estado;
    svg.innerHTML = svgBarras(p, qual, explorar);
    svg.setAttribute('aria-label', `Barras com os valores ${p.valores.join(', ')}`);
    if (explorar) palco.querySelector('.lab-valores').innerHTML = [['Média', numero(M.media(p))], ['Mediana', M.mediana(p)], ['Moda', M.textoModa(p)]].map(([n, v]) => `<span><small>${n}</small>${v}</span>`).join('');
    marcarEscolha(palco, 'qual', qual);
    porValor(palco, 'v', p.valores[qual], p.valores[qual] === 0, p.valores[qual] === M.MAXIMO);
  };
  const por = (i, v) => {
    const antes = estado.p; const mudouBarra = i !== estado.qual;
    estado.qual = i; estado.p = M.mudar(antes, i, v);
    const mudouValor = estado.p.valores[i] !== antes.valores[i];
    if (mudouBarra || mudouValor) pintar();
    if (mudouValor) mexeu(M.fraseMudou(antes, estado.p));
  };
  ligarPassos(palco, (_, v) => por(estado.qual, estado.p.valores[estado.qual] + v));
  ligarEscolha(palco, 'qual', (i) => por(Number(i), estado.p.valores[i]));
  // A barra é escolhida no começo do toque; depois o dedo só muda a altura dela
  arrastar(svg, (px, py, comeco) => {
    const i = comeco ? Math.max(0, Math.min(4, Math.floor((px - 10) / LARG))) : estado.qual;
    por(i, Math.round(((BASE - py) / (BASE - ALTO)) * M.MAXIMO));
  }, (_, py) => py < BASE + 14); // a reta de baixo só mostra: tocar nela não mexe nas barras
  pintar();
}
