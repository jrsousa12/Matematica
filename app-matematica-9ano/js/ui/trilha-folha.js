// Folha que abre ao tocar numa bolinha da trilha (P3e): resumo da habilidade e o botão certo. Fecha com X, fora, Esc ou ao navegar.

import { esc } from './comum.js';
import { TUDO_LIBERADO } from '../util/ambiente.js';
import { idDoNo, rotuloDoNo, TEXTO_ESTADO } from './trilha.js';

const botaoChefao = (n) => `<button type="button" class="botao" data-acao="chefao" data-bimestre="${n.bimestre}">Enfrentar chefão</button>`;

function corpo(n, balao) {
  // App de teste: os troféus já vêm ganhos, mas o chefão continua podendo ser enfrentado.
  if (n.estado === 'chefao_feito') return `<p>Você conquistou o troféu deste bimestre. Ele aparece no seu Perfil.</p>${TUDO_LIBERADO ? botaoChefao(n) : ''}`;
  if (n.tipo === 'chefao') {
    return n.estado === 'chefao'
      ? `<p>15 questões do bimestre. Acerte 12 (80%) para conquistar o troféu!</p>
         ${botaoChefao(n)}`
      : '<p>O chefão ainda não está disponível. Ele aparece quando o bimestre chega ao fim.</p>';
  }
  if (n.estado === 'fechada') return '<p>Esta habilidade ainda está fechada. O professor abre quando chegar a hora.</p>';
  const medalha = n.medalha ? ` · medalha de ${n.medalha}` : '';
  const barra = n.percentual ? `<p class="pequeno">Domínio: ${n.percentual}%${medalha}</p>` : '';
  const acao = n.estado === 'agora' && balao ? (balao.href ? `<a class="botao" href="${balao.href}">${esc(balao.texto)}</a>`
    : `<button type="button" class="botao" data-acao="${balao.acao}">${esc(balao.texto)}</button>`) : '';
  return `<p>${esc(n.codigo)} · ${TEXTO_ESTADO[n.estado]}</p>${barra}${acao}
    <a class="botao botao--secundario" href="#/habilidade/${esc(n.codigo)}">Praticar esta habilidade</a>`;
}

export function abrirFolha(raiz, n, balao, origem) {
  fecharFolha(raiz);
  const folha = document.createElement('div');
  folha.className = 'folha-no';
  folha.innerHTML = `<div class="folha-no__fundo" data-fechar></div>
    <section class="folha-no__janela pilha-sm" role="dialog" aria-modal="true" aria-label="${esc(rotuloDoNo(n))}" tabindex="-1" data-no-aberto="${esc(idDoNo(n))}">
      <div class="linha linha--entre"><h2>${esc(rotuloDoNo(n))}</h2>
        <button type="button" class="folha-no__fechar" data-fechar aria-label="Fechar">×</button></div>
      ${corpo(n, balao)}</section>`;
  raiz.appendChild(folha);
  const fechar = () => { folha.remove(); origem?.focus(); };
  folha.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  folha.addEventListener('click', (e) => { if (e.target.closest('[data-fechar]')) fechar(); else if (e.target.closest('a')) folha.remove(); });
  folha.fechar = fechar;
  folha.querySelector('[role="dialog"]').focus();
}

export function fecharFolha(raiz) {
  raiz.querySelector('.folha-no')?.fechar();
}
