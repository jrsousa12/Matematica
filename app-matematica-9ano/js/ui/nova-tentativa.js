// Nova tentativa depois do erro (F3.4): errou na lição guiada ou no treino livre, o aluno ganha uma pista (o motivo da
// alternativa que marcou, sem dizer a certa) e pode tentar de novo antes de ver a resposta. Em verdadeiro ou falso
// não vale (dois botões = chute). No treino, a resposta registrada é sempre a 1ª: a 2ª não grava nada nem dá XP.

import { ICONES } from './icones.js';
import { corpoQuestao } from './questao-ui.js';

const SEM_PISTA = 'Releia o enunciado com calma e confira cada passo da conta.';

export const permiteNovaTentativa = (sessao, q) =>
  sessao.tipo === 'treino' && !sessao.refazer && q.tipo !== 'verdadeiro_falso';

export function htmlPista(motivo) {
  return `<div class="gaveta pilha-sm"><div class="feedback feedback--erro">
    <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${ICONES.errado}</span>
      <span class="feedback__texto">Ainda não. Quer tentar de novo?</span></p>
    <p class="pequeno">${motivo || SEM_PISTA}</p></div>
    <button class="botao" id="tentar-de-novo">Tentar de novo</button>
    <button class="botao botao--fantasma" id="ver-resposta">Ver a resposta</button></div>`;
}

// Trava os controles e pinta só a alternativa marcada (a certa continua escondida).
export function travarSemRevelar(container, bruto) {
  container.querySelectorAll('.alternativa, .tecla, #conferir').forEach((b) => { b.disabled = true; });
  container.querySelector('#digitado')?.setAttribute('readonly', '');
  container.querySelector(`.alternativa[data-valor="${bruto}"]`)?.classList.add('alternativa--errada');
}

export function ligarPista(saida, aoTentar, aoVer) {
  saida.querySelector('#tentar-de-novo').addEventListener('click', aoTentar);
  saida.querySelector('#ver-resposta').addEventListener('click', aoVer);
}

// Troca o cartão da questão por um novo, limpo (o teclado do computador do antigo se desliga sozinho).
export function reabrirQuestao(container, q) {
  const velho = container.querySelector('.card--questao');
  const novo = velho.cloneNode(false);
  novo.innerHTML = corpoQuestao(q);
  velho.replaceWith(novo);
}
