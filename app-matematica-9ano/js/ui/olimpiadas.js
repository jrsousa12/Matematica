// Olimpíadas (B2): #/olimpiadas escolhe a prova; #/olimpiadas/obmep mostra a trilha (treino por tema e simulados).
// As questões ficam em olimpiada-treino.js e olimpiada-simulado.js.
import { CADERNOS, POR_SIMULADO, PROVAS, doSimulado, doTema, quantasCertas, textoDuracao } from '../motor/olimpiadas.js';
import { obterOlimpiadas } from '../db/olimpiadas-repo.js';
import { astronauta } from './contas.js';
import { bloco } from './blocos-aba.js';
import { htmlFalha } from './estados.js';

const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
export const htmlSair = (prova) => `<a class="questao-topo__sair" id="sair" href="#/olimpiadas/${prova}" aria-label="Sair e continuar depois" title="Sair e continuar depois">${X}</a>`;

const barra = (feitas, total) => `<span class="barra-progresso barra-progresso--dominio" aria-hidden="true"><span style="width:${Math.round(feitas / total * 100)}%"></span></span>`;

async function escolher(container, { questoes, estado }) {
  const cartoes = Object.values(PROVAS).map((p) => {
    const l = questoes.filter((q) => q.prova === p.id), certas = quantasCertas(l, estado.certas);
    return bloco({ href: `#/olimpiadas/${p.id}`, icone: p.id, titulo: p.nome, texto: `${p.sobre} ${certas ? `Você já acertou ${certas} de ${l.length}.` : `${l.length} questões.`}`, id: `prova-${p.id}` });
  }).join('');
  container.innerHTML = `<div class="pilha aba-blocos" id="t-olimpiadas">
    <section class="card contas-fala">${await astronauta('apontando', '')}<p><b>Quer um desafio diferente?</b><br>Aqui você treina para duas olimpíadas. É opcional e não vale nota.</p></section>${cartoes}</div>`;
}

function htmlTema(p, t, questoes, certas) {
  const l = doTema(questoes, p.id, t.id), n = quantasCertas(l, certas);
  return `<li><a class="card olimpiada-tema" href="#/fazer-olimpiada/${p.id}/${t.id}" data-tema="${t.id}"><span class="olimpiada-tema__nome">${t.nome}</span>
    <span class="pequeno suave">${n === l.length ? 'Completo' : `${n} de ${l.length} certas`}</span>${barra(n, l.length)}</a></li>`;
}

function htmlSimulado(p, c, questoes, s) {
  const maximo = doSimulado(questoes, p.id, c).reduce((t, q) => t + p.pontos[q.dificuldade], 0);
  const feito = s?.melhor != null; // sem "ultimo" quando foi feito em outro celular
  const feitas = Object.keys(s?.aberto?.respostas ?? {}).length;
  const texto = s?.aberto ? `No meio: ${feitas} de ${POR_SIMULADO} respondidas.` : feito ? `Melhor resultado: ${s.melhor} de ${maximo} pontos.` : 'Ainda não feito.';
  return `<section class="card pilha-sm" data-simulado="${c}"><h3>Simulado ${c}</h3><p class="pequeno suave">${texto}</p>
    <a class="botao ${feito && !s.aberto ? 'botao--secundario' : ''}" href="#/fazer-olimpiada/${p.id}/simulado/${c}">${s?.aberto ? 'Continuar' : feito ? 'Fazer de novo' : 'Começar'}</a>
    ${s?.ultimo ? `<a class="botao botao--fantasma" href="#/fazer-olimpiada/${p.id}/simulado/${c}/fim">Ver o último resultado</a>` : ''}</section>`;
}

const comoVale = (p) => (p.pontos.facil === p.pontos.dificil ? 'Cada questão vale 1 ponto.' : `As fáceis valem ${p.pontos.facil} pontos, as médias, ${p.pontos.media} e as difíceis, ${p.pontos.dificil}.`);

function trilha(container, p, { questoes, estado }) {
  container.innerHTML = `<div class="pilha" id="t-olimpiada" data-prova="${p.id}">
    <section class="card pilha-sm"><h2>${p.nome}</h2><p>${p.completo}.</p>
      <p class="pequeno suave">No 9º ano, a prova é a do nível 2: ${POR_SIMULADO} questões de A a E, em ${textoDuracao(p.minutos)}. A inscrição é feita pela escola.</p></section>
    <h2 class="titulo-secao">Treino por tema</h2>
    <ul class="olimpiada-temas">${p.temas.map((t) => htmlTema(p, t, questoes, estado.certas)).join('')}</ul>
    <h2 class="titulo-secao">Simulado</h2>
    <section class="card"><p class="pequeno">Como na prova: ${textoDuracao(p.minutos)} de relógio e correção só no fim. ${comoVale(p)} Errar não desconta. As questões dele também aparecem no treino: para se testar de verdade, faça antes de treinar.</p></section>
    <div class="olimpiada-simulados">${CADERNOS.map((c) => htmlSimulado(p, c, questoes, estado.simulados[`${p.id}:${c}`])).join('')}</div>
    <p class="pequeno centro">Questões feitas para este app, no estilo da prova.</p>
    <a class="botao botao--secundario" href="https://${p.site}" target="_blank" rel="noopener noreferrer">Site oficial: ${p.site}</a></div>`;
}

export async function render(container, params) {
  const dados = await obterOlimpiadas();
  if (!dados.questoes.length) { container.innerHTML = htmlFalha(); return; }
  if (PROVAS[params[0]]) trilha(container, PROVAS[params[0]], dados);
  else await escolher(container, dados);
}
