// Aba Simulados (Fase 5, partes 5d e 5e): monta o código S-XXXX-XXXX, mostra a prova e junta os resultados.
// Só desenha; as regras estão em js/planejar/simulados.js.

import { db } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { opcoesDoBimestre, sementeAleatoria, novoSimulado, provaDoCodigo, resultadosSimulados, gabaritoDaProva, QUANTIDADES } from '../planejar/simulados.js';
import { formatarDataHoraBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { respostaCerta, LETRAS } from '../compartilhado/motor/avaliar.js';
import { htmlFigura } from './imagem-questao.js';
import { montarDesafios } from './desafios-painel.js';
import { ehDesafio } from '../planejar/desafios.js';
import { ehRevisao } from '../planejar/revisoes.js';

const soSimulado = (s) => !ehDesafio(s) && !ehRevisao(s);
const pct = (v) => (v === null || v === undefined ? '-' : `${v}%`);
const cor = (v) => (v === null ? 'cinza' : v >= 70 ? 'verde' : v >= 50 ? 'amarelo' : 'vermelho');

function htmlHabilidades(opcoes) {
  return opcoes.map((h) => `<label class="opcao"><input type="checkbox" name="hab" value="${esc(h.codigo)}" ${h.questoes ? 'checked' : 'disabled'}>
    <span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)} <span class="suave">(${h.questoes ? `${h.questoes} questões` : 'sem questões ainda'})</span></span></label>`).join('');
}

// Texto da questão vem do conteúdo do próprio projeto (com frações em HTML), por isso não é escapado.
function htmlQuestao(q) {
  const x = q.questao;
  if (!x) return `<li>${esc(q.questao_id)} (questão não encontrada no conteúdo do painel)</li>`;
  const resposta = ['multipla_escolha', 'lacuna', 'predicao'].includes(x.tipo)
    ? `<ol class="alternativas">${(x.alternativas ?? []).map((a, i) => `<li class="${LETRAS[i] === x.correta ? 'certa' : ''}"><b>${LETRAS[i]})</b> ${a}</li>`).join('')}</ol>`
    : `<p class="suave">Resposta: <strong>${esc(respostaCerta(x))}</strong></p>`;
  return `<li class="questao-prova" data-questao="${esc(x.id)}"><p><span class="suave">${esc(x.id)} · ${esc(q.habilidade)} · ${esc(x.dificuldade ?? '')}</span><br>${x.enunciado}</p>${htmlFigura(x)}${resposta}</li>`;
}

function htmlProva(sim, prova) {
  if (!prova) return '<p role="alert">Não há questões para as habilidades deste código no conteúdo do painel.</p>';
  return `<div class="so-impressao cabecalho-prova"><h1>${esc(sim.nome)}</h1>
    <p>Nome: ________________________________ Turma: ________ Data: ___/___/_____</p></div>
    <h2 class="nao-impressao-titulo">${esc(sim.nome)}</h2><p class="codigo-grande" id="codigo-simulado">${esc(sim.codigo)}</p>
    <p class="suave">${sim.bimestre}º bimestre, ${prova.questoes.length} questões. Escreva o código no quadro: cada aluno digita no app
    (tela inicial, "Simulado com código") e todos recebem esta mesma prova, na mesma ordem.</p>
    ${prova.semQuestao ? `<p class="suave">${prova.semQuestao} habilidade(s) ainda sem questões ficaram fora da prova.</p>` : ''}
    <p class="nao-imprimir"><button type="button" class="botao" id="imprimir">Imprimir prova com gabarito</button></p>
    <ol class="lista-prova" id="lista-prova">${prova.questoes.map(htmlQuestao).join('')}</ol>
    <section class="so-impressao gabarito-impresso"><h2>Gabarito</h2><p>${gabaritoDaProva(prova).join(' &nbsp; ')}</p></section>`;
}

function htmlLista(resultados) {
  if (!resultados.length) return '<p class="suave">Nenhum simulado gerado ainda.</p>';
  return `<div class="tabela-rolagem"><table class="tabela" id="tabela-simulados"><thead><tr><th>Nome</th><th>Código</th><th>Criado em</th>
    <th class="num">Questões</th><th class="num">Fizeram</th><th class="num">Média</th><th></th></tr></thead><tbody>${resultados.map((r) => `<tr>
      <td>${esc(r.nome)}${r.conhecido ? '' : ` ${pilula('não gerado aqui', 'cinza')}`}</td><td><code>${esc(r.codigo)}</code></td>
      <td>${r.criado_em ? formatarDataHoraBr(r.criado_em) : '-'}</td><td class="num">${r.quantidade ?? '-'}</td>
      <td class="num">${r.alunos.length}</td><td class="num">${pct(r.media)}</td>
      <td>${r.conhecido ? `<button type="button" class="botao" data-prova="${esc(r.codigo)}">Ver prova</button> ` : ''}<button type="button" class="botao" data-resultado="${esc(r.codigo)}">Resultados</button></td></tr>`).join('')}
    </tbody></table></div>`;
}

function htmlResultado(r, titulos) {
  const alunos = r.alunos.length
    ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-alunos"><thead><tr><th>Aluno</th><th>Feito em</th><th class="num">Acertos</th><th class="num">%</th></tr></thead><tbody>
      ${r.alunos.map((a) => { const p = a.total ? Math.round((100 * a.acertos) / a.total) : null; return `<tr><td>${esc(a.nome)}<br><span class="suave">Código ${esc(a.ra)}</span></td>
        <td>${formatarDataHoraBr(a.data)}</td><td class="num">${a.acertos}/${a.total}</td><td class="num">${pilula(pct(p), cor(p))}</td></tr>`; }).join('')}</tbody></table></div>`
    : '<p class="suave">Nenhum aluno importado fez este simulado ainda.</p>';
  const habs = r.porHabilidade.length
    ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-habilidades"><thead><tr><th>Habilidade</th><th class="num">Acertos</th><th class="num">%</th></tr></thead><tbody>
      ${r.porHabilidade.map((h) => `<tr><td><strong>${esc(h.codigo)}</strong> ${esc(titulos.get(h.codigo) ?? '')}</td><td class="num">${h.acertos}/${h.total}</td>
        <td class="num">${pilula(pct(h.percentual), cor(h.percentual))}</td></tr>`).join('')}</tbody></table></div>` : '';
  return `<h2>Resultados: ${esc(r.nome)} <code>${esc(r.codigo)}</code></h2>
    <p>${r.alunos.length} aluno(s), média ${pct(r.media)}.</p><h3>Por aluno</h3>${alunos}${habs ? `<h3>Por habilidade</h3>${habs}` : ''}`;
}

export async function renderizar(el) {
  const [conteudo, base, salvos] = await Promise.all([carregarConteudo(), lerBase(), db.simulados.toArray().then((l) => l.filter(soSimulado))]);
  const titulos = new Map(conteudo.habilidades.map((h) => [h.codigo, h.titulo]));
  el.innerHTML = `<h1>Simulados</h1>
    <section class="cartao nao-imprimir"><h2>Montar um simulado</h2>
      <form id="form-simulado" class="form-simulado">
        <div class="filtros"><label>Nome<input name="nome" placeholder="Ex.: Simulado bimestral 1" maxlength="60"></label>
          <label>Bimestre<select name="bimestre">${[1, 2, 3, 4].map((b) => `<option value="${b}">${b}º bimestre</option>`).join('')}</select></label>
          <label>Questões<select name="quantidade">${QUANTIDADES.map((q) => `<option value="${q}" ${q === 20 ? 'selected' : ''}>${q}</option>`).join('')}</select></label></div>
        <fieldset class="habilidades"><legend>Habilidades</legend><div id="habs"></div></fieldset>
        <p><button type="submit" class="botao">Gerar código</button> <span class="suave" id="aviso-simulado" role="status"></span></p>
      </form></section>
    <section class="cartao area-prova" id="prova" hidden></section>
    <section class="cartao nao-imprimir"><h2>Simulados gerados</h2><div id="lista"></div></section>
    <section class="cartao nao-imprimir" id="resultado" hidden></section>
    <div id="area-desafios"></div>`;
  const $ = (id) => el.querySelector(`#${id}`);
  const form = $('form-simulado');
  let resultados = resultadosSimulados(base, salvos);

  const desenharHabs = () => { $('habs').innerHTML = htmlHabilidades(opcoesDoBimestre(conteudo, Number(form.bimestre.value))); };
  const desenharLista = () => { $('lista').innerHTML = htmlLista(resultados); };
  function mostrarProva(sim) {
    $('prova').hidden = false;
    $('prova').innerHTML = htmlProva(sim, provaDoCodigo(conteudo, sim.codigo));
    $('imprimir')?.addEventListener('click', () => window.print());
    $('prova').scrollIntoView({ block: 'start' });
  }

  form.bimestre.addEventListener('change', desenharHabs);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const escolhidas = [...form.querySelectorAll('input[name=hab]:checked')].map((c) => c.value);
    if (!escolhidas.length) { $('aviso-simulado').textContent = 'Escolha ao menos uma habilidade com questões.'; return; }
    const sim = novoSimulado({
      nome: form.nome.value, bimestre: Number(form.bimestre.value), escolhidas, quantidade: Number(form.quantidade.value),
      semente: sementeAleatoria(), conteudo, agora: isoLocal()
    });
    await db.simulados.put(sim);
    resultados = resultadosSimulados(base, (await db.simulados.toArray()).filter(soSimulado));
    $('aviso-simulado').textContent = `Código ${sim.codigo} gerado e guardado.`;
    desenharLista();
    mostrarProva(sim);
  });
  $('lista').addEventListener('click', (e) => {
    const prova = e.target.closest('[data-prova]');
    const res = e.target.closest('[data-resultado]');
    if (prova) mostrarProva(resultados.find((r) => r.codigo === prova.dataset.prova));
    if (res) {
      $('resultado').hidden = false;
      $('resultado').innerHTML = htmlResultado(resultados.find((r) => r.codigo === res.dataset.resultado), titulos);
      $('resultado').scrollIntoView({ block: 'start' });
    }
  });
  desenharHabs();
  desenharLista();
  await montarDesafios($('area-desafios'), { conteudo, base });
}
