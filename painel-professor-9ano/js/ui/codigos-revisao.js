// Revisão na tela Códigos: monta o código R-, projeta na sala e junta os resultados. Regras em js/planejar/revisoes.js.

import { db } from '../db/schema.js';
import { opcoesDoBimestre, sementeAleatoria } from '../planejar/simulados.js';
import { novaRevisao, questoesDaRevisao, resultadosRevisoes, QUANTIDADES, MAX_HABILIDADES } from '../planejar/revisoes.js';
import { projetar } from './projetar-revisao.js';
import { formatarDataHoraBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { pct, cor, fizeram, campoNome, campoQuantidade, botaoGerar, htmlEscolherHabs, pedirHabilidade } from './codigos-comum.js';

const htmlHabilidades = (conteudo) => [1, 2, 3, 4].map((b) => `<details class="revisao-bim" ${b === 1 ? 'open' : ''}><summary>${b}º bimestre</summary>
  <div class="habilidades-grade">${opcoesDoBimestre(conteudo, b).map((h) => `<label class="opcao"><input type="checkbox" name="hab-revisao" value="${esc(h.codigo)}" ${h.questoes ? '' : 'disabled'}>
    <span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)}</span></label>`).join('')}</div></details>`).join('');

function htmlResultado(r, titulos) {
  const alunos = r.alunos.length
    ? `<div class="tabela-rolagem"><table class="tabela" id="revisao-alunos"><thead><tr><th>Aluno</th><th>Feita em</th><th class="num">Acertos</th></tr></thead><tbody>${r.alunos.map((a) => `<tr>
      <td>${esc(a.nome)}</td><td>${formatarDataHoraBr(a.data)}</td><td class="num">${a.acertos}/${a.total}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="suave">Nenhum aluno importado fez esta revisão ainda.</p>';
  const habs = r.porHabilidade.length
    ? `<h3>Por habilidade</h3><div class="tabela-rolagem"><table class="tabela" id="revisao-habilidades"><thead><tr><th>Habilidade</th><th class="num">Acertos</th><th class="num">%</th></tr></thead><tbody>${r.porHabilidade.map((h) => `<tr>
      <td><strong>${esc(h.codigo)}</strong> ${esc(titulos.get(h.codigo) ?? '')}</td><td class="num">${h.acertos}/${h.total}</td><td class="num">${pilula(pct(h.percentual), cor(h.percentual))}</td></tr>`).join('')}</tbody></table></div>` : '';
  return `<h2>Resultados: ${esc(r.nome)} <code>${esc(r.codigo)}</code></h2><p>Vale a primeira vez de cada aluno.</p>${alunos}${habs}`;
}

export const texto = 'Para a aula: correção na hora, sem nota. Dá para projetar as mesmas questões.';

export const htmlForm = (conteudo) => `<form id="form-revisao" class="form-simulado">
  <div class="filtros">${campoNome('Revisão de quinta')}${campoQuantidade('Questões', QUANTIDADES, 10)}</div>
  ${htmlEscolherHabs(`escolha até ${MAX_HABILIDADES}, de qualquer bimestre`, htmlHabilidades(conteudo), true)}
  <p>${botaoGerar} <span class="suave" id="aviso-revisao" role="status"></span></p></form>`;

export function ligar(el, { conteudo, base, titulos, mostrar, mudou }) {
  const form = el.querySelector('#form-revisao');
  const aviso = el.querySelector('#aviso-revisao');
  const caixas = () => [...form.querySelectorAll('input[name=hab-revisao]')];
  const escolhidas = () => caixas().filter((c) => c.checked).map((c) => c.value);

  function contar() {
    const n = escolhidas().length;
    caixas().forEach((c) => { if (!c.checked) c.disabled = n >= MAX_HABILIDADES || c.dataset.vazia === 'sim'; });
    const poucas = n > Number(form.quantidade.value) ? ` Com ${form.quantidade.value} questões, uma habilidade fica de fora.` : '';
    aviso.textContent = n ? `${n} de ${MAX_HABILIDADES} habilidades escolhidas.${poucas}` : '';
  }
  function abrirProjecao({ codigo }) {
    const itens = questoesDaRevisao(conteudo, codigo);
    const area = mostrar('projecao', itens.length ? '' : '<p role="alert">Não há questões para este código no conteúdo do painel.</p>');
    if (itens.length) projetar(area, itens, titulos);
  }

  caixas().forEach((c) => { if (c.disabled) c.dataset.vazia = 'sim'; });
  form.addEventListener('change', contar);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!escolhidas().length) { pedirHabilidade(form, aviso, 'Escolha ao menos uma habilidade.'); return; }
    const rev = novaRevisao({
      nome: form.nome.value, escolhidas: escolhidas(), quantidade: Number(form.quantidade.value),
      semente: Math.floor(sementeAleatoria() / 4), conteudo, agora: isoLocal()
    });
    await db.simulados.put(rev);
    await mudou();
    aviso.innerHTML = `Código <strong class="codigo-grande" id="codigo-revisao">${esc(rev.codigo)}</strong> Os alunos digitam no app, em Praticar, "Tenho um código".`;
    abrirProjecao(rev);
  });
  return {
    listar: (salvos) => resultadosRevisoes(base, salvos).map((r) => ({
      ...r, tipo: 'Revisão', detalhe: fizeram(r.alunos.length) + (r.alunos.length ? `, média ${pct(r.media)}` : ''), acoes: { projetar: 'Projetar', resultados: 'Resultados' }
    })),
    projetar: abrirProjecao,
    resultados: (r) => mostrar('resultado', htmlResultado(r, titulos))
  };
}
