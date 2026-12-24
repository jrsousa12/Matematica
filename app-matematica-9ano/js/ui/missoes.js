// Missões de hoje na Início (P5d, prévia aprovada em materiais/pranchas-p5/): cartão fino logo abaixo da faixa do
// bimestre e folha com as 3 missões e suas barrinhas. Regras em motor/missoes-dia.js; estado em db/missoes-repo.js.

import { esc } from './comum.js';
import { ICONES } from './icones.js';
import { svgBau } from './bau.js';
import { htmlFalaMissoes } from './mascote-fala.js';

const ICONE = { trilha: 'estrela', seguidas: 'raio', erros: 'refazer', estudo: 'livro', relampago: 'raio' };

function textoCartao(p) {
  if (p.todas) return 'Todas feitas!';
  return `${p.cumpridas} de ${p.lista.length} feitas`;
}

// p = progresso() das missões de hoje. Sem missões possíveis (nada liberado), não há cartão.
export function htmlCartaoMissoes(p) {
  if (!p?.lista.length) return '';
  const pontos = p.lista.map((m) => `<i${m.cumprida ? ' class="ok"' : ''}></i>`).join('');
  return `<button type="button" class="missoes-cartao${p.todas ? ' missoes-cartao--todas' : ''}" data-missoes
    aria-label="Missões de hoje: ${esc(textoCartao(p))}. Abrir.">
    <span class="missoes-pontos" aria-hidden="true">${pontos}</span>
    <span class="missoes-cartao__txt">Missões de hoje<small>${esc(textoCartao(p))}</small></span>
    ${svgBau('bau-mini')}</button>`;
}

function htmlLinha(m) {
  const n = m.cumprida ? 'Feita' : `${m.feito} de ${m.meta}`;
  return `<li class="missao-linha missao-linha--${m.id}${m.cumprida ? ' missao-linha--ok' : ''}" data-missao="${m.id}">
    <span class="missao-linha__ico" aria-hidden="true">${m.cumprida ? ICONES.certo : ICONES[ICONE[m.id]] || ICONES.alvo}</span>
    <span class="missao-linha__c"><b>${esc(m.titulo)}</b>
      <span class="missao-barra" role="progressbar" aria-label="${esc(m.titulo)}" aria-valuemin="0" aria-valuemax="${m.meta}"
        aria-valuenow="${m.feito}"><span style="width:${m.pct}%"></span></span></span>
    <span class="missao-linha__n">${n}</span></li>`;
}

// Folha das missões: mesma folha das bolinhas da trilha (embaixo no celular, ao lado no computador).
// fala: promessa do html do astronauta com o balão ('' = sem ele); entra assim que chegar.
export function abrirFolhaMissoes(raiz, p, origem, fala = Promise.resolve('')) {
  raiz.querySelector('.folha-no')?.fechar();
  const folha = document.createElement('div');
  folha.className = 'folha-no';
  const grande = p.todas ? 'Você ganhou o baú grande de hoje.' : 'Feche as 3 missões para abrir: moedas e sempre um prêmio.';
  folha.innerHTML = `<div class="folha-no__fundo" data-fechar></div>
    <section class="folha-no__janela pilha-sm folha-missoes" role="dialog" aria-modal="true" aria-label="Missões de hoje" tabindex="-1">
      <div class="linha linha--entre"><h2>Missões de hoje</h2>
        <button type="button" class="folha-no__fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="pequeno suave">Novas missões amanhã. Não cumpriu? Elas só somem, sem perder nada.</p>
      <ul class="missoes-lista">${p.lista.map(htmlLinha).join('')}</ul>
      <div class="missoes-grande${p.todas ? ' missoes-grande--ok' : ''}">${svgBau('bau-folha')}
        <p><b>Baú grande</b>${grande}</p></div>
      <p class="pequeno suave">Cada missão da trilha feita também dá um baú pequeno (até 3 por dia).</p>
    </section>`;
  raiz.appendChild(folha);
  fala.then((html) => folha.querySelector('.linha').insertAdjacentHTML('afterend', html));
  const fechar = () => { folha.remove(); origem?.focus(); };
  folha.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  folha.addEventListener('click', (e) => { if (e.target.closest('[data-fechar]')) fechar(); });
  folha.fechar = fechar;
  folha.querySelector('[role="dialog"]').focus();
}

// Põe o cartão logo abaixo da faixa do bimestre em foco (o primeiro que não está recolhido) e liga o toque.
export function montarMissoes(raiz, p) {
  const html = htmlCartaoMissoes(p);
  if (!html) return;
  const faixa = raiz.querySelector('.trilha-bim:not(.trilha-bim--recolhida) > .trilha-faixa');
  (faixa || raiz.querySelector('.trilha-s'))?.insertAdjacentHTML(faixa ? 'afterend' : 'beforebegin', html);
  const botao = raiz.querySelector('[data-missoes]');
  const fala = htmlFalaMissoes(p); // lida já ao abrir a Início, para a folha não esperar
  botao?.addEventListener('click', () => abrirFolhaMissoes(raiz, p, botao, fala));
}
