// Moldura comum dos jogos rápidos (Etapa 8, F8.0; J3): placar no alto, palco do jogo, correção com ícone, "Próximo",
// a tela de fim (jogo-fim.js) e o treino dos erros. Cada jogo só desenha o item e diz se acertou e o que errou.
//
// Uso: jogarRodada(container, { jogo, titulo, sortear, desenharItem, sair, trocar, deNovo, semErro })
//   sortear()                          -> lista de itens da partida
//   desenharItem(palco, item, responder) desenha o item; o jogo chama responder(correta, explicacao, erro)
//   erro (opcional)                    -> { cartoes: [html], treino: item } para a lista do fim e o treino
//   sair / trocar / deNovo (opcionais) -> voltar à abertura; "Trocar a habilidade"; "Jogar de novo" com contagem
// Sair pelo X não termina a partida (não conta recorde nem moedas).

import { novaRodada, itemAtual, responder, avancar, pontosDaRodada } from '../motor/jogo-rodada.js';
import { gravarPartida } from '../db/jogos-repo.js';
import { avisarConquistas } from './conquista-aviso.js';
import { htmlFim } from './jogo-fim.js';
import { carregarPose } from './mascote.js';
import { embaralhar } from '../motor/missao.js';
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

export const ligarSaida = (container) => container.querySelectorAll('[data-ir-jogos]').forEach((b) => b.addEventListener('click', irParaJogos));

function placar(r, titulo) {
  return `<div class="jogo-topo">
    <button type="button" class="botao botao--fantasma botao--compacto jogo-sair" data-sair aria-label="Sair do jogo">${ICONES.errado}</button>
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

export function jogarRodada(container, config, treinar = null) {
  const { jogo, sortear, desenharItem, sair, trocar, deNovo, semErro } = config;
  const titulo = treinar ? 'Treino dos erros' : config.titulo;
  let r = novaRodada(treinar || sortear());
  const erros = [];

  const mostrarItem = () => {
    container.innerHTML = `<div class="pilha jogo">${placar(r, titulo)}
      <div class="card jogo-palco" id="jogo-palco"></div><div class="pilha-sm" id="jogo-correcao"></div></div>`;
    ligarSaida(container);
    container.querySelector('[data-sair]').addEventListener('click', sair || irParaJogos);
    const palco = container.querySelector('#jogo-palco');
    desenharItem(palco, itemAtual(r), (correta, explicacao = '', erro = null) => {
      if (r.respondido) return;
      r = responder(r, Boolean(correta));
      if (erro) erros.push(erro);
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

  // O treino não grava nada: não dá moedas, não muda o recorde e não conta para as conquistas.
  const terminar = async () => {
    const pontos = pontosDaRodada(r);
    const total = r.itens.length;
    const fim = treinar ? { recorde: false, recordeAnterior: 0, moedas: 0 } : await gravarPartida({ jogo, pontos, total });
    const pose = await carregarPose(!erros.length || fim.recorde ? 'comemorando' : 'feliz');
    container.innerHTML = htmlFim({ titulo, pontos, total, fim, erros, treino: Boolean(treinar), pose, trocar: Boolean(trocar), semErro });
    window.scrollTo(0, 0);
    if (!treinar) {
      tocarSe(SESSAO_JOGO, fim.recorde ? 'nivel' : 'moedas');
      if (fim.recorde) confete();
      avisarConquistas('usados', jogo);
    }
    ligarSaida(container);
    container.querySelector('#jogo-de-novo').addEventListener('click', deNovo || (() => jogarRodada(container, config)));
    container.querySelector('#jogo-trocar')?.addEventListener('click', trocar);
    container.querySelector('#jogo-treinar')?.addEventListener('click', () => jogarRodada(container, config, embaralhar(erros.map((e) => e.treino), Math.random)));
  };

  const seguir = () => {
    r = avancar(r);
    if (r.fim) terminar();
    else mostrarItem();
  };

  mostrarItem();
}
