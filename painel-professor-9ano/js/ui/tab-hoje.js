// Tela "Hoje": quem precisa do professor, o que retomar em aula e o que está para fazer. Só desenha; regras em analytics/.
import { lerBase } from '../db/teacher-repo.js';
import { db, lerConfig } from '../db/schema.js';
import { carregarAbertas, carregarConteudo } from '../conteudo/carregar.js';
import { calcularTurma } from '../analytics/metrics.js';
import { porNivel, retomar, pendencias } from '../analytics/hoje.js';
import { quadroDasAbertas } from '../analytics/abertas.js';
import { agruparAvisos } from '../analytics/avisos.js';
import { hoje, formatarDiaBr } from '../util/datas.js';
import { esc, pilula, NIVEIS } from './comum.js';
import { montarFaixa } from './faixa-nuvem.js';
import { abrirResumo } from './resumo-semana.js';

const MOSTRAR = 5;

// A turma desenhada: um quadradinho por aluno, na cor da situação, levando à ficha.
function htmlTurma(alunos) {
  const n = (nivel) => alunos.filter((a) => a.risco.nivel === nivel).length;
  const graves = n('risco'), leves = n('atencao');
  const frase = graves ? `${graves} ${graves === 1 ? 'aluno precisa' : 'alunos precisam'} de você`
    : leves ? `Ninguém em alerta. ${leves} para acompanhar` : 'A turma toda está em dia';
  return `<section class="turma-viva" aria-labelledby="turma-frase">
    <h2 id="turma-frase">${frase}</h2>
    <ol class="turma-pontos">${alunos.map((a) => `<li><a class="ponto ponto--${a.risco.nivel}" href="#/painel?aluno=${encodeURIComponent(a.ra)}"
      title="${esc(a.nome)}: ${NIVEIS[a.risco.nivel][0]}"><span class="so-leitor">${esc(a.nome)}: ${NIVEIS[a.risco.nivel][0]}</span></a></li>`).join('')}</ol>
    <p class="turma-legenda">${['risco', 'atencao', 'ok'].map((k) => `<span><i class="ponto ponto--${k}" aria-hidden="true"></i> ${n(k)} ${k === 'risco' && n(k) !== 1 ? 'precisam de você' : NIVEIS[k][0].toLowerCase()}</span>`).join('')}</p></section>`;
}

function htmlPrecisam(alunos) {
  const lista = alunos.filter((a) => a.risco.nivel !== 'ok');
  if (!lista.length) return '';
  return `<section class="bloco"><div class="bloco__topo"><h2>Quem olhar primeiro</h2><a href="#/painel?situacao=risco">Ver todos</a></div>
    <ul class="linhas">${lista.slice(0, MOSTRAR).map((a) => `<li><a href="#/painel?aluno=${encodeURIComponent(a.ra)}">
      <span class="linhas__nome">${esc(a.nome)}</span><span class="suave">${esc(a.risco.motivos.join(' · '))}</span>${pilula(...NIVEIS[a.risco.nivel])}</a></li>`).join('')}</ul></section>`;
}

function htmlRetomar(r, titulos) {
  const corpo = r.lista.length ? `<ul class="linhas">${r.lista.map((h) => `<li class="retomar">
      <span class="retomar__pct${h.acerto < 50 ? ' retomar__pct--baixo' : ''}">${h.acerto}%</span>
      <span class="retomar__texto"><span class="linhas__nome">${esc(h.codigo)} ${esc(titulos.get(h.codigo) ?? '')}</span>
        <span class="suave">${h.respostas} respostas de ${h.alunos} ${h.alunos === 1 ? 'aluno' : 'alunos'}</span></span>
      <a class="botao" href="#/questoes?hab=${h.codigo}&q=${esc(h.questoes[0] ?? '')}&projetar=1" data-projetar="${h.codigo}">Projetar</a></li>`).join('')}</ul>`
    : `<p class="suave">${r.medidas ? 'Nenhuma habilidade precisa ser retomada: a turma acerta 80% ou mais em todas as que praticou.' : 'Ainda não há respostas suficientes para apontar uma habilidade.'}</p>`;
  return `<section class="bloco" id="retomar"><div class="bloco__topo"><h2>Retomar em aula</h2><span class="suave">${r.semana ? 'acerto nos últimos 7 dias' : 'acerto desde o começo'}</span></div>${corpo}</section>`;
}

function htmlPendencias(lista) {
  if (!lista.length) return '';
  return `<section class="bloco" id="pendencias"><h2>Para fazer</h2><ul class="linhas">${lista.map((p) => `<li><a href="${p.onde}" data-pendencia="${p.id}">
    <span class="linhas__numero">${p.n}</span><span class="linhas__nome">${p.texto}</span></a></li>`).join('')}</ul></section>`;
}

const ATALHOS = [['#/liberacao', 'Liberar'], ['#/simulados', 'Gerar código'], ['#/questoes', 'Projetar']];

export async function renderizar(el) {
  const [base, config, conteudo, resolvidos, abertas] = await Promise.all([lerBase(), lerConfig(), carregarConteudo(), db.config.get('avisos_resolvidos'), carregarAbertas()]);
  const dia = hoje();
  const aoReceber = ({ novidades }) => { if (novidades && !document.querySelector('dialog[open]')) renderizar(el); };
  const cabeca = `<div class="hoje-cabeca"><div><h1>Hoje</h1><p class="suave">${formatarDiaBr(dia)}</p></div></div><div id="faixa"></div>`;
  if (!base.length) {
    el.innerHTML = `${cabeca}<section class="cartao vazio"><h2>Sua turma aparece aqui</h2>
      <p>Depois que os alunos enviarem o progresso, esta tela mostra quem precisa de você e o que retomar em aula.</p>
      <div class="barra-acao"><a class="botao botao--primario" href="#/turma">Montar a lista da chamada</a><a class="botao" href="#/importar">Importar arquivos</a></div></section>`;
    await montarFaixa(el.querySelector('#faixa'), aoReceber);
    return;
  }
  const turma = calcularTurma(base, { tipo: 'inicio' }, dia, config);
  const alunos = porNivel(turma.alunos);
  const titulos = new Map(conteudo.habilidades.map((h) => [h.codigo, h.titulo]));
  const paraRetomar = retomar(base, dia);
  const lista = pendencias({
    paraCorrigir: quadroDasAbertas(abertas, base).reduce((t, a) => t + a.paraCorrigir, 0),
    avisos: agruparAvisos(base, resolvidos?.value ?? {}).filter((g) => !g.resolvido).length,
    semEnviar: turma.alunos.filter((a) => a.diasSemExportar > config.risco_dias_sem_exportar).length
  });
  el.innerHTML = `${cabeca}
    <nav class="atalhos" aria-label="Atalhos">${ATALHOS.map(([h, t]) => `<a class="botao" href="${h}">${t}</a>`).join('')}
      <button type="button" class="botao" id="abrir-resumo">Resumo da semana</button></nav>
    <div class="hoje-grade"><div>${htmlTurma(alunos)}${htmlPrecisam(alunos)}</div><div>${htmlRetomar(paraRetomar, titulos)}${htmlPendencias(lista)}</div></div>`;
  el.querySelector('#abrir-resumo').addEventListener('click', () => abrirResumo({ turmaNome: config.turma_nome, turma, retomar: paraRetomar, titulos, hojeDia: dia }));
  await montarFaixa(el.querySelector('#faixa'), aoReceber);
}
