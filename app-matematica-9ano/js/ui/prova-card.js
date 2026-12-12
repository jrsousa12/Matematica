// Cartão da prova na tela inicial (F5.1): "Faltam N dias para a prova" com atalho para estudar.
// Na véspera e no dia da prova o atalho leva ao plano da véspera (F5.2). Sem data de prova no calendário, não aparece.

import { mostrarContagem, faseDaProva, textoFaltam } from '../motor/prova.js';
import { esc } from './comum.js';
import { ICONES } from './icones.js';

export function cardProva(r) {
  if (!mostrarContagem(r.prova)) return '';
  const fase = faseDaProva(r.prova.faltam);
  const perto = fase !== 'contagem';
  const alvo = perto ? '#/vespera' : (r.habilidade ? `#/habilidade/${esc(r.habilidade.codigo)}` : '#/mapa');
  const rotulo = perto ? 'Abrir o plano da véspera' : (r.habilidade ? 'Estudar agora' : 'Abrir o mapa do ano');
  return `<section class="card atalho" aria-label="Contagem para a prova">
    <span class="atalho__icone">${ICONES.lapis}</span>
    <div class="atalho__corpo pilha-sm"><span class="rotulo">Prova</span>
      <p><strong>${esc(textoFaltam(r.prova))}</strong></p>
      <a class="botao ${perto ? '' : 'botao--secundario'}" href="${alvo}">${rotulo}</a></div></section>`;
}
