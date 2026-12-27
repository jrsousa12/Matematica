// Laboratório "Loja da porcentagem" (F9.2, L2): a faixa é o preço em porcentagem; arrastar muda a taxa (ou os meses, nos juros).
// Contas e frases em motor/lab-porcentagem.js. Nos desafios o preço final fica escondido: o aluno calcula e confere.

import * as M from '../../motor/lab-porcentagem.js';
import { reais } from '../../motor/lab-numeros.js';
import { arrastar, htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-porcentagem.js';
export const INICIO = 'Arraste na faixa do preço, ou use os botões.';
export const estadoInicial = () => ({ p: { tipo: 'desconto', preco: 100, taxa: 20, meses: 1 }, mexe: [] });
export const comecar = (estado, i) => { estado.p = { ...M.DESAFIOS[i].comeco }; estado.mexe = M.DESAFIOS[i].mexe; };

const L = 300; // largura útil da faixa, de 10 a 310
const NOMES = { desconto: ['Desconto', 'Você paga'], acrescimo: ['Acréscimo', 'Você paga'], juros: ['Juros', 'Total a pagar'] };

function svgFaixa(p, mostrar) {
  const e = M.escala(p.tipo);
  const x = (porcento) => 10 + (porcento / e) * L;
  const f = M.porcentoFinal(p);
  const [de, ate] = [Math.min(100, f), Math.max(100, f)];
  const marcas = [0, 50, 100, 150, 200].filter((m) => m <= e).map((m) =>
    `<path d="M${x(m)} 92v7" stroke="var(--lab-linha)" stroke-width="2"/><text x="${x(m)}" y="116" text-anchor="${m === 0 ? 'start' : m === e ? 'end' : 'middle'}" font-size="14" fill="var(--cor-texto-suave)">${m}%</text>`).join('');
  return `<text x="10" y="18" font-size="15" fill="var(--cor-texto)">Preço: ${reais(p.preco * 100)}</text>
    <rect x="10" y="26" width="${x(100) - 10}" height="16" rx="6" fill="var(--lab-linha)"/>
    <rect x="10" y="50" width="${x(de) - 10}" height="38" rx="6" fill="var(--lab-certo)"/>
    <rect x="${x(de)}" y="50" width="${x(ate) - x(de)}" height="38" rx="6" fill="${p.tipo === 'desconto' ? 'none' : 'var(--lab-muda)'}" stroke="var(--lab-muda)" stroke-width="3" ${p.tipo === 'desconto' ? 'stroke-dasharray="6 5"' : ''}/>
    ${mostrar && de > 25 ? `<text x="${10 + (x(de) - 10) / 2}" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="var(--lab-sobre)">${de}%</text>` : ''}
    <circle data-pega cx="${x(f)}" cy="69" r="11" fill="var(--cor-superficie)" stroke="var(--cor-contorno)" stroke-width="3"/>${marcas}`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const limites = () => ({ preco: M.PRECO, taxa: M.limitesTaxa(estado.p.tipo), meses: M.MESES });
  const texto = { preco: (v) => `${v}`, taxa: (v) => `${v}%`, meses: (v) => `${v}` };
  const chaves = explorar ? ['preco', 'taxa', 'meses'] : estado.mexe;
  const rotulo = { preco: 'Preço, em reais', taxa: 'Taxa', meses: 'Meses' };
  palco.innerHTML = `${explorar ? htmlEscolha('tipo', 'Tipo de conta', M.TIPOS) : ''}
    <svg class="lab-desenho lab-arrasta" viewBox="0 0 320 122" role="img"></svg><div class="lab-valores lab-valores--par"></div>${chaves.map((c) => htmlPasso(c, rotulo[c])).join('')}`;
  const svg = palco.querySelector('svg');

  const pintar = () => {
    const { p } = estado;
    const [muda, fim] = NOMES[p.tipo];
    svg.innerHTML = svgFaixa(p, explorar);
    svg.setAttribute('aria-label', `Faixa do preço: ${muda.toLowerCase()} de ${p.taxa}%${p.tipo === 'juros' ? ` ao mês, ${p.meses} meses` : ''}`);
    palco.querySelector('.lab-valores').innerHTML = `<span><small>${muda}</small>${explorar ? reais(M.mudanca(p)) : '?'}</span><span><small>${fim}</small>${explorar ? reais(M.final(p)) : '?'}</span>`;
    chaves.forEach((c) => porValor(palco, c, texto[c](p[c]), p[c] <= limites()[c].min, p[c] >= limites()[c].max));
    if (explorar) { palco.querySelector('[data-linha=meses]').hidden = p.tipo !== 'juros'; marcarEscolha(palco, 'tipo', p.tipo); }
  };
  const por = (novo) => {
    if (JSON.stringify(novo) === JSON.stringify(estado.p)) return;
    estado.p = novo;
    pintar();
    mexeu(M.fraseMudou(novo));
  };
  ligarPassos(palco, (c, v) => por(M.ajustar({ ...estado.p, [c]: estado.p[c] + v * limites()[c].passo })));
  ligarEscolha(palco, 'tipo', (tipo) => por(M.ajustar({ ...estado.p, tipo })));
  arrastar(svg, (x) => por(M.aoArrastar(estado.p, ((x - 10) / L) * M.escala(estado.p.tipo))));
  pintar();
}
