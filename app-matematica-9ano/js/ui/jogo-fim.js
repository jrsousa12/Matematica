// Fim da partida dos jogos rápidos (J3): pontos, recorde e moedas; o que o aluno errou, com a resposta certa e o porquê;
// e o treino só dos erros (sem moedas e sem recorde).

import { ICONES } from './icones.js';
import { htmlMascote } from './mascote.js';
import { esc } from './comum.js';

// disse e certo são frases prontas; porque e extra (HTML) são opcionais.
export function cartaoErro({ acima = '', titulo, disse = '', certo = '', porque = '', extra = '' }) {
  return `<article class="jogo-erro">
    ${acima ? `<p class="pequeno suave">${esc(acima)}</p>` : ''}
    <h3>${esc(titulo)}</h3>
    ${disse || certo ? `<p class="jogo-erro__disse">${disse ? `<span>${ICONES.errado} ${esc(disse)}</span>` : ''}${certo ? `<span>${ICONES.certo} <b>${esc(certo)}</b></span>` : ''}</p>` : ''}
    ${extra}${porque ? `<p>${esc(porque)}</p>` : ''}
  </article>`;
}

export function htmlFim({ titulo, pontos, total, fim, erros, treino, pose, trocar, semErro = 'Nenhum erro!' }) {
  const cartoes = erros.flatMap((e) => e.cartoes);
  const n = cartoes.length;
  const recorde = treino ? '<p class="pequeno suave">Treino não dá moedas nem muda o recorde.</p>'
    : fim.recorde
      ? `<h2>Novo recorde!</h2><p class="pequeno suave">${fim.recordeAnterior ? `O anterior era ${fim.recordeAnterior}.` : 'Primeiro recorde neste jogo.'}</p>`
      : `<p class="pequeno suave">Seu recorde: ${Math.max(fim.recordeAnterior, pontos)}.</p>`;
  const moedas = treino ? '' : fim.moedas
    ? `<p class="jogo-moedas" data-jogo-moedas>${ICONES.moeda} +${fim.moedas} moedas</p>`
    : '<p class="pequeno suave" data-jogo-moedas>Você já ganhou moedas em 3 partidas hoje. Amanhã tem mais.</p>';
  const semNada = treino ? 'Você acertou tudo o que tinha errado.' : trocar ? 'Que tal tentar outra habilidade?' : 'Que tal tentar outro jogo?';
  const revisao = n
    ? `<h2>${n === 1 ? 'O que você errou' : `Os ${n} que você errou`}</h2>${cartoes.join('')}`
    : `<h2>${semErro}</h2><p>${semNada}</p>`;
  return `<div class="pilha jogo-fim">
    <section class="card card--destaque centro pilha-sm recompensa">
      <span class="rotulo">${esc(titulo)}</span>
      <div class="jogo-fim__linha"><span class="jogo-fim__astro">${htmlMascote(pose, 'mascote--respira')}</span>
        <p class="jogo-fim__pontos"><strong>${pontos}</strong> de ${total}</p></div>
      ${recorde}${moedas}
    </section>
    <section class="card pilha-sm jogo-erros" data-jogo-erros>${revisao}</section>
    <button type="button" class="botao" id="jogo-de-novo">Jogar de novo</button>
    ${n ? `<button type="button" class="botao botao--secundario" id="jogo-treinar">${n === 1 ? 'Treinar o que errei' : `Treinar os ${n} que errei`}</button>` : ''}
    ${trocar ? '<button type="button" class="botao botao--secundario" id="jogo-trocar">Trocar a habilidade</button>' : ''}
    <button type="button" class="botao botao--secundario botao--voltar" data-ir-jogos>Voltar aos jogos</button>
  </div>`;
}
