// Blocos grandes das abas Praticar e Estudar (repaginação P2): cada um é um link para uma tela que já existe.
// Ícone ilustrado num azulejo de céu estrelado (escolha do professor, 27/12/2026); o texto fica na folha do cartão.
import { esc } from './comum.js';
import { iconeIlustrado } from './icones-ilustrados.js';

// { href, icone (nome em icones-ilustrados.js), titulo, texto, classe, id }
export function bloco({ href, icone, titulo, texto = '', classe = '', id = '', extra = '' }) {
  return `<a class="card bloco-aba ${classe}" href="${href}"${id ? ` id="${id}"` : ''}>
    <span class="bloco-aba__icone">${iconeIlustrado(icone)}</span>
    <span class="bloco-aba__texto"><span class="bloco-aba__titulo">${esc(titulo)}</span>${texto ? `<span class="pequeno suave">${esc(texto)}</span>` : ''}</span>${extra}
  </a>`;
}

export const dupla = (a, b) => `<div class="blocos-dupla">${a}${b}</div>`;
