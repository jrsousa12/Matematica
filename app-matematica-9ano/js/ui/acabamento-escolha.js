// Os 3 acabamentos de uma figurinha ou carta: pontinhos do nível (na grade) e a escolha (no detalhe aberto).

import { ACABAMENTOS } from '../motor/acabamentos.js';
import { escolherAcabamento } from '../db/acabamentos-repo.js';

export const htmlNiveis = (nivel) => (nivel
  ? `<span class="niveis" aria-hidden="true">${ACABAMENTOS.map((a) => `<i${a.nivel <= nivel ? ' class="niveis--sim"' : ''}></i>`).join('')}</span>` : '');

// endereco(id) = imagem no acabamento; condicao(a) = o que libera ("prata", "38 acertos").
export const htmlEscolha = ({ nivel, atual, endereco, condicao }) => (nivel
  ? `<div class="acabamentos" role="group" aria-label="Escolha o acabamento">${ACABAMENTOS.map((a) => `
    <button type="button" class="acabamento" data-acabamento="${a.id}" aria-pressed="${a.id === atual}"${a.nivel > nivel ? ' disabled' : ''}>
      <img src="${endereco(a.id)}" alt="" width="52" height="52">${a.nome}<small>${condicao(a)}</small></button>`).join('')}</div>` : '');

// Tocar troca na hora (a figura grande do detalhe e a da grade) e guarda a escolha.
export function ligarEscolha(el, { chave, endereco, imagens, aoTrocar }) {
  const botoes = [...el.querySelectorAll('[data-acabamento]')];
  botoes.forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.acabamento;
    botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    imagens.forEach((img) => { if (img) img.src = endereco(id); });
    aoTrocar(id);
    await escolherAcabamento(chave, id);
  }));
}
