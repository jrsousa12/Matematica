// Acessórios do astronauta em Minha coleção (prévia aprovada em 24/12/2026): o astronauta vestido e os 8 em quadradinhos.
// Tocar num ganho veste; tocar de novo tira. Os que faltam ficam em silhueta, com "?".

import { ACESSORIOS, acessorio, arquivoAcessorio } from '../motor/acessorios.js';
import { gravarAparencia, lerAparencia } from '../db/aparencia.js';
import { carregarPose, htmlMascote, vestirDeNovo } from './mascote.js';

function recado(ganhos, uso) {
  if (!ganhos.length) return 'Você ainda não ganhou nenhum.';
  return uso ? `${acessorio(uso).nome} em uso. Toque de novo para tirar.` : 'Toque num acessório para usar.';
}

const quadradinho = (a, tem, uso) => (tem
  ? `<button type="button" class="acessorio" data-acessorio="${a.id}" aria-pressed="${a.id === uso}">
      <img src="${arquivoAcessorio(a.id)}" alt="" width="46" height="46">${a.nome}</button>`
  : `<div class="acessorio acessorio--falta" role="img" aria-label="Acessório que falta"><img src="${arquivoAcessorio(a.id)}" alt="" width="46" height="46">?</div>`);

export async function htmlAcessorios(ganhos) {
  const uso = lerAparencia().acessorio;
  return `<section class="card pilha-sm" id="cartao-acessorios" aria-labelledby="t-acessorios">
    <div class="linha linha--entre"><h2 id="t-acessorios">Acessórios</h2><span class="pequeno suave">${ganhos.length} de ${ACESSORIOS.length}</span></div>
    <div class="acessorios__astro">${htmlMascote(await carregarPose('feliz'), 'mascote--respira')}</div>
    <p class="pequeno suave centro" role="status" data-recado>${recado(ganhos, uso)}</p>
    <div class="acessorios__grade">${ACESSORIOS.map((a) => quadradinho(a, ganhos.includes(a.id), uso)).join('')}</div>
    <p class="pequeno suave">Cada acessório novo sai do baú grande, ao fechar as 3 missões do dia.</p>
  </section>`;
}

export function ligarAcessorios(container, ganhos) {
  const cartao = container.querySelector('#cartao-acessorios');
  cartao.addEventListener('click', (e) => {
    const id = e.target.closest('[data-acessorio]')?.dataset.acessorio;
    if (!id) return;
    const uso = lerAparencia().acessorio === id ? null : id;
    gravarAparencia({ ...lerAparencia(), acessorio: uso });
    cartao.querySelectorAll('[data-acessorio]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.acessorio === uso)));
    cartao.querySelector('[data-recado]').textContent = recado(ganhos, uso);
    vestirDeNovo();
  });
}
