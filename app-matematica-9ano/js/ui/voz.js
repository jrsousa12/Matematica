// Ouvir o texto (F2.1): botão de alto-falante que lê o texto da tela com a voz do próprio aparelho (speechSynthesis),
// frase por frase. Na questão lê só o enunciado (ler as alternativas em ordem daria pista, decisão de 12/12/2026);
// na lição lê os textos da tela. Os trechos lidos são os elementos com [data-falar] do mesmo cartão do botão.
// "Ler as perguntas sozinho" (Configurações) lê o enunciado ao abrir a questão, nunca no simulado nem na diagnóstica.
// Tocar de novo no botão para a leitura; trocar de tela também. Sem voz no aparelho, o botão não aparece.

import { ICONES } from './icones.js';
import { textoParaFala, dividirFrases, escolherVoz } from '../motor/fala.js';
import { lerPreferencia, lerNomeVoz } from '../db/preferencias.js';

export const vozDisponivel = () => typeof window !== 'undefined' && 'speechSynthesis' in window
  && typeof window.SpeechSynthesisUtterance === 'function';

let falando = null; // botão da leitura atual
let leitura = 0; // conta as leituras: uma nova cancela o fim da anterior

export function botaoOuvir(rotulo = 'Ouvir o texto') {
  if (!vozDisponivel()) return '';
  return `<button type="button" class="botao botao--fantasma botao--compacto botao--icone botao-ouvir" data-ouvir
    aria-pressed="false" aria-label="${rotulo}" title="${rotulo}">${ICONES.som}</button>`;
}

const vozes = () => (vozDisponivel() ? window.speechSynthesis.getVoices() : []);

function marcar(botao, ligado) {
  botao?.setAttribute('aria-pressed', String(ligado));
  botao?.classList.toggle('botao-ouvir--falando', ligado);
}

export function pararVoz() {
  if (!vozDisponivel()) return;
  leitura += 1;
  window.speechSynthesis.cancel();
  marcar(falando, false);
  falando = null;
}

// Lê um texto já em palavras. nomeVoz: para o exemplo das Configurações (senão, a voz guardada).
export function falar(texto, botao = null, nomeVoz = lerNomeVoz()) {
  if (!vozDisponivel()) return false;
  pararVoz();
  const frases = dividirFrases(texto);
  if (!frases.length) return false;
  const voz = escolherVoz(vozes(), nomeVoz);
  const minha = leitura;
  falando = botao;
  marcar(botao, true);
  frases.forEach((frase, i) => {
    const u = new window.SpeechSynthesisUtterance(frase);
    u.lang = voz?.lang || 'pt-BR';
    if (voz) u.voice = voz;
    u.rate = 0.95;
    if (i === frases.length - 1) {
      const fim = () => { if (minha === leitura) { marcar(botao, false); falando = null; } };
      u.onend = fim;
      u.onerror = fim;
    }
    window.speechSynthesis.speak(u);
  });
  return true;
}

const escondido = (el) => Boolean(el.closest('[hidden], .oculto'));

// Texto falado dos trechos [data-falar] de uma área (cartão da questão ou tela da lição).
export function textoDaArea(area) {
  if (!area) return '';
  return [...area.querySelectorAll('[data-falar]')].filter((el) => !escondido(el))
    .map((el) => {
      const t = textoParaFala(el.innerHTML);
      return /[.!?:;]$/.test(t) ? t : `${t}.`;
    }).join(' ');
}

const areaDo = (el) => el.closest('[data-falar-area], .card, .tela-licao') || document;

// Lê sozinho ao abrir a questão, se o aluno ligou (quem chama não chama no simulado).
export function lerSozinhoSeLigado(container) {
  if (!vozDisponivel() || !lerPreferencia('lerSozinho')) return;
  const botao = container.querySelector('[data-ouvir]');
  const texto = textoDaArea(botao ? areaDo(botao) : container);
  if (texto) setTimeout(() => falar(texto, botao), 300);
}

if (vozDisponivel()) {
  document.addEventListener('click', (e) => {
    const botao = e.target.closest?.('[data-ouvir]');
    if (!botao) return;
    if (falando === botao) { pararVoz(); return; }
    falar(textoDaArea(areaDo(botao)), botao);
  });
  window.addEventListener('hashchange', pararVoz);
  window.addEventListener('pagehide', pararVoz);
  window.speechSynthesis.getVoices(); // no Chrome, a lista de vozes só chega depois do primeiro pedido
}
