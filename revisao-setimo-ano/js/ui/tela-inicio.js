// Tela inicial: apresenta os 3 temas e as 3 áreas (conteúdo, atividades, jogos).

import { TEMAS } from '../dados/conteudo.js';
import { esc } from './comum.js';

export function renderizar(el) {
  el.innerHTML = `
    <h1>Revisão de Matemática</h1>
    <p class="suave">Estude o conteúdo, pratique nas atividades e teste a rapidez nos jogos.</p>

    <h2>Temas da revisão</h2>
    <div class="grade">
      ${TEMAS.map((t) => `
        <section class="cartao escolha">
          <strong>${esc(t.titulo)}</strong>
          <p class="suave">${esc(t.resumo)}</p>
          <a class="botao" href="#/conteudo/${t.id}">Estudar</a>
        </section>`).join('')}
    </div>

    <h2>O que fazer</h2>
    <div class="grade">
      <section class="cartao escolha">
        <strong>1. Conteúdo</strong>
        <p class="suave">Explicação curta de cada tema, com exemplos resolvidos.</p>
        <a class="botao" href="#/conteudo">Abrir conteúdo</a>
      </section>
      <section class="cartao escolha escolha--verde">
        <strong>2. Atividades</strong>
        <p class="suave">Múltipla escolha, verdadeiro ou falso, resposta numérica e associar colunas.</p>
        <a class="botao" href="#/atividades">Fazer atividades</a>
      </section>
      <section class="cartao escolha escolha--amarelo">
        <strong>3. Jogos</strong>
        <p class="suave">Jogo da memória e Desafio relâmpago contra o relógio.</p>
        <a class="botao" href="#/jogos">Jogar</a>
      </section>
    </div>`;
}
