// Utilitarios de apresentacao compartilhados pelas telas (sem regras de negocio).
import { ICONES } from './icones.js';

export function esc(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toast(mensagem, ms = 2600) {
  const el = document.createElement('div');
  el.className = 'aviso-toast';
  el.setAttribute('role', 'status');
  el.textContent = mensagem;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

// Abre um modal simples. Retorna { el, fechar }.
export function abrirModal(html, { aoFechar } = {}) {
  const fundo = document.createElement('div');
  fundo.className = 'modal-fundo';
  fundo.innerHTML = `<div class="modal pilha" role="dialog" aria-modal="true">${html}</div>`;
  const fechar = () => {
    fundo.remove();
    document.removeEventListener('keydown', tecla);
    if (aoFechar) aoFechar();
  };
  const tecla = (e) => { if (e.key === 'Escape') fechar(); };
  fundo.addEventListener('click', (e) => { if (e.target === fundo) fechar(); });
  document.addEventListener('keydown', tecla);
  document.body.appendChild(fundo);
  const foco = fundo.querySelector('button, textarea, input');
  if (foco) foco.focus();
  return { el: fundo.querySelector('.modal'), fechar };
}

export function plural(n, singular, pluralForma) {
  return `${n} ${n === 1 ? singular : pluralForma}`;
}

export function formatarNumero(n) {
  return Number(n || 0).toLocaleString('pt-BR');
}

export const NOME_DIFICULDADE = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' };

export const NOME_SITUACAO = {
  nova: 'Ainda não começou', reforco: 'Em reforço', pratica: 'Em prática', dominada: 'Dominada',
  fechada: 'Ainda fechada', em_breve: 'Questões em breve'
};

// Medalha desenhada (bronze, prata ou ouro); vazio quando ainda não há.
export function htmlMedalha(medalha) {
  if (!medalha) return '';
  return `<span class="medalha medalha--${medalha}" title="Medalha de ${medalha}">${ICONES.medalha}<span class="sr">Medalha de ${medalha}</span></span>`;
}

export const NOME_BIMESTRE = ['', '1º bimestre', '2º bimestre', '3º bimestre', '4º bimestre'];
