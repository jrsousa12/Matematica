// Laboratório "Equação passo a passo" (F9.6, L3): o aluno escolhe um número e a operação; ela vale para os dois lados da
// balança. Em Explorar há também o 2º grau (segundo-grau.js). Contas e frases em motor/lab-equacao.js.

import * as M from '../../motor/lab-equacao.js';
import { esc } from '../comum.js';
import { htmlEscolha, htmlPasso, ligarEscolha, ligarPassos, marcarEscolha, porValor } from './pecas.js';
import { INICIO_2, montarSegundoGrau } from './segundo-grau.js';

export { DESAFIOS } from '../../motor/lab-equacao.js';
export const INICIO = 'Escolha um número e uma operação. Ela vale para os dois lados.';
export const inicio = (estado) => (estado.grau === 1 ? INICIO : INICIO_2);
const nova = (estado, p) => { estado.p = { ...p }; estado.passos = []; estado.n = 1; };
export const estadoInicial = () => { const e = { exemplo: 0, grau: 1, raizes: { r: -1, s: 3 } }; nova(e, M.EXEMPLOS[0]); return e; };
export const comecar = (estado, i) => nova(estado, M.DESAFIOS[i].comeco);

const MAX_CAIXAS = 6;

// As peças de um prato: caixas x (uma a uma até 6) e o peso. O que é negativo fica tracejado.
function svgPrato(centro, m, n) {
  const pecas = [];
  const caixa = (texto, largura, cor, negativo) => pecas.push({ texto, largura, cor, negativo });
  if (Math.abs(m) <= MAX_CAIXAS) for (let i = 0; i < Math.abs(m); i++) caixa(m < 0 ? '−x' : 'x', 26, '--lab-a', m < 0);
  else caixa(M.lado(m, 0), 56, '--lab-a', m < 0);
  if (n) caixa(M.lado(0, n), 44, '--lab-b', n < 0);
  // Até 4 peças por andar, de baixo para cima
  const andares = [];
  pecas.forEach((p, i) => { (andares[Math.floor(i / 4)] ??= []).push(p); });
  return andares.map((andar, k) => {
    const total = andar.reduce((s, p) => s + p.largura + 3, -3);
    let x = centro - total / 2; const y = 72 - k * 29;
    return andar.map((p) => {
      const r = `<rect x="${x}" y="${y}" width="${p.largura}" height="26" rx="5" fill="${p.negativo ? 'var(--cor-superficie)' : `var(${p.cor})`}" stroke="var(${p.cor})" stroke-width="2.5" ${p.negativo ? 'stroke-dasharray="4 3"' : ''}/>
        <text x="${x + p.largura / 2}" y="${y + 18}" text-anchor="middle" font-size="15" font-weight="700" fill="${p.negativo ? 'var(--cor-texto)' : 'var(--lab-sobre)'}">${p.texto}</text>`;
      x += p.largura + 3;
      return r;
    }).join('');
  }).join('');
}

const svgBalanca = (p) => `${svgPrato(84, p.a, p.b)}${svgPrato(236, p.c, p.d)}
  <path d="M18 101H150M170 101H302" stroke="var(--cor-texto)" stroke-width="5" stroke-linecap="round"/>
  <path d="M84 101v14H236v-14M160 115v22" fill="none" stroke="var(--lab-linha)" stroke-width="5" stroke-linejoin="round"/>
  <path d="M136 142L160 120L184 142Z" fill="var(--lab-linha)"/>`;

export function montar(palco, extras, { estado, explorar, mexeu }) {
  if (!explorar) { montarBalanca(palco, extras, { estado, explorar, mexeu }); return; }
  palco.innerHTML = `${htmlEscolha('grau', 'Grau da equação', [[1, '1º grau'], [2, '2º grau']])}<div data-grau></div>`;
  const lugar = palco.querySelector('[data-grau]');
  const mostrar = () => {
    marcarEscolha(palco, 'grau', estado.grau);
    extras.innerHTML = '';
    if (estado.grau === 1) montarBalanca(lugar, extras, { estado, explorar, mexeu }); else montarSegundoGrau(lugar, estado.raizes, mexeu);
  };
  ligarEscolha(palco, 'grau', (g) => { estado.grau = Number(g); mostrar(); mexeu(inicio(estado)); });
  mostrar();
}

function montarBalanca(palco, extras, { estado, explorar, mexeu }) {
  palco.innerHTML = `<svg class="lab-desenho" viewBox="0 0 320 146" role="img"></svg>
    <p class="lab-conta" aria-live="polite"></p><ol class="lab-passos"></ol>${htmlPasso('n', 'Número')}
    <div class="lab-ops" role="group" aria-label="Operação nos dois lados">${M.OPERACOES.map((op) => `<button type="button" class="lab-tecla" data-op="${op}"></button>`).join('')}
      <button type="button" class="lab-tecla" id="lab-desfazer">Desfazer</button></div>`;
  extras.innerHTML = explorar ? '<button type="button" class="botao botao--secundario" id="lab-outra">Outra equação</button>' : '';

  const pintar = () => {
    const { p, n } = estado;
    const svg = palco.querySelector('svg');
    svg.innerHTML = svgBalanca(p);
    svg.setAttribute('aria-label', `Balança em equilíbrio: ${M.escrever(p)}`);
    palco.querySelector('.lab-conta').textContent = M.escrever(p);
    palco.querySelector('.lab-passos').innerHTML = estado.passos.map((x) => `<li>${esc(M.escrever(x.p))} <small>${esc(x.nome)} dos dois lados</small></li>`).join('');
    porValor(palco, 'n', n, n === M.NUMERO.min, n === M.NUMERO.max);
    palco.querySelectorAll('[data-op]').forEach((b) => { b.textContent = M.nomeOp(b.dataset.op, n); b.disabled = !M.pode(p, b.dataset.op, n); });
    palco.querySelector('#lab-desfazer').disabled = !estado.passos.length;
  };
  ligarPassos(palco, (_, v) => { estado.n += v; pintar(); });
  palco.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => {
    const antes = estado.p; const { op } = b.dataset;
    estado.passos.push({ p: antes, nome: M.nomeOp(op, estado.n) });
    estado.p = M.aplicar(antes, op, estado.n);
    pintar();
    mexeu(M.fraseOp(antes, estado.p, op, estado.n));
  }));
  palco.querySelector('#lab-desfazer').addEventListener('click', () => {
    estado.p = estado.passos.pop().p;
    pintar();
    mexeu(`Voltou para ${M.escrever(estado.p)}.`);
  });
  extras.querySelector('#lab-outra')?.addEventListener('click', () => {
    estado.exemplo = (estado.exemplo + 1) % M.EXEMPLOS.length;
    nova(estado, M.EXEMPLOS[estado.exemplo]);
    pintar();
    mexeu(`Nova equação: ${M.escrever(estado.p)}.`);
  });
  pintar();
}
