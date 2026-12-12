// "Reveja" (F4.1): ao errar uma questão, o botão abre por cima da correção a ficha da lição da mesma habilidade
// (tópicos, exemplo e "cuidado com"), com o atalho para a lição completa. Nunca aparece nas provas (a correção não existe nelas).

import { listarLicoesHab } from '../db/hab-repo.js';
import { licoesParaRever } from '../motor/reveja.js';
import { dadosFicha } from '../motor/ficha.js';
import { corpoFicha } from './ficha-corpo.js';
import { abrirModal, esc } from './comum.js';

const LIVRO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';

function janela(licoes) {
  const blocos = licoes.map((l) => `<section class="pilha-sm"><h3>${esc(l.titulo)}</h3>${corpoFicha(dadosFicha(l))}
    <a class="botao botao--fantasma botao--compacto" href="#/licao/${esc(l.id)}" data-fechar>Abrir a lição completa</a></section>`).join('');
  const m = abrirModal(`<h2>Reveja a lição</h2>${blocos}<button class="botao" type="button" data-fechar>Fechar</button>`);
  m.el.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', m.fechar));
}

// Põe o botão "Rever a lição" antes do "Próxima" da gaveta de correção, se a habilidade tiver lição.
export async function ligarReveja(area, questao) {
  const licoes = licoesParaRever(await listarLicoesHab(), questao);
  const proxima = area.querySelector('#proxima');
  if (!licoes.length || !proxima) return;
  proxima.insertAdjacentHTML('beforebegin', `<button class="botao botao--fantasma" id="reveja" type="button">${LIVRO} Rever a lição</button>`);
  area.querySelector('#reveja').addEventListener('click', () => janela(licoes));
}
