// Aba Painel: nota de participação. O professor escolhe o período, a meta de missões e quanto vale.

import { db } from '../db/schema.js';
import { participacao, PARTICIPACAO_PADRAO } from '../analytics/participacao.js';
import { esc, numeroBr } from './comum.js';

function htmlNotas(linhas) {
  return `<div class="tabela-rolagem"><table class="tabela" id="tabela-participacao"><thead><tr><th>Aluno</th><th class="num">Missões</th><th class="num">Nota</th></tr></thead>
    <tbody>${linhas.map((l) => `<tr><td>${esc(l.nome)}</td><td class="num">${l.missoes}</td><td class="num">${numeroBr(l.nota, 1)}</td></tr>`).join('')}</tbody></table></div>`;
}

export function montarParticipacao(el, base, salvo) {
  const op = { ...PARTICIPACAO_PADRAO, ...(salvo ?? {}) };
  el.innerHTML = `<section class="cartao"><h2>Nota de participação</h2>
    <p class="suave">Conta só missão feita, não acerto. Deixe as datas do bimestre em "De" e "Até".</p>
    <form class="filtros" id="form-participacao"><label>De<input type="date" name="de" value="${esc(op.de)}"></label>
      <label>Até<input type="date" name="ate" value="${esc(op.ate)}"></label>
      <label>Missões para a nota cheia<input type="number" name="meta" min="1" value="${esc(String(op.meta))}"></label>
      <label>Vale quantos pontos<input type="number" name="valor" min="0" step="0.5" value="${esc(String(op.valor))}"></label></form>
    <div id="notas"></div></section>`;
  const form = el.querySelector('#form-participacao');
  const desenhar = () => { el.querySelector('#notas').innerHTML = htmlNotas(participacao(base, Object.fromEntries(new FormData(form)))); };
  form.addEventListener('input', desenhar);
  form.addEventListener('change', () => db.config.put({ key: 'participacao', value: Object.fromEntries(new FormData(form)) }));
  form.addEventListener('submit', (e) => e.preventDefault());
  desenhar();
}
