// Ícones coloridos do visual Constelação (guia V6.1): traço grosso, cor e contorno escuro. Sem emoji.
// Mesmos nomes de js/ui/icones.js (que usa este conjunto quando o visual é 'ceu') e mais os da barra.
// As cores vêm de tokens-ceu.css (--ic-*), nunca fixas aqui.

const c = (nome) => `style="fill:var(--ic-${nome})"`;
const t = 'style="stroke:var(--ic-contorno)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const svg = (corpo) => `<svg class="icone icone--cor" viewBox="0 0 44 44" width="20" height="20" aria-hidden="true">${corpo}</svg>`;

const estrela = '<path d="M22 4l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" ';
const fogo = 'M22 5c7 9 12 14 12 21a12 12 0 0 1-24 0c0-6 4-10 6-13 1 5 3 6 6 6-3-6-2-10 0-14z';

export const ICONES_CEU = {
  inicio: svg(`<path d="M7 21L22 8l15 13v15H27V27h-10v9H7z" ${c('ciano')} ${t}/>`),
  mapa: svg(`<path d="M9 30L18 12 29 20 36 9" fill="none" style="stroke:var(--ic-roxo)" stroke-width="3"/>`
    + `<g ${t} stroke-width="2"><circle cx="9" cy="30" r="4.5" ${c('amarelo')}/><circle cx="18" cy="12" r="4.5" ${c('amarelo')}/>`
    + `<circle cx="29" cy="20" r="4.5" ${c('amarelo')}/><circle cx="36" cy="9" r="4" ${c('branco')}/></g>`),
  perfil: svg(`<circle cx="22" cy="16" r="7" ${c('amarelo')} ${t}/><path d="M8 37c2-8 8-11 14-11s12 3 14 11z" ${c('roxo')} ${t}/>`),
  loja: svg(`<path d="M8 17h28l-3 19H11z" ${c('laranja')} ${t}/><path d="M15 17v-4a7 7 0 0 1 14 0v4" fill="none" ${t}/>`),
  ajustes: svg(`<circle cx="22" cy="22" r="13" ${c('cinza')} ${t} stroke-dasharray="6 3.5"/><circle cx="22" cy="22" r="5" ${c('branco')} ${t}/>`),
  chama: svg(`<path d="${fogo}" ${c('laranja')} ${t}/><path d="M22 23c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z" ${c('amarelo')}/>`),
  estrela: svg(`${estrela}${c('amarelo')} ${t}/>`),
  moeda: svg(`<circle cx="22" cy="22" r="15" ${c('moeda')} ${t}/><circle cx="22" cy="22" r="9" fill="none" style="stroke:var(--ic-moeda-2)" stroke-width="3"/>`),
  raio: svg(`<path d="M24 4L10 25h11l-2 15 15-22H23z" ${c('roxo')} ${t}/>`),
  alvo: svg(`<circle cx="22" cy="22" r="16" ${c('branco')} ${t}/><circle cx="22" cy="22" r="9" ${c('coral')} ${t}/><circle cx="22" cy="22" r="3" ${c('contorno')}/>`),
  livro: svg(`<path d="M24 13a4 4 0 0 1 4-4h8v24h-8a4 4 0 0 0-4 4zM24 13a4 4 0 0 0-4-4H8v24h12a4 4 0 0 1 4 4z" ${c('ciano')} ${t}/>`),
  certo: svg(`<circle cx="22" cy="22" r="16" ${c('verde')} ${t}/><path d="M14 22l6 6 11-12" fill="none" style="stroke:var(--ic-contorno)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`),
  errado: svg(`<circle cx="22" cy="22" r="16" ${c('coral')} ${t}/><path d="M16 16l12 12M28 16L16 28" style="stroke:var(--ic-contorno)" stroke-width="4.5" stroke-linecap="round"/>`),
  medalha: svg(`<path d="M15 26l-4 14 11-5 11 5-4-14" ${c('roxo')} ${t}/><circle cx="22" cy="17" r="11" ${c('amarelo')} ${t}/>`),
  cadeado: svg(`<rect x="9" y="19" width="26" height="19" rx="5" ${c('cinza')} ${t}/><path d="M15 19v-5a7 7 0 0 1 14 0v5" fill="none" ${t}/>`),
  refazer: svg(`<path d="M8 32a14 14 0 1 1 6 4" fill="none" ${t} stroke-width="3.5"/><path d="M4 28l4 5 5-4" fill="none" ${t} stroke-width="3.5"/><path d="M22 14v9l6 4" fill="none" style="stroke:var(--ic-roxo)" stroke-width="3.5" stroke-linecap="round"/>`),
  lapis: svg(`<path d="M9 35l2-8L29 9a3 3 0 0 1 5 0l1 1a3 3 0 0 1 0 5L17 33z" ${c('amarelo')} ${t}/><path d="M9 35l2-8 6 6z" ${c('contorno')}/>`),
  escudo: svg(`<path d="M22 5l15 6v10c0 10-7 16-15 19C14 37 7 31 7 21V11z" ${c('ciano')} ${t}/>`),
  dica: svg(`<path d="M22 5a12 12 0 0 1 8 21v5H14v-5A12 12 0 0 1 22 5z" ${c('amarelo')} ${t}/><path d="M16 36h12M18 40h8" fill="none" ${t}/>`),
  som: svg(`<path d="M7 17h7l9-8v26l-9-8H7z" ${c('ciano')} ${t}/><path d="M29 16a8 8 0 0 1 0 12M33 11a14 14 0 0 1 0 22" fill="none" ${t}/>`),
  cuidado: svg(`<path d="M22 5L40 37H4z" ${c('coral')} ${t}/><path d="M22 16v10M22 31v1" fill="none" style="stroke:var(--ic-contorno)" stroke-width="4" stroke-linecap="round"/>`)
};
