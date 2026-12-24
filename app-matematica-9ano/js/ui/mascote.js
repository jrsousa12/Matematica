// Astronauta dentro da página (P4b): lê o SVG da pose uma vez (o service worker entrega a cópia guardada sem internet),
// cola no HTML com ids próprios e deixa o CSS (css/mascote.css) fazê-lo respirar e piscar.

import { NOME_POSE, prepararSvg } from '../motor/mascote.js';
import { estiloDaAparencia } from '../motor/aparencia.js';
import { arquivoAcessorio, vestirSvg } from '../motor/acessorios.js';
import { lerAparencia } from '../db/aparencia.js';

const lidos = new Map();
let contador = 0;
const prontas = new Map(); // poses já lidas, para quem monta a tela sem poder esperar (estados.js)
const pecas = new Map(); // id do acessório -> texto do SVG já lido
const naTela = new Map(); // número do astronauta -> pose, para vestir de novo sem redesenhar a tela
export const poseLida = (pose) => prontas.get(pose) || null;

// Acessório pronto para vestir. Falha de rede: o astronauta aparece sem ele.
export async function carregarAcessorio(id) {
  if (!id || pecas.has(id)) return;
  await fetch(arquivoAcessorio(id)).then(async (r) => { if (r.ok) pecas.set(id, await r.text()); }).catch(() => { /* fica sem */ });
}

export async function carregarPose(pose) {
  if (!lidos.has(pose)) {
    lidos.set(pose, fetch(`icons/mascotes/${NOME_POSE(pose)}`)
      .then((r) => { if (!r.ok) throw new Error(pose); return r.text(); })
      .then((texto) => { prontas.set(pose, texto); return texto; })
      .catch(() => { lidos.delete(pose); return null; }));
  }
  const [texto] = await Promise.all([lidos.get(pose), carregarAcessorio(lerAparencia().acessorio)]);
  return texto;
}

// Texto do SVG já lido -> HTML do astronauta, com a pele, o cabelo e o acessório escolhidos (P4c; aparencia = a do aluno, se não vier outra).
// Sem SVG (falha de rede), devolve '' e a tela fica sem ele.
export function htmlMascote(texto, classe = '', aparencia = lerAparencia()) {
  if (!texto) return '';
  contador += 1;
  naTela.set(String(contador), texto);
  return `<span class="mascote ${classe}" data-astro="${contador}" style="${estiloDaAparencia(aparencia)}">${desenho(texto, contador, aparencia)}</span>`;
}

const desenho = (texto, n, aparencia) => prepararSvg(vestirSvg(texto, pecas.get(aparencia.acessorio)), `m${n}`);

// Trocou o acessório: todo astronauta que está na página muda junto. Também esquece os que já saíram dela.
export async function vestirDeNovo() {
  await carregarAcessorio(lerAparencia().acessorio);
  const vivos = new Map([...document.querySelectorAll('[data-astro]')].map((e) => [e.dataset.astro, e]));
  for (const [n, texto] of naTela) {
    if (vivos.has(n)) vivos.get(n).innerHTML = desenho(texto, n, lerAparencia());
    else naTela.delete(n);
  }
}
