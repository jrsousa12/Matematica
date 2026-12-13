// Telas dos tipos novos de questão (Etapa 6): ordenar, ligar pares, análise do erro e cálculo guiado.
// Lacuna e predição usam a tela da múltipla escolha (letras A a D). Só monta o HTML e liga os controles;
// quem corrige é motor/avaliar.js.

import { esc } from './comum.js';
import { ordemInicial, colunasPares } from '../motor/embaralhar.js';

export const EH_NOVO_TIPO = (tipo) => ['ordenar', 'ligar_pares', 'analise_erro', 'calculo_guiado'].includes(tipo);

const SETA = (dir) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${dir < 0 ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function analiseErro(q) {
  return `<p class="pequeno suave">Toque na linha em que está o erro:</p>
    <ol class="alternativas" role="list">${(q.linhas || []).map((l, i) => `
      <li><button type="button" class="alternativa" data-valor="${i + 1}">
        <span class="alternativa__letra" aria-hidden="true">${i + 1}</span><span><span class="sr">Linha ${i + 1}: </span>${l}</span>
      </button></li>`).join('')}</ol>`;
}

// O alto-falante lê só o que está marcado com data-falar. Nestes dois tipos os itens fazem parte da pergunta (e
// já vêm embaralhados), então uma frase escondida da vista, só para a voz, lê os itens; a lista na tela segue como está.
const paraVoz = (texto) => `<p class="sr" aria-hidden="true" data-falar>${esc(texto)}</p>`;

function ordenar(q) {
  const itens = ordemInicial(q);
  return `<div class="pilha-sm" data-novo="ordenar">
    ${paraVoz(`Itens para ordenar: ${itens.join('; ')}.`)}
    <p class="pequeno suave">Use as setas para colocar na ordem certa.</p>
    <ol class="alternativas ordenar" role="list">${itens.map((it) => `
      <li class="ordenar__item" data-val="${esc(it)}"><span class="ordenar__texto">${esc(it)}</span>
        <span class="ordenar__setas">
          <button type="button" class="botao botao--fantasma botao--compacto" data-dir="-1" aria-label="Subir: ${esc(it)}">${SETA(-1)}</button>
          <button type="button" class="botao botao--fantasma botao--compacto" data-dir="1" aria-label="Descer: ${esc(it)}">${SETA(1)}</button>
        </span></li>`).join('')}</ol>
    <button type="button" class="botao" id="confirmar-tipo">Conferir ordem</button></div>`;
}

function ligarPares(q) {
  const { esquerda, direita } = colunasPares(q);
  return `<div class="pilha-sm" data-novo="ligar_pares">
    ${paraVoz(`Itens: ${esquerda.join('; ')}. Opções para ligar: ${direita.join('; ')}.`)}
    <p class="pequeno suave">Escolha, para cada item, o que combina com ele.</p>
    ${esquerda.map((esq, i) => `<div class="par">
      <label class="par__rotulo" for="par-${i}">${esc(esq)}</label>
      <select id="par-${i}" class="par__escolha" data-esq="${esc(esq)}"><option value="">Escolha...</option>
        ${direita.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join('')}</select></div>`).join('')}
    <button type="button" class="botao" id="confirmar-tipo" disabled>Conferir pares</button></div>`;
}

function calculoGuiado(q) {
  return `<div class="pilha-sm" data-novo="calculo_guiado">
    ${(q.passos || []).map((p, i) => `<div class="passo-guiado"><label class="passo-guiado__rotulo" for="passo-${i}">${i + 1}. ${p}</label>
      <input id="passo-${i}" class="visor passo-inp" autocomplete="off" autocapitalize="off" spellcheck="false"
        placeholder="Resposta do passo ${i + 1}"></div>`).join('')}
    <p class="pequeno suave">Frações: 3/4. Decimais: com vírgula.</p>
    <button type="button" class="botao" id="confirmar-tipo" disabled>Conferir passos</button></div>`;
}

export function corpoNovoTipo(q) {
  if (q.tipo === 'analise_erro') return analiseErro(q);
  if (q.tipo === 'ordenar') return ordenar(q);
  if (q.tipo === 'ligar_pares') return ligarPares(q);
  return calculoGuiado(q);
}

// Liga os botões de ordenar: sobe e desce o item e deixa o foco nele; a 1ª "Subir" e a última "Descer" ficam desligadas.
function ligarOrdenar(container, enviar) {
  const ul = container.querySelector('.ordenar');
  const atualizar = () => {
    const itens = [...ul.children];
    itens.forEach((li, i) => {
      li.querySelector('[data-dir="-1"]').disabled = i === 0;
      li.querySelector('[data-dir="1"]').disabled = i === itens.length - 1;
    });
  };
  ul.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dir]');
    if (!btn || btn.disabled) return;
    const li = btn.closest('.ordenar__item');
    if (btn.dataset.dir === '-1') ul.insertBefore(li, li.previousElementSibling);
    else ul.insertBefore(li.nextElementSibling, li);
    atualizar();
    li.querySelector(`[data-dir="${btn.dataset.dir}"]`)?.focus();
    if (btn.disabled) li.querySelector('[data-dir]:not(:disabled)')?.focus();
  });
  atualizar();
  container.querySelector('#confirmar-tipo').onclick = () => enviar([...ul.children].map((li) => li.dataset.val));
}

// Botão "Conferir" só liga quando todos os campos estão preenchidos.
function ligarCampos(container, seletor, enviar, ler) {
  const campos = [...container.querySelectorAll(seletor)];
  const botao = container.querySelector('#confirmar-tipo');
  const atualizar = () => { botao.disabled = campos.some((c) => !c.value.trim()); };
  campos.forEach((c) => c.addEventListener('input', atualizar));
  botao.onclick = () => enviar(ler(campos));
}

export function ligarNovoTipo(container, q, enviar) {
  if (q.tipo === 'analise_erro') {
    container.querySelectorAll('.alternativa').forEach((b) => b.addEventListener('click', () => enviar(b.dataset.valor)));
  } else if (q.tipo === 'ordenar') {
    ligarOrdenar(container, enviar);
  } else if (q.tipo === 'ligar_pares') {
    ligarCampos(container, '.par__escolha', enviar, (cs) => cs.map((c) => [c.dataset.esq, c.value]));
  } else {
    ligarCampos(container, '.passo-inp', enviar, (cs) => cs.map((c) => c.value.trim()));
  }
}

// Depois de corrigir: pinta cada item (ordenar, ligar pares) ou a linha escolhida (análise do erro).
// Devolve true quando tratou a questão (a marcação padrão não deve rodar).
export function marcarNovoTipo(container, q, bruto) {
  if (q.tipo === 'ordenar') {
    [...container.querySelectorAll('.ordenar__item')].forEach((li, i) => li.classList.add(li.dataset.val === String(q.correta[i]) ? 'ordenar__item--certo' : 'ordenar__item--errado'));
    return true;
  }
  if (q.tipo === 'ligar_pares') {
    container.querySelectorAll('.par__escolha').forEach((c) => {
      const certo = q.correta.find((p) => p[0] === c.dataset.esq)?.[1] === c.value;
      c.classList.add(certo ? 'par__escolha--certo' : 'par__escolha--errado');
    });
    return true;
  }
  if (q.tipo === 'calculo_guiado') return true;
  if (q.tipo === 'analise_erro') {
    container.querySelector(`.alternativa[data-valor="${q.correta}"]`)?.classList.add('alternativa--correta');
    if (String(bruto) !== String(q.correta)) container.querySelector(`.alternativa[data-valor="${bruto}"]`)?.classList.add('alternativa--errada');
    return true;
  }
  return false;
}
