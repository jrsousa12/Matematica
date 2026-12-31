// Olimpíadas (B2): simulado no formato da prova. Relógio, vai e volta entre as questões, troca de resposta e correção só no
// fim (#/fazer-olimpiada/obmep/simulado/1/fim). O relógio só anda com a tela aberta e o tempo usado fica guardado.
import { corrigirSimulado, doSimulado, textoRelogio } from '../motor/olimpiadas.js';
import { abrirSimulado, entregarSimulado, guardarSimulado, obterOlimpiadas } from '../db/olimpiadas-repo.js';
import { corpoQuestao, enunciadoQuestao, ligarQuestao } from './questao-ui.js';
import { botaoPassos, ligarPassos } from './passos.js';
import { astronauta } from './contas.js';
import { abrirModal, plural, toast } from './comum.js';
import { tocarSe } from './som.js';
import { htmlSair } from './olimpiadas.js';

const GUARDAR_A_CADA = 5000, PULO_MAXIMO = 2000; // celular que dormiu não gasta o tempo da prova

export async function renderSimulado(container, p, caderno, noFim, questoes, ctx) {
  const lista = doSimulado(questoes, p.id, caderno);
  if (noFim) { await resultado(container, p, caderno, lista, ctx); return; }
  const s = await abrirSimulado(p.id, caderno), total = p.minutos * 60000;
  let entregando = false;

  container.innerHTML = `<div class="pilha modo-prova" id="t-simulado-olimpiada"><div class="questao-topo">
      ${htmlSair(p.id)}
      <p class="olimpiada-relogio" role="timer" aria-label="Tempo que falta">${textoRelogio(total - s.usado)}</p>
      <button type="button" class="botao botao--secundario botao--compacto" id="entregar">Entregar</button></div>
    <div id="area-questao"></div>
    <div class="olimpiada-passar"><button type="button" class="botao botao--secundario" id="anterior">Anterior</button><button type="button" class="botao" id="seguinte">Próxima</button></div>
    <nav class="card pilha-sm" aria-label="Todas as questões"><p class="pequeno suave">Toque num número para ir até a questão. As pintadas já têm resposta.</p><div class="olimpiada-grade"></div></nav></div>`;
  const el = (x) => container.querySelector(x);

  const entregar = async () => {
    if (entregando) return;
    entregando = true;
    await guardarSimulado(p.id, caderno, { usado: s.usado });
    await entregarSimulado(p.id, caderno);
    // Troca a prova pelo resultado no histórico: o voltar do celular cai na trilha, e não numa prova nova com o relógio andando.
    if (container.isConnected) location.replace(`#/fazer-olimpiada/${p.id}/simulado/${caderno}/fim`);
  };

  const pintarGrade = () => { el('.olimpiada-grade').innerHTML = lista.map((q, i) => `<button type="button" data-ir="${i}" class="${s.respostas[q.id] ? 'tem-resposta' : ''}"${i === s.atual ? ' aria-current="step"' : ''} aria-label="Questão ${i + 1}, ${s.respostas[q.id] ? `marcada ${s.respostas[q.id]}` : 'em branco'}">${i + 1}</button>`).join(''); };
  const marcar = (letra) => container.querySelectorAll('.alternativa').forEach((b) => {
    b.classList.toggle('alternativa--marcada', b.dataset.valor === letra);
    b.setAttribute('aria-pressed', String(b.dataset.valor === letra));
  });
  function mostrar() {
    const q = lista[s.atual];
    el('#area-questao').innerHTML = `<section class="card card--questao pilha" data-formato="multipla_escolha" data-questao="${q.id}"><p class="pequeno suave olimpiada-meta">Questão ${s.atual + 1} de ${lista.length} · ${plural(p.pontos[q.dificuldade], 'ponto', 'pontos')}</p>${corpoQuestao(q)}</section>`;
    marcar(s.respostas[q.id]);
    ligarQuestao(el('#area-questao'), q, async (letra) => {
      s.respostas = { ...s.respostas, [q.id]: letra };
      marcar(letra); pintarGrade();
      await guardarSimulado(p.id, caderno, { respostas: s.respostas, usado: s.usado });
      return false; // até entregar, dá para trocar
    });
    el('#anterior').disabled = s.atual === 0;
    el('#seguinte').disabled = s.atual === lista.length - 1;
    pintarGrade();
  }
  const ir = (i) => { s.atual = i; mostrar(); guardarSimulado(p.id, caderno, { atual: i, usado: s.usado }).catch((e) => console.error(e)); window.scrollTo(0, 0); };

  el('#anterior').addEventListener('click', () => ir(s.atual - 1));
  el('#seguinte').addEventListener('click', () => ir(s.atual + 1));
  el('.olimpiada-grade').addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) ir(Number(b.dataset.ir)); });
  el('#entregar').addEventListener('click', () => {
    const brancas = lista.filter((q) => !s.respostas[q.id]).length;
    const m = abrirModal(`<h2>Entregar o simulado?</h2><p>${brancas ? `${plural(brancas, 'questão está', 'questões estão')} em branco. Errar não desconta: vale tentar.` : 'Todas as questões têm resposta.'}</p>
      <button type="button" class="botao" data-sim>Entregar</button><button type="button" class="botao botao--fantasma" data-nao>Voltar à prova</button>`);
    m.el.querySelector('[data-nao]').addEventListener('click', m.fechar);
    m.el.querySelector('[data-sim]').addEventListener('click', () => { m.fechar(); entregar(); });
  });

  let antes = performance.now(), guardado = s.usado;
  const tique = setInterval(() => {
    const agora = performance.now(), passou = Math.min(agora - antes, PULO_MAXIMO);
    antes = agora;
    if (!container.isConnected || entregando) { // saiu da tela: guarda o que faltava do tempo
      clearInterval(tique);
      guardarSimulado(p.id, caderno, { usado: s.usado }).catch((e) => console.error(e));
      return;
    }
    if (document.hidden) return;
    s.usado += passou;
    el('.olimpiada-relogio').textContent = textoRelogio(total - s.usado);
    if (s.usado >= total) { document.querySelector('.modal-fundo')?.remove(); toast('O tempo acabou. O simulado foi entregue.'); entregar(); return; }
    if (s.usado - guardado >= GUARDAR_A_CADA) { guardado = s.usado; guardarSimulado(p.id, caderno, { usado: s.usado }).catch((e) => console.error(e)); }
  }, 1000);
  mostrar();
}

const htmlTemas = (temas) => temas.map((t) => `<li><span>${t.nome}</span><b>${t.acertos} de ${t.total}</b><span class="barra-progresso barra-progresso--dominio" aria-hidden="true"><span style="width:${Math.round(t.acertos / t.total * 100)}%"></span></span></li>`).join('');

const textoLetra = (q, l) => `${l}) ${q.alternativas['ABCDE'.indexOf(l)]}`;

async function resultado(container, p, caderno, lista, ctx) {
  const { estado } = await obterOlimpiadas(), u = estado.simulados[`${p.id}:${caderno}`]?.ultimo;
  if (!u) { ctx.navegar(`olimpiadas/${p.id}`); return; } // endereço antigo
  const r = corrigirSimulado(lista, u.respostas), erradas = lista.filter((q) => u.respostas[q.id] !== q.correta);
  container.innerHTML = `<div class="pilha tela-ceu" id="t-simulado-olimpiada-fim">${await astronauta(r.acertos >= r.total / 2 ? 'pulando' : 'feliz', 'contas-heroi')}
    <section class="card pilha centro"><p class="contas-placar">${r.acertos} de ${r.total}</p><h2>${p.nome}, simulado ${caderno}</h2>
      <p>${p.id === 'olitef' ? `${r.pontos} de ${r.maximo} pontos. ` : ''}${r.emBranco ? `${plural(r.emBranco, 'questão ficou', 'questões ficaram')} em branco. ` : ''}Tempo usado: ${textoRelogio(u.usado)}.</p>${u.moedas ? `<p class="suave">+${u.moedas} moedas</p>` : ''}</section>
    <section class="card pilha-sm"><h2>Por tema</h2><ul class="olimpiada-notas">${htmlTemas(r.temas)}</ul></section>
    ${erradas.length ? `<h2 class="titulo-secao">Reveja as que faltaram</h2><ol class="pilha-sm lista-revisao">${erradas.map((q) => { const l = u.respostas[q.id]; return `<li class="card pilha-sm revisao-errada" data-rever="${q.id}">
      <p class="pequeno suave olimpiada-meta">Questão ${lista.indexOf(q) + 1}</p>${enunciadoQuestao(q)}
      <p class="pequeno"><b>Sua resposta:</b> ${l ? textoLetra(q, l) : 'em branco'}</p><p class="pequeno"><b>Resposta certa:</b> ${textoLetra(q, q.correta)}</p>
      <p class="pequeno">${l ? q.explicacao_alternativas[l] : q.explicacao_erro}</p>${botaoPassos(q)}</li>`; }).join('')}</ol>` : '<section class="card centro"><h2>Você acertou todas!</h2></section>'}
    <a class="botao" href="#/olimpiadas/${p.id}">Voltar para a ${p.nome}</a></div>`;
  erradas.forEach((q) => ligarPassos(container.querySelector(`[data-rever="${q.id}"]`), q));
  tocarSe(null, u.moedas ? 'moedas' : 'parte');
}
