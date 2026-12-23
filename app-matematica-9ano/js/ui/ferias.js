// Cartões das férias na Início: a sequência guardada e a missão de férias.

import { esc } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

// s = situacaoFerias(); fora das pausas não mostra nada.
export function htmlFerias(s) {
  if (!s) return '';
  const guardada = s.dias ? `Sua sequência de ${s.dias} ${s.dias === 1 ? 'dia está guardada' : 'dias está guardada'}.` : 'Os dias da pausa não contam na sequência.';
  const botao = s.andamento ? '<button type="button" class="botao" data-acao="continuar">Continuar</button>'
    : s.disponivel ? '<button type="button" class="botao" data-acao="ferias">Começar</button>' : '';
  return `<section class="card pilha-sm" id="cartao-pausa"><h2>${esc(s.nome)}</h2><p>${guardada}</p>
      <p class="pequeno suave">Volta a contar em ${formatarDiaBr(s.volta)}.</p></section>
    <section class="card pilha-sm" id="cartao-ferias"><span class="rotulo">Missão de férias</span>
      <p class="pequeno">${s.feita ? 'Missão de férias de hoje feita. Amanhã tem outra.' : `Opcional: ${s.total ?? 8} questões do que você já viu, com XP em dobro.`}</p>${botao}</section>`;
}
