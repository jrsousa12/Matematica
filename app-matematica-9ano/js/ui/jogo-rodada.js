// Moldura comum dos jogos rápidos (Etapa 8, F8.0): placar no alto, palco do jogo, correção com ícone,
// "Próximo" e a tela de fim (pontos, recorde e moedas). Cada jogo só desenha o item e diz se acertou.
//
// Uso: jogarRodada(container, { jogo, titulo, sortear, desenharItem })
//   sortear()                          -> lista de itens da partida (chamada de novo em "Jogar de novo")
//   desenharItem(palco, item, responder) desenha o item; o jogo chama responder(correta, explicacao)
// Sair pelo X não termina a partida (não conta recorde nem moedas).

import { novaRodada, itemAtual, responder, avancar, pontosDaRodada } from '../motor/jogo-rodada.js';
import { gravarPartida } from '../db/jogos-repo.js';
import { avisarConquistas } from './conquista-aviso.js';
import { ICONES } from './icones.js';
import { tocarSe } from './som.js';
import { confete } from './festa.js';
import { esc } from './comum.js';

const SESSAO_JOGO = { tipo: 'jogo' }; // som e vibração seguem as Configurações (jogo não é prova)

// Volta à lista; se o endereço já é #/jogos, redesenha assim mesmo.
function irParaJogos() {
  if (location.hash === '#/jogos') window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#/jogos';
}

const ligarSaida = (container) => container.querySelectorAll('[data-ir-jogos]').forEach((b) => b.addEventListener('click', irParaJogos));

function placar(r, titulo) {
  return `<div class="jogo-topo">
    <button type="button" class="botao botao--fantasma botao--compacto jogo-sair" data-ir-jogos aria-label="Sair do jogo">${ICONES.errado}</button>
    <div class="jogo-topo__meio"><strong>${esc(titulo)}</strong>
      <span class="pequeno suave" data-jogo-posicao>${r.indice + 1} de ${r.itens.length}</span></div>
    <span class="jogo-placar" data-jogo-acertos aria-label="Acertos">${ICONES.certo} ${r.acertos}</span>
  </div>`;
}

function correcao(correta, explicacao, ultimo) {
  return `<div class="feedback ${correta ? 'feedback--acerto' : 'feedback--erro'}" role="status">
    <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${correta ? ICONES.certo : ICONES.errado}</span>
      <span class="feedback__texto">${correta ? 'Acertou!' : 'Não foi dessa vez'}</span></p>
    ${explicacao ? `<p>${explicacao}</p>` : ''}
  </div>
  <button type="button" class="botao" id="jogo-proximo">${ultimo ? 'Ver resultado' : 'Próximo'}</button>`;
}

export function telaFim(r, titulo, fim) {
  const pts = pontosDaRodada(r);
  const recorde = fim.recorde
    ? `<h2>Novo recorde!</h2><p class="pequeno suave">${fim.recordeAnterior ? `O anterior era ${fim.recordeAnterior}.` : 'Primeiro recorde neste jogo.'}</p>`
    : `<p class="pequeno suave">Seu recorde: ${Math.max(fim.recordeAnterior, pts)}.</p>`;
  const moedas = fim.moedas
    ? `<p class="jogo-moedas" data-jogo-moedas>${ICONES.moeda} +${fim.moedas} moedas</p>`
    : '<p class="pequeno suave" data-jogo-moedas>Você já ganhou moedas em 3 partidas hoje. Amanhã tem mais.</p>';
  return `<div class="pilha jogo-fim">
    <section class="card card--destaque centro pilha-sm recompensa" data-som="${fim.recorde ? 'nivel' : 'moedas'}">
      <span class="rotulo">${esc(titulo)}</span>
      <p class="jogo-fim__pontos"><strong>${pts}</strong> de ${r.itens.length}</p>
      ${recorde}${moedas}
    </section>
    <button type="button" class="botao" id="jogo-de-novo">Jogar de novo</button>
    <button type="button" class="botao botao--secundario botao--voltar" data-ir-jogos>Voltar aos jogos</button>
  </div>`;
}

export function jogarRodada(container, { jogo, titulo, sortear, desenharItem }) {
  let r = novaRodada(sortear());

  const mostrarItem = () => {
    container.innerHTML = `<div class="pilha jogo">${placar(r, titulo)}
      <div class="card jogo-palco" id="jogo-palco"></div><div class="pilha-sm" id="jogo-correcao"></div></div>`;
    ligarSaida(container);
    const palco = container.querySelector('#jogo-palco');
    desenharItem(palco, itemAtual(r), (correta, explicacao = '') => {
      if (r.respondido) return;
      r = responder(r, Boolean(correta));
      palco.classList.add('jogo-palco--respondido');
      palco.querySelectorAll('button, input, select').forEach((el) => { el.disabled = true; });
      container.querySelector('[data-jogo-acertos]').innerHTML = `${ICONES.certo} ${r.acertos}`;
      tocarSe(SESSAO_JOGO, correta ? 'acerto' : 'erro', r.seguidos);
      const caixa = container.querySelector('#jogo-correcao');
      caixa.innerHTML = correcao(correta, explicacao, r.indice === r.itens.length - 1);
      const prox = caixa.querySelector('#jogo-proximo');
      prox.addEventListener('click', seguir);
      prox.focus({ preventScroll: true });
    });
  };

  const seguir = async () => {
    r = avancar(r);
    if (!r.fim) { mostrarItem(); return; }
    const fim = await gravarPartida({ jogo, pontos: pontosDaRodada(r), total: r.itens.length });
    container.innerHTML = telaFim(r, titulo, fim);
    tocarSe(SESSAO_JOGO, fim.recorde ? 'nivel' : 'moedas');
    if (fim.recorde) confete();
    ligarSaida(container);
    avisarConquistas('usados', jogo);
    container.querySelector('#jogo-de-novo').addEventListener('click', () => jogarRodada(container, { jogo, titulo, sortear, desenharItem }));
  };

  mostrarItem();
}
