// Jogo da memória: 6 pares sorteados (12 cartas). Cada jogada vira duas cartas.
// iniciar(el) devolve uma função de limpeza (o app chama ao trocar de aba).

import { PARES } from '../dados/pares-memoria.js';
import { embaralhar } from '../motor/util.js';
import { esc, lerRecorde, salvarRecorde } from './comum.js';

const QTD_PARES = 6;

export function iniciar(el) {
  let espera = null;

  function novoJogo() {
    clearTimeout(espera);
    const escolhidos = embaralhar(PARES).slice(0, QTD_PARES);
    const cartas = embaralhar(escolhidos.flatMap(([p, r], par) => [{ par, texto: p }, { par, texto: r }]));
    let abertas = [];
    let jogadas = 0;
    let achados = 0;

    const recorde = lerRecorde('memoria');
    el.innerHTML = `
      <h1>Jogo da memória</h1>
      <p class="suave">Encontre cada pergunta e a sua resposta.</p>
      <div class="placar-jogo"><span data-p="jogadas">Jogadas: 0</span><span data-p="pares">Pares: 0 de ${QTD_PARES}</span>
        <span>${recorde == null ? 'Sem recorde' : `Recorde: ${recorde} jogadas`}</span></div>
      <div class="memoria">${cartas.map((c, i) =>
        `<button class="carta" type="button" data-i="${i}" aria-label="Carta ${i + 1}, virada para baixo"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg></button>`).join('')}</div>
      <div data-p="fim" aria-live="polite"></div>
      <div class="barra-acao"><button class="botao" type="button" data-acao="novo">Novo jogo</button><a class="botao" href="#jogos">Voltar aos jogos</a></div>`;
    el.querySelector('[data-acao="novo"]').addEventListener('click', novoJogo);

    const botoes = [...el.querySelectorAll('.carta')];
    const mostrar = (i) => {
      botoes[i].classList.add('carta--virada');
      botoes[i].textContent = cartas[i].texto;
      botoes[i].setAttribute('aria-label', cartas[i].texto);
    };
    const esconder = (i) => {
      botoes[i].classList.remove('carta--virada');
      botoes[i].innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>';
      botoes[i].setAttribute('aria-label', `Carta ${i + 1}, virada para baixo`);
    };

    botoes.forEach((b, i) => b.addEventListener('click', () => {
      if (abertas.length === 2 || abertas.includes(i) || b.classList.contains('carta--par')) return;
      mostrar(i);
      abertas.push(i);
      if (abertas.length < 2) return;
      jogadas++;
      el.querySelector('[data-p="jogadas"]').textContent = `Jogadas: ${jogadas}`;
      const [a, c] = abertas;
      if (cartas[a].par === cartas[c].par) {
        [a, c].forEach((k) => { botoes[k].classList.add('carta--par'); botoes[k].disabled = true; });
        abertas = [];
        achados++;
        el.querySelector('[data-p="pares"]').textContent = `Pares: ${achados} de ${QTD_PARES}`;
        if (achados === QTD_PARES) fim(jogadas);
      } else {
        espera = setTimeout(() => { esconder(a); esconder(c); abertas = []; }, 1300);
      }
    }));
  }

  function fim(jogadas) {
    const novo = salvarRecorde('memoria', jogadas, false);
    el.querySelector('[data-p="fim"]').innerHTML = `
      <section class="cartao resultado"><svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg><h2>Parabéns!</h2>
        <p class="placar">${jogadas} jogadas</p>
        <p>${esc(novo ? 'Novo recorde neste aparelho!' : `O mínimo possível é ${QTD_PARES} jogadas. Tente de novo!`)}</p></section>`;
  }

  novoJogo();
  return () => clearTimeout(espera);
}
