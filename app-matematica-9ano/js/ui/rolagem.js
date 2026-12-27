// Voltar para onde estava (27/12/2026): guarda a rolagem e as partes abertas da tela que sai e as repõe quando o aluno
// volta, pela seta do topo, pelos botões "Voltar" ou pelo voltar do celular. Regras em motor/rolagem.js; usado pelo router.

import { telaDe, trocar } from '../motor/rolagem.js';

let caminho = [];
let pendente = null; // lugar a repor quando a tela que está abrindo ficar pronta
let pelaBarra = false;

const partes = (raiz) => [...raiz.querySelectorAll('details')];
const faixas = (raiz) => [...raiz.querySelectorAll('.trilha-faixa--botao')]; // bimestres recolhidos da Início
const aberta = (faixa) => faixa.getAttribute('aria-expanded') === 'true';
const conteudo = () => document.getElementById('conteudo');

const lugarAtual = () => pendente ?? { // saiu antes de a tela abrir: vale o lugar que ia ser reposto
  y: window.scrollY, partes: partes(conteudo()).map((d) => d.open), faixas: faixas(conteudo()).map(aberta)
};

export const voltando = () => Boolean(pendente);

export function prepararRolagem() {
  history.scrollRestoration = 'manual'; // sem isto o navegador rola a tela velha antes de ela ser guardada
  document.addEventListener('click', (e) => { pelaBarra = Boolean(e.target.closest('.barra-inferior a')); }, true);
}

export function trocouDeTela(evento) {
  const r = trocar(caminho, { de: telaDe(evento.oldURL), lugar: lugarAtual(), para: telaDe(evento.newURL), pelaBarra });
  pelaBarra = false;
  caminho = r.caminho;
  pendente = r.lugar;
}

// A mesma tela vai ser desenhada de novo (chegaram dados do outro celular): fica no mesmo lugar.
export function manterLugar() { pendente = lugarAtual(); }

export function reporRolagem(raiz) {
  const lugar = pendente;
  pendente = null;
  if (lugar) {
    partes(raiz).forEach((d, i) => { d.open = lugar.partes[i] ?? d.open; });
    faixas(raiz).forEach((f, i) => { if (aberta(f) !== (lugar.faixas[i] ?? aberta(f))) f.click(); });
  }
  window.scrollTo(0, lugar?.y ?? 0);
}
