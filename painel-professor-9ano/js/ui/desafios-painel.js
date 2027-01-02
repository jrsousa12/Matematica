// Desafio do bimestre na aba Simulados (P6c): monta o código D-XXXX-XXXX, lista os desafios e mostra tentativas e notas.
// Só desenha; as regras estão em js/planejar/desafios.js.

import { db, lerConfig } from '../db/schema.js';
import { opcoesDoBimestre, sementeAleatoria, QUANTIDADES } from '../planejar/simulados.js';
import { novoDesafioSalvo, folgaDasTentativas, resultadosDesafios, TENTATIVAS } from '../planejar/desafios.js';
import { provasDoEstado } from '../planejar/calendario.js';
import { validoAte } from '../compartilhado/motor/desafio.js';
import { formatarDataHoraBr, formatarDiaBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';

const pct = (v) => (v === null || v === undefined ? '-' : `${v}%`);
const SITUACAO = {
  liberou: ['Liberou o par', 'verde'], esgotou: ['Esgotou as 3 tentativas', 'amarelo'],
  tentando: ['Pode tentar de novo', 'amarelo'], nao_fez: ['Não fez', 'cinza']
};

const htmlHabilidades = (opcoes) => opcoes.map((h) => `<label class="opcao"><input type="checkbox" name="hab-desafio" value="${esc(h.codigo)}" ${h.questoes ? 'checked' : 'disabled'}>
  <span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)} <span class="suave">(${h.questoes ? `${h.questoes} questões` : 'sem questões ainda'})</span></span></label>`).join('');

function htmlLista(resultados, calendario) {
  if (!resultados.length) return '<p class="suave">Nenhum desafio gerado ainda.</p>';
  return `<div class="tabela-rolagem"><table class="tabela" id="tabela-desafios"><thead><tr><th>Nome</th><th>Código</th><th>Criado em</th><th>Vale até</th>
    <th class="num">Fizeram</th><th class="num">Liberaram</th><th></th></tr></thead><tbody>${resultados.map((r) => {
    const fim = validoAte(calendario, r.bimestre);
    return `<tr><td>${esc(r.nome)}</td><td><code>${esc(r.codigo)}</code></td><td>${formatarDataHoraBr(r.criado_em)}</td>
      <td>${fim ? formatarDiaBr(fim) : 'sem data de prova'}</td><td class="num">${r.fizeram}</td><td class="num">${r.liberaram}</td>
      <td><button type="button" class="botao" data-desafio="${esc(r.codigo)}">Resultados</button></td></tr>`;
  }).join('')}</tbody></table></div>`;
}

function htmlResultado(r) {
  const linhas = r.alunos.map((a) => {
    const [rotulo, cor] = SITUACAO[a.situacao];
    const nota = a.melhor ? `${a.melhor.acertos}/${a.melhor.total} (${a.percentual}%)` : '-';
    return `<tr><td>${esc(a.nome)}<br><span class="suave">Código ${esc(a.ra)}</span></td><td class="num">${a.tentativas.length} de ${TENTATIVAS}</td>
      <td class="num">${nota}</td><td>${pilula(rotulo, cor)}</td></tr>`;
  }).join('');
  return `<h2>Resultados: ${esc(r.nome)} <code>${esc(r.codigo)}</code></h2>
    <p>${r.alunos.length} aluno(s) importado(s), ${r.fizeram} fizeram, <strong>${r.liberaram} liberaram o par</strong>, ${r.tentando} ainda tentando.
    Nota da turma (média das melhores notas de quem fez): ${pct(r.media)}.</p>
    ${r.alunos.length ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-desafio"><thead><tr><th>Aluno</th><th class="num">Tentativas</th><th class="num">Melhor nota</th><th>Situação</th></tr></thead><tbody>${linhas}</tbody></table></div>`
      : '<p class="suave">Nenhum aluno importado ainda.</p>'}`;
}

export async function montarDesafios(el, { conteudo, base }) {
  el.innerHTML = `<section class="cartao nao-imprimir"><h2>Montar um desafio</h2>
      <p class="suave">Atividade extra: o aluno tem até ${TENTATIVAS} tentativas, com questões diferentes. 80% ou mais libera o astronauta com o tatu-bola até a prova do bimestre. O aluno digita o código no app, em Praticar, "Tenho um código".</p>
      <form id="form-desafio" class="form-simulado">
        <div class="filtros"><label>Nome<input name="nome" placeholder="Ex.: Desafio do 1º bimestre" maxlength="60"></label>
          <label>Bimestre<select name="bimestre">${[1, 2, 3, 4].map((b) => `<option value="${b}">${b}º bimestre</option>`).join('')}</select></label>
          <label>Questões por tentativa<select name="quantidade">${QUANTIDADES.map((q) => `<option value="${q}" ${q === 10 ? 'selected' : ''}>${q}</option>`).join('')}</select></label></div>
        <fieldset class="habilidades"><legend>Habilidades</legend><div id="habs-desafio"></div></fieldset>
        <p class="suave" id="folga-desafio" role="status"></p>
        <p><button type="submit" class="botao">Gerar código do desafio</button> <span class="suave" id="aviso-desafio" role="status"></span></p>
      </form><p class="codigo-grande" id="codigo-desafio"></p></section>
    <section class="cartao nao-imprimir"><h2>Desafios gerados</h2><div id="lista-desafios"></div></section>
    <section class="cartao nao-imprimir" id="resultado-desafios" hidden></section>`;
  const $ = (id) => el.querySelector(`#${id}`);
  const form = $('form-desafio');
  const calendario = { provas: provasDoEstado((await lerConfig()).liberacao ?? {}) };
  let resultados = resultadosDesafios(base, await db.simulados.toArray());
  const opcoes = () => opcoesDoBimestre(conteudo, Number(form.bimestre.value));
  const escolhidas = () => [...form.querySelectorAll('input[name=hab-desafio]:checked')].map((c) => c.value);

  function desenharFolga() {
    const f = folgaDasTentativas(opcoes(), escolhidas(), Number(form.quantidade.value));
    $('folga-desafio').textContent = f.faltam
      ? `Atenção: as habilidades escolhidas têm ${f.disponiveis} questões e as ${TENTATIVAS} tentativas pedem ${f.precisa}. Algumas questões vão repetir (o app repete o mínimo).`
      : `As habilidades escolhidas têm ${f.disponiveis} questões: dá para as ${TENTATIVAS} tentativas sem repetir.`;
  }
  const desenharHabs = () => { $('habs-desafio').innerHTML = htmlHabilidades(opcoes()); desenharFolga(); };
  const desenharLista = () => { $('lista-desafios').innerHTML = htmlLista(resultados, calendario); };

  form.bimestre.addEventListener('change', desenharHabs);
  form.quantidade.addEventListener('change', desenharFolga);
  form.addEventListener('change', (e) => { if (e.target.name === 'hab-desafio') desenharFolga(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!escolhidas().length) { $('aviso-desafio').textContent = 'Escolha ao menos uma habilidade com questões.'; return; }
    const sim = novoDesafioSalvo({
      nome: form.nome.value, bimestre: Number(form.bimestre.value), escolhidas: escolhidas(), quantidade: Number(form.quantidade.value),
      semente: sementeAleatoria(), conteudo, agora: isoLocal()
    });
    await db.simulados.put(sim);
    resultados = resultadosDesafios(base, await db.simulados.toArray());
    $('codigo-desafio').textContent = sim.codigo;
    $('aviso-desafio').textContent = `Código ${sim.codigo} gerado e guardado.`;
    desenharLista();
  });
  $('lista-desafios').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-desafio]');
    if (!botao) return;
    $('resultado-desafios').hidden = false;
    $('resultado-desafios').innerHTML = htmlResultado(resultados.find((r) => r.codigo === botao.dataset.desafio));
    $('resultado-desafios').scrollIntoView({ block: 'start' });
  });
  desenharHabs();
  desenharLista();
}
