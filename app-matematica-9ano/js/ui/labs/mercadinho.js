// Laboratório "Mercadinho" (F9.3, L2): escolher quantos de cada produto cabem no orçamento. A faixa enche conforme a compra.
// Contas e frases em motor/lab-mercadinho.js. Nos desafios o total fica escondido: o aluno calcula e confere.

import * as M from '../../motor/lab-mercadinho.js';
import { copiar } from '../../motor/lab-numeros.js';
import { htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-mercadinho.js';
export const INICIO = 'Escolha o orçamento e ponha produtos no carrinho.';
export const estadoInicial = () => ({ p: { orcamento: 60, q: [1, 2, 0, 0] } });
export const comecar = (estado, i) => { estado.p = copiar(M.DESAFIOS[i].comeco); };

const CORES = ['--lab-a', '--lab-b', '--lab-c', '--lab-d'];
const L = 300;

// Cada produto vira um pedaço da faixa, do tamanho do que custou; a linha marca o orçamento
function svgCarrinho(p) {
  const total = Math.max(p.orcamento, M.gasto(p));
  const x = (v) => (v / total) * L;
  let ja = 0;
  const pedacos = p.q.flatMap((n, i) => Array.from({ length: n }, () => {
    const r = `<rect x="${(10 + x(ja)).toFixed(1)}" y="34" width="${x(M.PRODUTOS[i].preco).toFixed(1)}" height="40" rx="4" fill="var(${CORES[i]})" stroke="var(--cor-superficie)" stroke-width="2"/>`;
    ja += M.PRODUTOS[i].preco;
    return r;
  }));
  const fim = 10 + x(p.orcamento);
  return `<rect x="10" y="34" width="${L}" height="40" rx="6" fill="var(--lab-prato)" stroke="var(--lab-linha)" stroke-width="2"/>${pedacos.join('')}
    <path d="M${fim} 24V84" stroke="var(--cor-texto)" stroke-width="3" stroke-dasharray="5 4"/>
    <text x="${fim}" y="16" text-anchor="${fim > 250 ? 'end' : 'middle'}" font-size="15" fill="var(--cor-texto)">Orçamento: R$ ${p.orcamento}</text>`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const cor = (i) => `<i class="lab-cor" style="background:var(${CORES[i]})"></i>`;
  palco.innerHTML = `${explorar ? htmlEscolha('orcamento', 'Orçamento', M.ORCAMENTOS.map((v) => [v, `R$ ${v}`])) : ''}
    <svg class="lab-desenho" viewBox="0 0 320 90" role="img"></svg><div class="lab-valores lab-valores--par"></div>
    ${M.PRODUTOS.map((d, i) => htmlPasso(i, d.nome, `${cor(i)}${d.nome} <small>R$ ${d.preco}</small>`)).join('')}`;
  const svg = palco.querySelector('svg');

  const pintar = () => {
    const { p } = estado; const s = M.saldo(p);
    svg.innerHTML = svgCarrinho(p);
    svg.setAttribute('aria-label', `Orçamento de R$ ${p.orcamento} e ${p.q.reduce((a, b) => a + b, 0)} produtos no carrinho`);
    palco.querySelector('.lab-valores').innerHTML = `<span><small>Gasto</small>${explorar ? `R$ ${M.gasto(p)}` : '?'}</span><span><small>${explorar && s < 0 ? 'Passou' : 'Sobra'}</small>${explorar ? `R$ ${Math.abs(s)}` : '?'}</span>`;
    p.q.forEach((n, i) => porValor(palco, i, n, n === 0, n === M.MAXIMO));
    marcarEscolha(palco, 'orcamento', p.orcamento);
  };
  const por = (novo) => { estado.p = novo; pintar(); mexeu(M.fraseMudou(novo)); };
  ligarPassos(palco, (i, v) => por(M.mudar(estado.p, Number(i), v)));
  ligarEscolha(palco, 'orcamento', (v) => por({ ...estado.p, orcamento: Number(v) }));
  pintar();
}
