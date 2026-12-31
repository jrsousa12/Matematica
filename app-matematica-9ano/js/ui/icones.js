// Ícones desenhados em SVG (o app não usa emojis). Os de linha herdam a cor do texto (currentColor);
// no visual Constelação, os mesmos nomes vêm coloridos de icones-ceu.js (trocar de visual recarrega a página).
import { ICONES_CEU } from './icones-ceu.js';
import { lerVisual } from '../db/preferencias.js';

const svg = (corpo) => `<svg class="icone" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"
  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;

const LINHA = {
  chama: svg('<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.5-4.8.3 1.6 1.1 2.6 2 3 0-3 .2-5.6.5-8.2z" fill="currentColor" fill-opacity=".25"/>'),
  estrela: svg('<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z" fill="currentColor" fill-opacity=".25"/>'),
  moeda: svg('<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".25"/><path d="M12 7.5v9M9.5 10a2.5 2 0 0 1 5 0M14.5 14a2.5 2 0 0 1-5 0"/>'),
  alvo: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  contas: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 3v18M3 12h18M7.5 5.5v4M5.5 7.5h4M14.5 7.5h4M6 15l3 3M9 15l-3 3M14.5 16.5h4M16.5 14.5v.01M16.5 18.5v.01"/>'),
  raio: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" fill-opacity=".25"/>'),
  livro: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
  certo: svg('<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="3"/>'),
  errado: svg('<path d="M7 7l10 10M17 7 7 17" stroke-width="3"/>'),
  medalha: svg('<circle cx="12" cy="9" r="5.5" fill="currentColor" fill-opacity=".25"/><path d="m8.5 13.5-2 7.5 5.5-3 5.5 3-2-7.5"/>'),
  cadeado: svg('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  refazer: svg('<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18.5 3v4h-4M5.5 21v-4h4"/>'),
  lapis: svg('<path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/>'),
  engrenagem: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
  escudo: svg('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>'),
  cuidado: svg('<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>'),
  jogo: svg('<rect x="2.5" y="7" width="19" height="11" rx="5" fill="currentColor" fill-opacity=".25"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".6" fill="currentColor"/>'),
  som: svg('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'),
  voltar: svg('<path d="M15 5l-7 7 7 7"/>')
};

export const ICONES = lerVisual() === 'ceu' ? { ...LINHA, ...ICONES_CEU } : LINHA;
