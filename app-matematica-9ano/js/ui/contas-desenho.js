// Desenho das contas (A3): fração empilhada, conta em pé como no caderno e textos dos passos. Só monta HTML.
import { esc } from './comum.js';

// "1/2 + 1/3" vira frações empilhadas; o leitor de tela lê "1/2"
// O sinal não se separa dos números na quebra de linha
export const semQuebra = (texto) => esc(texto).replace(/(?<!:) ([+−×÷])/g, '\u00a0$1').replace(/([+−×÷]) /g, '$1\u00a0');
export const comFracoes = (texto) => semQuebra(texto).replace(/(\d+)\/(\d+)/g,
  (_, n, d) => `<span class="frac" role="img" aria-label="${n}/${d}"><span>${n}</span><span>${d}</span></span>`);

const celulas = (t, n, classe = '') => [...t.padStart(n, ' ')].map((x) => `<span class="${classe}">${x === ' ' ? '&nbsp;' : x}</span>`);

// { sinal, linhas, vai?, res? }: cada algarismo na sua coluna; com mais de um resultado, os primeiros são as parcelas do meio
export function contaEmPe({ sinal, linhas, vai = '', res = [] }, nome) {
  const n = Math.max(...[...linhas, ...res].map((l) => l.length)) + 1, risco = '<span class="pe__risco"></span>';
  const contas = linhas.map((l, i) => { const c = celulas(l, n); if (i === linhas.length - 1) c[0] = `<span>${sinal}</span>`; return c.join(''); }).join('');
  const meio = res.slice(0, -1).map((r) => celulas(r, n).join('')).join('');
  return `<span class="pe" role="img" aria-label="${esc(nome)}" style="grid-template-columns:repeat(${n},.68em)">${vai.trim() ? celulas(vai, n, 'pe__vai').join('') : ''}${contas}${risco}${
    meio ? meio + risco : ''}${res.length ? celulas(res.at(-1), n, 'pe__res').join('') : ''}</span>`;
}

export const htmlConta = (c) => (c.armada ? contaEmPe(c.armada, c.texto) : `<span class="conta-deitada">${comFracoes(c.texto)}</span>`);

// Conta resolvida: em pé ao lado dos passos, ou só os passos
export function htmlResolvida(c) {
  const passos = `<ol>${c.passos.map((p) => `<li>${comFracoes(p)}</li>`).join('')}</ol>`;
  return `<div class="conta-exp">${c.resolvida ? contaEmPe(c.resolvida, `${c.texto} = ${c.certa}`) : ''}${passos}</div>`;
}
