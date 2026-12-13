// Renderização e interação dos novos tipos de questão (Etapa 6: F6.1 a F6.6).

import { esc } from './comum.js';

export const EH_NOVO_TIPO = (tipo) => ['ligar_pares', 'ordenar', 'lacuna', 'predicao', 'analise_erro', 'calculo_guiado'].includes(tipo);

export function corpoNovoTipo(q) {
  if (q.tipo === 'lacuna' || q.tipo === 'predicao') {
    const opcoes = q.opcoes || q.alternativas || [];
    return `<div class="alternativas">${opcoes.map((op, i) => `
      <button type="button" class="alternativa" data-valor="${esc(op)}">
        <span class="alternativa__letra" aria-hidden="true">${i + 1}</span><span>${op}</span>
      </button>`).join('')}</div>`;
  }
  if (q.tipo === 'analise_erro') {
    const linhas = q.linhas || q.alternativas || [];
    return `<p class="pequeno suave">Toque na linha em que está o erro:</p>
      <ol class="alternativas">${linhas.map((l, i) => `
        <li><button type="button" class="alternativa" data-valor="${i + 1}">
          <span class="alternativa__letra" aria-hidden="true">${i + 1}</span><span>${l}</span>
        </button></li>`).join('')}</ol>`;
  }
  if (q.tipo === 'ordenar') {
    return `<div class="pilha-sm" id="ord-box">
      <p class="pequeno suave">Use as setas para colocar na ordem certa:</p>
      <ul class="alternativas" id="ord-lista">${(q.itens || []).map((it, i) => `
        <li class="ord-item" data-val="${esc(it)}"><span>${esc(it)}</span>
          <span class="linha"><button type="button" class="botao botao--fantasma botao--compacto" data-dir="-1" data-i="${i}">Sobe</button>
          <button type="button" class="botao botao--fantasma botao--compacto" data-dir="1" data-i="${i}">Desce</button></span></li>`).join('')}</ul>
      <button type="button" class="botao" id="confirmar-tipo">Conferir ordem</button></div>`;
  }
  if (q.tipo === 'ligar_pares') {
    return `<div class="pilha-sm" id="pares-box">
      <p class="pequeno suave">Associe cada item da esquerda ao correspondente da direita:</p>
      ${(q.esquerda || []).map((esq, i) => `<div class="linha linha--entre"><strong>${esc(esq)}</strong>
        <select class="par-sel" data-esq="${esc(esq)}">${(q.direita || []).map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join('')}</select></div>`).join('')}
      <button type="button" class="botao" id="confirmar-tipo">Conferir pares</button></div>`;
  }
  // calculo_guiado
  return `<div class="pilha-sm" id="guiado-box">
    ${(q.passos || []).map((p, i) => `<label class="pequeno">${i + 1}. ${esc(p)}
      <input type="text" class="visor passo-inp" autocomplete="off" placeholder="Resposta do passo ${i + 1}"></label>`).join('')}
    <button type="button" class="botao" id="confirmar-tipo">Conferir passos</button></div>`;
}

export function ligarNovoTipo(container, q, enviar) {
  if (['lacuna', 'predicao', 'analise_erro'].includes(q.tipo)) {
    container.querySelectorAll('.alternativa').forEach((b) => { b.onclick = () => enviar(b.dataset.valor); });
    return;
  }
  if (q.tipo === 'ordenar') {
    const ul = container.querySelector('#ord-lista');
    ul.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dir]');
      if (!btn) return;
      const li = btn.closest('.ord-item');
      const dir = Number(btn.dataset.dir);
      if (dir === -1 && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling);
      if (dir === 1 && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li);
    });
    container.querySelector('#confirmar-tipo').onclick = () => {
      enviar([...ul.querySelectorAll('.ord-item')].map((li) => li.dataset.val));
    };
    return;
  }
  if (q.tipo === 'ligar_pares') {
    container.querySelector('#confirmar-tipo').onclick = () => {
      enviar([...container.querySelectorAll('.par-sel')].map((s) => [s.dataset.esq, s.value]));
    };
    return;
  }
  container.querySelector('#confirmar-tipo').onclick = () => {
    enviar([...container.querySelectorAll('.passo-inp')].map((i) => i.value.trim()));
  };
}
