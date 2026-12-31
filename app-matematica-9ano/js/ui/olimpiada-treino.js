// Olimpíadas (B2): treino de um tema (#/fazer-olimpiada/obmep/contagem), uma questão por vez, com correção na hora e solução
// comentada em passos. O simulado (#/fazer-olimpiada/obmep/simulado/1) está em olimpiada-simulado.js.
import { POR_RODADA, PROVAS } from '../motor/olimpiadas.js';
import { avaliarResposta } from '../motor/avaliar.js';
import { abrirTreino, obterOlimpiadas, responderTreino } from '../db/olimpiadas-repo.js';
import { corpoQuestao, ligarQuestao, marcarCorrecao } from './questao-ui.js';
import { botaoPassos, ligarPassos } from './passos.js';
import { htmlBotaoAviso } from './aviso-erro.js';
import { renderSimulado } from './olimpiada-simulado.js';
import { htmlSair } from './olimpiadas.js';
import { astronauta } from './contas.js';
import { NOME_DIFICULDADE } from './comum.js';
import { ICONES } from './icones.js';
import { tocarSe } from './som.js';
import { htmlFalha } from './estados.js';

function htmlTopo(prova, t) {
  const n = t.respostas.length;
  return `<div class="questao-topo">${htmlSair(prova)}
    <div class="pontos" aria-hidden="true">${t.ids.map((_, i) => `<span class="${i < n ? (t.respostas[i].certa ? 'certo' : 'errado') : i === n ? 'atual' : ''}"></span>`).join('')}</div></div>`;
}

function htmlSolucao(q, letra) {
  const certa = letra === q.correta, { motivo } = avaliarResposta(q, letra);
  return `<div class="feedback feedback--${certa ? 'acerto' : 'erro'}">
    <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${certa ? ICONES.certo : ICONES.errado}</span> <span class="feedback__texto">${certa ? 'Muito bem!' : `A resposta certa é ${q.correta}.`}</span></p>
    ${certa ? `<p>${q.explicacao_acerto}</p>` : `<p><b>Você marcou ${letra}.</b> ${motivo}</p><p>${q.explicacao_erro}</p>`}${botaoPassos(q)}${htmlBotaoAviso(q)}</div>`;
}

async function fim(container, p, tema, f, questoes) {
  const falta = f.doTema - f.certas, mais = Math.min(falta, POR_RODADA);
  container.innerHTML = `<div class="pilha tela-ceu" id="t-olimpiada-fim">${await astronauta(falta ? 'feliz' : 'pulando', 'contas-heroi')}
    <section class="card pilha centro"><p class="contas-placar">${f.acertos} de ${f.total}</p><h2>${falta ? tema.nome : `${tema.nome}: tema completo!`}</h2>
      <p>${falta ? `Você já acertou <b>${f.certas} de ${f.doTema}</b> questões deste tema.` : `Você já acertou as ${f.doTema} questões deste tema.`}</p>
      <span class="barra-progresso barra-progresso--dominio" role="img" aria-label="${f.certas} de ${f.doTema} certas"><span style="width:${Math.round((100 * f.certas) / f.doTema)}%"></span></span>
      ${f.moedas ? `<p class="suave">+${f.moedas} moedas</p>` : ''}</section>
    ${falta ? `<button type="button" class="botao" id="mais">Fazer mais ${mais}</button>` : ''}
    <a class="botao${falta ? ' botao--secundario' : ''}" href="#/olimpiadas/${p.id}">Voltar para a ${p.nome}</a></div>`;
  tocarSe(null, f.moedas ? 'moedas' : 'parte');
  container.querySelector('#mais')?.addEventListener('click', async (ev) => {
    ev.currentTarget.disabled = true;
    await questao(container, p, tema, await abrirTreino(p.id, tema.id), questoes);
    window.scrollTo(0, 0);
  });
}

async function questao(container, p, tema, t, questoes) {
  const q = questoes.find((x) => x.id === t.ids[t.respostas.length]);
  container.innerHTML = `<div class="pilha" id="t-fazer-olimpiada" data-questao="${q.id}">${htmlTopo(p.id, t)}
    <section class="card card--questao pilha" data-formato="multipla_escolha"><p class="pequeno suave olimpiada-meta">${tema.nome} · ${NOME_DIFICULDADE[q.dificuldade]}</p>${corpoQuestao(q)}</section>
    <div id="area-feedback" aria-live="polite"></div></div>`;
  ligarQuestao(container, q, async (letra) => {
    const r = await responderTreino(q, letra);
    if (!container.isConnected) return true; // saiu da tela enquanto gravava: a resposta já está guardada
    tocarSe(null, r.certa ? 'acerto' : 'erro');
    marcarCorrecao(container, q, letra, r.certa);
    container.querySelector('.pontos').children[r.treino.respostas.length - 1].setAttribute('class', r.certa ? 'certo' : 'errado');
    const area = container.querySelector('#area-feedback');
    area.innerHTML = `<div class="pilha gaveta">${htmlSolucao(q, letra)}<button type="button" class="botao" id="proxima">${r.treino.fim ? 'Ver o resultado' : 'Próxima questão'}</button></div>`;
    ligarPassos(area, q);
    const proxima = area.querySelector('#proxima');
    proxima.focus({ preventScroll: true });
    proxima.addEventListener('click', async () => {
      proxima.disabled = true;
      await (r.treino.fim ? fim(container, p, tema, r.treino.fim, questoes) : questao(container, p, tema, r.treino, questoes));
      window.scrollTo(0, 0);
    });
    return true;
  }, () => tocarSe(null, 'toque'));
}

export async function render(container, params, ctx) {
  const p = PROVAS[params[0]], tema = p?.temas.find((t) => t.id === params[1]);
  if (!p || (!tema && params[1] !== 'simulado')) { ctx.navegar('olimpiadas'); return; } // endereço errado
  const { questoes } = await obterOlimpiadas();
  if (!questoes.length) { container.innerHTML = htmlFalha(); return; }
  if (tema) await questao(container, p, tema, await abrirTreino(p.id, tema.id), questoes);
  else await renderSimulado(container, p, params[2] === '2' ? 2 : 1, params[3] === 'fim', questoes, ctx);
}
