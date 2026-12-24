// Astronauta dentro da página (P4b): lê o SVG da pose uma vez (o service worker entrega a cópia guardada sem internet),
// cola no HTML com ids próprios e deixa o CSS (css/mascote.css) fazê-lo respirar e piscar.

import { NOME_POSE, prepararSvg } from '../motor/mascote.js';
import { estiloDaAparencia } from '../motor/aparencia.js';
import { lerAparencia } from '../db/aparencia.js';

const lidos = new Map();
let contador = 0;
const prontas = new Map(); // poses já lidas, para quem monta a tela sem poder esperar (estados.js)
export const poseLida = (pose) => prontas.get(pose) || null;

export function carregarPose(pose) {
  if (!lidos.has(pose)) {
    lidos.set(pose, fetch(`icons/mascotes/${NOME_POSE(pose)}`)
      .then((r) => { if (!r.ok) throw new Error(pose); return r.text(); })
      .then((texto) => { prontas.set(pose, texto); return texto; })
      .catch(() => { lidos.delete(pose); return null; }));
  }
  return lidos.get(pose);
}

// Texto do SVG já lido -> HTML do astronauta, com a pele e o cabelo escolhidos (P4c; aparencia = a do aluno, se não vier outra).
// Sem SVG (falha de rede), devolve '' e a tela fica sem ele.
export function htmlMascote(texto, classe = '', aparencia = lerAparencia()) {
  if (!texto) return '';
  contador += 1;
  return `<span class="mascote ${classe}" style="${estiloDaAparencia(aparencia)}">${prepararSvg(texto, `m${contador}`)}</span>`;
}
