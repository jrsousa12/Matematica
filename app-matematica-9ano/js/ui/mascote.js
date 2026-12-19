// Astronauta dentro da página (P4b): lê o SVG da pose uma vez (o service worker entrega a cópia guardada sem internet),
// cola no HTML com ids próprios e deixa o CSS (css/mascote.css) fazê-lo respirar e piscar.

import { NOME_POSE, prepararSvg } from '../motor/mascote.js';

const lidos = new Map();
let contador = 0;

export function carregarPose(pose) {
  if (!lidos.has(pose)) {
    lidos.set(pose, fetch(`icons/mascotes/${NOME_POSE(pose)}`)
      .then((r) => { if (!r.ok) throw new Error(pose); return r.text(); })
      .catch(() => { lidos.delete(pose); return null; }));
  }
  return lidos.get(pose);
}

// Texto do SVG já lido -> HTML do astronauta. Sem SVG (falha de rede), devolve '' e a tela fica sem ele.
export function htmlMascote(texto, classe = '') {
  if (!texto) return '';
  contador += 1;
  return `<span class="mascote ${classe}">${prepararSvg(texto, `m${contador}`)}</span>`;
}
