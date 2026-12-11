// Estados especiais (V6.9): carregando, erro, sem internet, conteúdo novo e "nada por aqui", cada um com um
// desenho pequeno em SVG e uma frase que orienta o que fazer. Nada de tela vazia.

import { ponta } from './ceu-mapa.js';
import { toast } from './comum.js';

const traco = 'stroke="var(--ic-contorno, currentColor)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const amarelo = 'var(--ic-amarelo, currentColor)';

const DESENHOS = {
  carregando: () => `<polygon class="estado__gira" points="${ponta(40, 40, 22)}" fill="${amarelo}" ${traco}/>`,
  erro: () => `<polygon points="${ponta(40, 44, 22)}" fill="var(--ic-cinza, currentColor)" ${traco}/>
    <path d="M30 62l-4 10M50 62l4 10" ${traco} fill="none"/><path d="M34 46q6-6 12 0" fill="none" ${traco}/>`,
  vazio: () => `<circle cx="40" cy="40" r="26" fill="none" stroke="var(--ic-cinza, currentColor)" stroke-width="3" stroke-dasharray="4 6"/>
    <polygon points="${ponta(40, 40, 9)}" fill="${amarelo}" ${traco}/>`,
  offline: () => `<path d="M20 52a12 12 0 0 1 4-23 16 16 0 0 1 30-2 12 12 0 0 1 6 25z" fill="var(--ic-cinza, currentColor)" ${traco}/>
    <path d="M18 18l44 44" ${traco}/>`,
  novo: () => `<path d="M10 66l30-24M8 54l24-18" stroke="var(--ic-ciano, currentColor)" stroke-width="5" stroke-linecap="round"/>
    <polygon points="${ponta(50, 32, 16)}" fill="${amarelo}" ${traco}/>`
};

export const desenhoEstado = (tipo) => `<svg class="estado__desenho" viewBox="0 0 80 80" aria-hidden="true">${(DESENHOS[tipo] || DESENHOS.vazio)()}</svg>`;

// { titulo, frase, acao: { texto, href } }
export function htmlEstado(tipo, { titulo = '', frase = '', acao = null } = {}) {
  return `<div class="estado estado--${tipo}" role="${tipo === 'erro' ? 'alert' : 'status'}">
    ${desenhoEstado(tipo)}
    ${titulo ? `<h2>${titulo}</h2>` : ''}${frase ? `<p class="suave">${frase}</p>` : ''}
    ${acao ? `<a class="botao" href="${acao.href}">${acao.texto}</a>` : ''}</div>`;
}

export const htmlCarregando = () => htmlEstado('carregando', { frase: 'Carregando...' });

export const htmlErro = () => htmlEstado('erro', { titulo: 'Algo deu errado',
  frase: 'Seu progresso está salvo. Tente voltar ao início.', acao: { texto: 'Voltar ao início', href: '#/home' } });

// Avisos de internet e de atualização (o app funciona sem internet; a atualização chega sozinha).
export function observarRedeEAtualizacao() {
  window.addEventListener('offline', () => toast('Sem internet. Tudo continua funcionando; seu progresso fica salvo.', 4000));
  window.addEventListener('online', () => toast('Internet de volta.'));
  if (!('serviceWorker' in navigator)) return;
  const tinhaControle = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (tinhaControle) toast('Conteúdo novo chegou: o app foi atualizado.', 4000);
  });
}
