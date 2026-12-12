// Corpo de uma ficha-resumo (tópicos, exemplos e "cuidado com"), usado na tela da ficha, no "Reveja" e nas "Minhas colinhas".
// d vem de dadosFicha() (js/motor/ficha.js).

import { destacar } from '../motor/licao.js';
import { ICONES } from './icones.js';

export function corpoFicha(d) {
  const exemplos = d.exemplos.map((e) => `<div class="ficha-exemplo">
      <span class="rotulo">Exemplo</span><p>${e.enunciado}</p>
      ${e.resposta ? `<p class="ficha-exemplo__resposta">Resposta: ${e.resposta}</p>` : ''}</div>`).join('');
  return `<ul class="resumo-licao">${d.topicos.map((t) => `<li>${destacar(t)}</li>`).join('')}</ul>
    ${exemplos}
    ${d.cuidado ? `<div class="atencao__caixa atencao__caixa--erro"><span aria-hidden="true">${ICONES.cuidado}</span>
      <p><strong>Cuidado com</strong><br>${destacar(d.cuidado)}</p></div>` : ''}`;
}
