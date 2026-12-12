// Relógio do treino relâmpago (F5.4 e F5.5): tela "Pronto?", contagem de 60 s, botão Pausar e fim por tempo.
// O tempo que falta fica na sessão (relampago.restante_ms), então fechar o app não zera a rodada.
// Pausar esconde a questão (não vale pensar de graça); sair do app também pausa.

import { guardarRestante, restanteDaSessao } from '../motor/sessao-relampago.js';
import { descontar, segundosRestantes } from '../motor/relampago.js';
import { ICONES } from './icones.js';

const prontas = new Set();
let ativo = null; // { parar }

export const ehRelampago = (sessao) => Boolean(sessao?.relampago);
export const precisaPronto = (sessao) => ehRelampago(sessao) && sessao.itens.length === 0 && !prontas.has(sessao.id);

export function telaPronto() {
  return `<div class="pilha"><section class="card pilha-sm centro">
    <span class="rotulo">${ICONES.raio} Treino relâmpago</span>
    <h1>60 segundos</h1>
    <p>Acerte o máximo de questões. Não aparece a correção na hora: o resultado e os erros ficam no fim.</p>
    <p class="pequeno suave">Não dá XP nem moedas. O seu recorde fica guardado.</p>
    <button class="botao" id="comecar-relampago">Começar</button>
    <a class="botao botao--fantasma" href="#/home">Agora não</a></section></div>`;
}

export function ligarPronto(container, sessao, aoComecar) {
  container.querySelector('#comecar-relampago').addEventListener('click', () => { prontas.add(sessao.id); aoComecar(); });
}

export const htmlRelogio = (sessao) => `<div class="relogio" role="timer" aria-label="Tempo que falta">
  <span class="relogio__tempo"><span id="relogio-seg">${segundosRestantes(restanteDaSessao(sessao))}</span> s</span>
  <div class="barra-progresso" aria-hidden="true"><span id="relogio-barra" style="width:${Math.round(restanteDaSessao(sessao) / sessao.relampago.total_ms * 100)}%"></span></div>
  <button class="botao botao--fantasma botao--compacto" id="pausar" type="button">Pausar</button></div>`;

// Para o relógio e guarda o tempo que falta. Chamar antes de mudar de questão.
export async function pararRelogio() {
  if (!ativo) return;
  const { parar } = ativo;
  ativo = null;
  await parar();
}

// Liga o relógio desta tela. aoAcabar() é chamado uma vez, quando o tempo chega a zero.
export function ligarRelogio(container, sessao, aoAcabar) {
  if (ativo) ativo.parar();
  let restante = restanteDaSessao(sessao);
  let ultimo = Date.now();
  let timer = null;
  const seg = container.querySelector('#relogio-seg');
  const barra = container.querySelector('#relogio-barra');
  const botao = container.querySelector('#pausar');
  const cartao = container.querySelector('.card--questao');
  const desenhar = () => {
    seg.textContent = segundosRestantes(restante);
    barra.style.width = `${Math.round((restante / sessao.relampago.total_ms) * 100)}%`;
  };
  const tique = () => {
    const agora = Date.now();
    restante = descontar(restante, agora - ultimo);
    ultimo = agora;
    desenhar();
    if (restante <= 0) { parar(); aoAcabar(); }
  };
  const parar = async () => {
    clearInterval(timer);
    timer = null;
    document.removeEventListener('visibilitychange', aoEsconder);
    window.removeEventListener('hashchange', aoSair);
    if (restante > 0) await guardarRestante(restante);
  };
  const andar = () => { ultimo = Date.now(); timer = setInterval(tique, 250); };
  const pausar = async () => {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    await guardarRestante(restante);
    cartao.classList.add('oculto');
    botao.textContent = 'Continuar';
  };
  const continuar = () => { cartao.classList.remove('oculto'); botao.textContent = 'Pausar'; andar(); };
  function aoEsconder() { if (document.hidden) pausar(); }
  function aoSair() { if (!location.hash.startsWith('#/pratica')) parar(); } // saiu da tela: guarda o tempo e para
  botao.addEventListener('click', () => (timer ? pausar() : continuar()));
  document.addEventListener('visibilitychange', aoEsconder);
  window.addEventListener('hashchange', aoSair);
  ativo = { parar };
  andar();
}
