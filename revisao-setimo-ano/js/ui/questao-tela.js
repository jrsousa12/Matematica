// Desenha uma questão de qualquer formato, corrige e mostra o retorno.
// montarQuestao(el, questao, aoTerminar) chama aoTerminar(acertou) quando o aluno responde.

import { corrigir, respostaCerta, NOME_TIPO } from '../motor/corrigir.js';
import { embaralhar, lerNumero } from '../motor/util.js';
import { esc } from './comum.js';

function corpo(q) {
  if (q.tipo === 'multipla') {
    return `<div class="opcoes">${embaralhar(q.alternativas).map((a) =>
      `<button class="botao opcao" type="button" data-valor="${esc(a)}" aria-pressed="false">${esc(a)}</button>`).join('')}</div>`;
  }
  if (q.tipo === 'vf') {
    return `<div class="opcoes opcoes--vf">
      <button class="botao opcao" type="button" data-valor="true" aria-pressed="false">Verdadeiro</button>
      <button class="botao opcao" type="button" data-valor="false" aria-pressed="false">Falso</button></div>`;
  }
  if (q.tipo === 'numero') {
    return `<label class="campo">${q.prefixo ? esc(q.prefixo) : ''}
      <input type="text" inputmode="decimal" autocomplete="off" aria-label="Sua resposta">
      ${q.unidade ? esc(q.unidade) : ''}</label>`;
  }
  const direitas = embaralhar(q.pares.map((p) => p[1]));
  return `<div class="associar">${q.pares.map(([esq], i) => `
    <label><span>${esc(esq)}</span>
      <select data-i="${i}"><option value="">Escolha...</option>
        ${direitas.map((d) => `<option>${esc(d)}</option>`).join('')}</select></label>`).join('')}</div>`;
}

// Lê o que o aluno marcou; devolve undefined se ainda não respondeu.
function lerResposta(el, q) {
  if (q.tipo === 'multipla' || q.tipo === 'vf') {
    const marcado = el.querySelector('.opcao[aria-pressed="true"]');
    if (!marcado) return undefined;
    return q.tipo === 'vf' ? marcado.dataset.valor === 'true' : marcado.dataset.valor;
  }
  if (q.tipo === 'numero') {
    const v = el.querySelector('input').value.trim();
    return v === '' ? undefined : v;
  }
  const valores = [...el.querySelectorAll('select')].map((s) => s.value);
  return valores.includes('') ? undefined : valores;
}

// Motivo da resposta errada que o aluno deu: da alternativa marcada ou de um erro previsto na numérica.
function motivoDoErro(q, resposta) {
  if (q.tipo === 'multipla') return q.motivos?.[q.alternativas.indexOf(resposta) - 1] ?? '';
  if (q.tipo === 'numero') {
    const n = lerNumero(resposta);
    return q.erros?.find((e) => n !== null && Math.abs(e.resposta - n) < 1e-9)?.motivo ?? '';
  }
  return '';
}

function pintarOpcoes(el, q) {
  if (q.tipo !== 'multipla' && q.tipo !== 'vf') return;
  const certa = q.tipo === 'vf' ? String(q.resposta) : q.alternativas[0];
  el.querySelectorAll('.opcao').forEach((b) => {
    b.disabled = true;
    if (b.dataset.valor === certa) b.classList.add('opcao--certa');
    else if (b.getAttribute('aria-pressed') === 'true') b.classList.add('opcao--errada');
  });
}

export function montarQuestao(el, q, aoTerminar) {
  el.innerHTML = `
    <span class="tipo">${NOME_TIPO[q.tipo]}</span>${q.nivel ? ` <span class="tipo tipo--nivel">Nível ${q.nivel}</span>` : ''}
    <p class="enunciado">${esc(q.enunciado)}</p>
    <div class="resposta">${corpo(q)}</div>
    <p class="aviso suave" role="status"></p>
    <div class="barra-acao"><button class="botao botao--primario" type="button" data-acao="responder">Responder</button></div>
    <div class="retorno-area" aria-live="polite"></div>`;

  el.querySelectorAll('.opcao').forEach((b) => b.addEventListener('click', () => {
    el.querySelectorAll('.opcao').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  }));
  const input = el.querySelector('input');
  if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') responder(); });

  const botao = el.querySelector('[data-acao="responder"]');
  botao.addEventListener('click', responder);

  function responder() {
    const resposta = lerResposta(el, q);
    if (resposta === undefined) {
      el.querySelector('.aviso').textContent = 'Responda antes de continuar.';
      return;
    }
    const acertou = corrigir(q, resposta);
    el.querySelector('.aviso').textContent = '';
    botao.remove();
    pintarOpcoes(el, q);
    el.querySelectorAll('input, select').forEach((c) => { c.disabled = true; });
    el.querySelector('.retorno-area').innerHTML = `
      <div class="retorno ${acertou ? 'retorno--certo' : 'retorno--errado'}">
        <svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
        <div><strong>${acertou ? 'Isso mesmo!' : 'Quase! Vamos ver juntos.'}</strong>
        ${acertou || !motivoDoErro(q, resposta) ? '' : `<p>${esc(motivoDoErro(q, resposta))}</p>`}
        ${acertou ? '' : `<p>Resposta certa: <strong>${esc(respostaCerta(q))}</strong></p>`}
        <p>${esc(q.explicacao)}</p></div>
      </div>`;
    aoTerminar(acertou);
  }
}
