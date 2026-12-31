// Aba Revisão (área Aula): monta o código R-, projeta na sala e junta os resultados. Regras em js/planejar/revisoes.js.

import { db } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { opcoesDoBimestre, sementeAleatoria } from '../planejar/simulados.js';
import { novaRevisao, questoesDaRevisao, resultadosRevisoes, QUANTIDADES, MAX_HABILIDADES } from '../planejar/revisoes.js';
import { projetar } from './projetar-revisao.js';
import { formatarDataHoraBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';

const pct = (v) => (v === null ? '-' : `${v}%`);
const cor = (v) => (v === null ? 'cinza' : v >= 70 ? 'verde' : v >= 50 ? 'amarelo' : 'vermelho');

const htmlHabilidades = (conteudo) => [1, 2, 3, 4].map((b) => `<details class="revisao-bim" ${b === 1 ? 'open' : ''}><summary>${b}º bimestre</summary>
  <div class="habilidades-grade">${opcoesDoBimestre(conteudo, b).map((h) => `<label class="opcao"><input type="checkbox" name="hab-revisao" value="${esc(h.codigo)}" ${h.questoes ? '' : 'disabled'}>
    <span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)}</span></label>`).join('')}</div></details>`).join('');

function htmlLista(resultados) {
  if (!resultados.length) return '<p class="suave">Nenhuma revisão criada ainda.</p>';
  return `<div class="tabela-rolagem"><table class="tabela" id="tabela-revisoes"><thead><tr><th>Nome</th><th>Código</th><th>Criada em</th>
    <th class="num">Fizeram</th><th class="num">Média</th><th></th></tr></thead><tbody>${resultados.map((r) => `<tr>
      <td>${esc(r.nome)}${r.conhecido ? '' : ` ${pilula('não criada aqui', 'cinza')}`}</td><td><code>${esc(r.codigo)}</code></td>
      <td>${r.criado_em ? formatarDataHoraBr(r.criado_em) : '-'}</td><td class="num">${r.alunos.length}</td><td class="num">${pct(r.media)}</td>
      <td><button type="button" class="botao" data-projetar="${esc(r.codigo)}">Projetar</button> <button type="button" class="botao" data-resultado="${esc(r.codigo)}">Resultados</button></td></tr>`).join('')}
    </tbody></table></div>`;
}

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

export async function renderizar(el) {
  const [conteudo, base, salvos] = await Promise.all([carregarConteudo(), lerBase(), db.simulados.toArray()]);
  const titulos = new Map(conteudo.habilidades.map((h) => [h.codigo, h.titulo]));
  el.innerHTML = `<h1>Revisão com código</h1>
    <section class="cartao"><h2>Montar uma revisão</h2>
      <form id="form-revisao" class="form-simulado">
        <div class="filtros"><label>Nome<input name="nome" placeholder="Ex.: Revisão de quinta" maxlength="60"></label>
          <label>Questões<select name="quantidade">${QUANTIDADES.map((q) => `<option value="${q}" ${q === 10 ? 'selected' : ''}>${q}</option>`).join('')}</select></label></div>
        <fieldset class="habilidades"><legend>Habilidades (até ${MAX_HABILIDADES}, de qualquer bimestre)</legend>${htmlHabilidades(conteudo)}</fieldset>
        <p><button type="submit" class="botao">Gerar código</button> <span class="suave" id="aviso-revisao" role="status"></span></p>
      </form></section>
    <section class="cartao" id="projecao" hidden></section>
    <section class="cartao"><h2>Revisões criadas</h2><div id="lista"></div></section>
    <section class="cartao" id="resultado" hidden></section>`;
  const $ = (id) => el.querySelector(`#${id}`);
  const form = $('form-revisao');
  const caixas = () => [...form.querySelectorAll('input[name=hab-revisao]')];
  const escolhidas = () => caixas().filter((c) => c.checked).map((c) => c.value);
  let resultados = resultadosRevisoes(base, salvos);
  const desenharLista = () => { $('lista').innerHTML = htmlLista(resultados); };

  function contar() {
    const n = escolhidas().length;
    caixas().forEach((c) => { if (!c.checked) c.disabled = n >= MAX_HABILIDADES || c.dataset.vazia === 'sim'; });
    const poucas = n > Number(form.quantidade.value) ? ` Com ${form.quantidade.value} questões, uma habilidade fica de fora.` : '';
    $('aviso-revisao').textContent = n ? `${n} de ${MAX_HABILIDADES} habilidades escolhidas.${poucas}` : '';
  }
  function abrirProjecao(codigo) {
    const itens = questoesDaRevisao(conteudo, codigo);
    $('projecao').hidden = false;
    if (!itens.length) { $('projecao').innerHTML = '<p role="alert">Não há questões para este código no conteúdo do painel.</p>'; return; }
    projetar($('projecao'), itens, titulos);
    $('projecao').scrollIntoView({ block: 'start' });
  }

  caixas().forEach((c) => { if (c.disabled) c.dataset.vazia = 'sim'; });
  form.addEventListener('change', contar);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!escolhidas().length) { $('aviso-revisao').textContent = 'Escolha ao menos uma habilidade.'; return; }
    const rev = novaRevisao({
      nome: form.nome.value, escolhidas: escolhidas(), quantidade: Number(form.quantidade.value),
      semente: Math.floor(sementeAleatoria() / 4), conteudo, agora: isoLocal()
    });
    await db.simulados.put(rev);
    resultados = resultadosRevisoes(base, await db.simulados.toArray());
    desenharLista();
    $('aviso-revisao').innerHTML = `Código <strong class="codigo-grande" id="codigo-revisao">${esc(rev.codigo)}</strong> Os alunos digitam no app, em Praticar, "Revisão com código".`;
    abrirProjecao(rev.codigo);
  });
  $('lista').addEventListener('click', (e) => {
    const proj = e.target.closest('[data-projetar]');
    const res = e.target.closest('[data-resultado]');
    if (proj) abrirProjecao(proj.dataset.projetar);
    if (res) {
      $('resultado').hidden = false;
      $('resultado').innerHTML = htmlResultado(resultados.find((r) => r.codigo === res.dataset.resultado), titulos);
      $('resultado').scrollIntoView({ block: 'start' });
    }
  });
  desenharLista();
}
