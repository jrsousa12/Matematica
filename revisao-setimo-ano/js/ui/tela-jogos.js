// Aba Jogos: menu com os dois jogos. #jogos-memoria e #jogos-relampago abrem cada um.

import * as memoria from './jogo-memoria.js';
import * as relampago from './jogo-relampago.js';
import { lerRecorde } from './comum.js';

const JOGOS = { memoria, relampago };

export function renderizar(el, [id]) {
  if (JOGOS[id]) return JOGOS[id].iniciar(el);
  const rMem = lerRecorde('memoria');
  const rRel = lerRecorde('relampago');
  el.innerHTML = `
    <h1>Jogos</h1>
    <div class="grade grade--2">
      <section class="cartao escolha" style="--c:var(--s1)">
        <strong>Jogo da memória</strong>
        <p class="suave">Vire as cartas e encontre os pares: cada pergunta tem a sua resposta. Use o menor número de jogadas.</p>
        <p class="suave">${rMem == null ? 'Sem recorde neste aparelho.' : `Recorde: ${rMem} jogadas.`}</p>
        <a class="botao botao--primario" href="#jogos-memoria">Jogar</a>
      </section>
      <section class="cartao escolha" style="--c:var(--s3)">
        <strong>Desafio relâmpago</strong>
        <p class="suave">60 segundos para acertar o máximo de contas de regra de três, juros e probabilidade. Errou, perde 3 segundos.</p>
        <p class="suave">${rRel == null ? 'Sem recorde neste aparelho.' : `Recorde: ${rRel} acertos.`}</p>
        <a class="botao botao--primario" href="#jogos-relampago">Jogar</a>
      </section>
    </div>`;
  return null;
}
