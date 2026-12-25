// Blocos grandes das abas Praticar e Estudar (repaginação P2): cada um é um link para uma tela que já existe.
// Ícone de linha num quadrado colorido (cores --ic-* de cada visual); o texto fica na folha do cartão.
import { esc } from './comum.js';

const svg = (corpo) => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;

export const ICONES_BLOCO = {
  erros: svg('<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h4"/>'),
  raio: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  jogo: svg('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01"/>'),
  cartoes: svg('<rect x="3" y="5" width="13" height="16" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>'),
  alvo: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  lab: svg('<path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>'),
  livro: svg('<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>'),
  nota: svg('<path d="M5 3h10l4 4v14H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>'),
  letras: svg('<path d="M4 19 9 5l5 14M6 14h6M15 19l3-8 3 8M16 16.5h4"/>'),
  tabela: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>'),
  mais: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  loja: svg('<path d="M4 9h16l-1.5 11h-13z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>')
};

// { href, icone, cor ('amarelo'|'roxo'|'ciano'|'verde'|'laranja'|'coral'), titulo, texto, classe, id }
export function bloco({ href, icone, cor = 'ciano', titulo, texto = '', classe = '', id = '', extra = '' }) {
  return `<a class="card bloco-aba ${classe}" href="${href}"${id ? ` id="${id}"` : ''}>
    <span class="bloco-aba__icone" style="--bloco-cor: var(--ic-${cor})">${ICONES_BLOCO[icone]}</span>
    <span class="bloco-aba__texto"><span class="bloco-aba__titulo">${esc(titulo)}</span>${texto ? `<span class="pequeno suave">${esc(texto)}</span>` : ''}</span>${extra}
  </a>`;
}

export const dupla = (a, b) => `<div class="blocos-dupla">${a}${b}</div>`;
