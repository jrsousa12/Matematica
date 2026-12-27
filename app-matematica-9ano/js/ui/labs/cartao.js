// Cartão de um laboratório na lista (#/labs e aba Laboratórios de #/jogos). Os reformados mostram os 3 desafios.

import { DESAFIOS_POR_LAB, situacaoDesafios } from '../../motor/lab-desafios.js';
import { esc } from '../comum.js';
import { miniatura } from '../miniaturas.js';

// marcas: 'feito' | 'agora' | '' para cada barrinha
export const htmlBarras = (marcas, rotulo) => `<span class="lab-barras" role="img" aria-label="${rotulo}">${marcas.map((m) => `<i class="${m}"></i>`).join('')}</span>`;

export function cartaoLab(l, feitos, { ativo = false, sub = false } = {}) {
  const situacao = situacaoDesafios(feitos, l.id);
  const n = situacao.filter(Boolean).length;
  return `<a class="lab-card ${ativo ? 'lab-card--ativo' : ''}" href="#/labs/${l.id}" data-lab="${l.id}"${ativo ? ' aria-current="page"' : ''}>${miniatura(l.id)}
    <span class="lab-card__texto"><strong>${esc(l.titulo)}</strong>
    ${sub ? `<span class="pequeno suave">${esc(l.sub)}</span>` : ''}
    ${l.carregar ? htmlBarras(situacao.map((f) => (f ? 'feito' : '')), `${n} de ${DESAFIOS_POR_LAB} desafios feitos`) : ''}
    ${ativo ? '<span class="ver ver--aberto">Aberto</span>' : '<span class="ver" aria-hidden="true">Abrir</span>'}</span></a>`;
}
