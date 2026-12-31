// Fluxo da sessão (missão, treino, desafio, diagnóstica e simulados): mostra a questão, corrige na hora (menos na
// diagnóstica e nos simulados, que só mostram o resultado no fim) e salva a cada resposta. Se o navegador fechar, a sessão continua de onde parou (sessao_atual).

import * as sessoes from '../motor/sessao.js';
import { concluirSessao } from '../motor/sessao-fim.js';
import { enviarDepois } from '../nuvem/envio.js';
import { listarHabilidades } from '../db/hab-repo.js';
import { NOME_DIFICULDADE, toast, esc } from './comum.js';
import { tocarSe } from './som.js';
import { precisaAntes, telaAntes, ligarAntes } from './antes-missao.js';
import { corpoQuestao, ligarQuestao, marcarCorrecao, htmlFeedback } from './questao-ui.js';
import { htmlFalaCorrecao } from './mascote-fala.js';
import { lerSozinhoSeLigado } from './voz.js';
import { dicaPermitida, alternativasRiscadas, totalDicas } from '../motor/loja.js';
import { lojaDoDia, usarDica } from '../db/loja-repo.js';
import { ICONES } from './icones.js';
import { marcaDoPonto } from './questao-visuais.js';
import { visualAtual } from './visual.js';
import { permiteNovaTentativa, htmlPista, travarSemRevelar, ligarPista, reabrirQuestao } from './nova-tentativa.js';
import { avaliarResposta } from '../motor/avaliar.js';
import { podeRever, botaoAnterior, ligarAnterior } from './rever-anterior.js';
import { ligarPassos } from './passos.js';
import { ligarReveja } from './reveja.js';
import { ehRelampago, precisaPronto, telaPronto, ligarPronto, htmlRelogio, ligarRelogio, pararRelogio } from './relogio.js';

const TITULO = { missao: 'Missão do dia', treino: 'Treino livre', desafio: 'Desafio diário', diagnostica: 'Diagnóstica',
  mini_simulado: 'Mini-simulado', simulado_codigo: 'Simulado', chefao: 'Chefão do bimestre', desafio_bimestre: 'Desafio do bimestre', ferias: 'Missão de férias', revisao: 'Revisão com código' };
const ORIGEM = { missao: 'Prática', revisao: 'Revisão', reforco: 'Reforço', treino: 'Treino', desafio: 'Desafio', diagnostica: 'Diagnóstica', simulado: 'Simulado', chefao: 'Chefão' };

const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
const TRACOS = { facil: 1, media: 2, dificil: 3 };

// Acertos seguidos até a última resposta (o "plim" sobe meio tom a cada um).
function acertosSeguidos(itens) {
  let n = 0;
  for (let i = itens.length - 1; i >= 0 && itens[i].correta; i--) n++;
  return n;
}

// Dificuldade como 1, 2 ou 3 traços (a palavra fica para leitor de tela); some nas provas.
function iconeDificuldade(q) {
  const n = TRACOS[q.dificuldade];
  if (!n) return '';
  const rotulo = `Dificuldade: ${NOME_DIFICULDADE[q.dificuldade].toLowerCase()}`;
  return `<span class="dif" role="img" aria-label="${rotulo}" title="${rotulo}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
}

// F7.2: a partir de 3 acertos seguidos, um contador na rodada (nunca nas provas).
const seguidosHtml = (sessao, prova) => (!prova && acertosSeguidos(sessao.itens) >= 3
  ? `<span class="seguidos">${acertosSeguidos(sessao.itens)} seguidos!</span> ` : '');

function pontos(sessao) {
  const visual = visualAtual();
  const html = sessao.plano.map((_, i) => {
    const item = sessao.itens[i];
    const classe = item ? (sessoes.semCorrecao(sessao) ? 'feito' : item.correta ? 'certo' : 'errado')
      : i === sessao.itens.length ? 'atual' : '';
    return `<span class="${classe}">${marcaDoPonto(visual, classe)}</span>`;
  }).join('');
  return `<div class="pontos" aria-hidden="true">${html}</div>`;
}

function telaQuestao(sessao, questao, titulos) {
  const item = sessao.corrente;
  const prova = sessoes.semCorrecao(sessao); // modo prova (V6.10): sóbrio, sem brilho nem correção na hora
  const dif = prova ? '' : iconeDificuldade(questao);
  return `
    <div class="pilha${prova ? ' modo-prova' : ''}">
      <div class="questao-topo">
        <a class="questao-topo__sair" href="#/home" id="sair" aria-label="Sair e continuar depois" title="Sair e continuar depois">${X}</a>
        ${ehRelampago(sessao) ? '' : pontos(sessao)}
      </div>
      ${sessao.tipo === 'desafio_bimestre' ? `<p class="desafio-selo"><span>Desafio · tentativa ${sessao.tentativa} de 3</span> No desafio, você vê os acertos só no fim.</p>` : ''}
      ${ehRelampago(sessao) ? htmlRelogio(sessao) : ''}
      ${podeRever(sessao) ? `<div class="linha">${botaoAnterior()}</div>` : ''}
      <div class="linha linha--entre pequeno suave questao-meta">
        <span class="questao-hab"><span class="questao-hab__txt">${sessao.tipo === 'revisao' ? 'Revisão' : ORIGEM[item.origem] || 'Prática'} · ${esc(titulos.get(item.habilidade) || item.habilidade)}</span> ${dif}</span>
        ${seguidosHtml(sessao, prova)}<span class="nowrap">Questão ${sessao.itens.length + 1}${ehRelampago(sessao) ? '' : ` de ${sessao.plano.length}`}</span>
      </div>
      <section class="card card--questao pilha" data-formato="${questao.tipo}">${corpoQuestao(questao)}</section>
      <div id="area-feedback" aria-live="polite"></div>
    </div>`;
}

// Dica grátis do dia ou comprada na Loja (V6.7, F3.5): só em questão difícil de múltipla escolha, fora de prova; risca erradas até sobrarem 3.
async function oferecerDica(container, sessao, questao) {
  const loja = await lojaDoDia();
  if (sessoes.semCorrecao(sessao) || !dicaPermitida(questao, sessao.tipo, loja)) return;
  const cartao = container.querySelector('.card--questao');
  cartao.insertAdjacentHTML('beforeend', `<button class="botao botao--fantasma botao--compacto botao-dica" id="usar-dica">
    <span aria-hidden="true">${ICONES.dica || ''}</span> Usar uma dica (você tem ${totalDicas(loja)})</button>`);
  const botao = cartao.querySelector('#usar-dica');
  botao.addEventListener('click', async () => {
    alternativasRiscadas(questao).forEach((letra) => {
      const alvo = cartao.querySelector(`.alternativa[data-valor="${letra}"]`);
      if (alvo) { alvo.disabled = true; alvo.classList.add('alternativa--riscada'); }
    });
    botao.remove();
    await usarDica(questao.id);
  });
}

async function finalizar(sessao, navegar) {
  await concluirSessao(sessao);
  enviarDepois(); // nuvem: só se o celular estiver ligado ao professor
  navegar('resultado');
}

// Acabou o tempo do relâmpago: vale o que já foi respondido; a questão aberta fica de fora.
async function fimDoTempo(navegar) {
  const s = await sessoes.sessaoEmAndamento();
  if (s) await finalizar({ ...s, corrente: null }, navegar);
}

export async function render(container, params, { navegar }) {
  const sessao = await sessoes.sessaoEmAndamento();
  if (!sessao) return navegar('home');
  if (sessoes.sessaoTerminada(sessao)) return finalizar(sessao, navegar);
  const questao = await sessoes.questaoCorrente(sessao);
  if (!questao) return finalizar(sessao, navegar);
  const titulos = new Map((await listarHabilidades()).map((h) => [h.codigo, h.titulo]));
  if (container.isConnected === false) return; // o aluno já saiu daqui
  document.getElementById('titulo-pagina').textContent = (sessao.refazer ? 'Refazer os erros' : sessao.relampago ? 'Treino relâmpago' : sessao.extra ? 'Missão extra' : TITULO[sessao.tipo]) || 'Prática';
  if (precisaAntes(sessao)) {
    container.innerHTML = telaAntes(sessao, titulos);
    ligarAntes(container, sessao, () => render(container, params, { navegar }));
    return;
  }
  if (precisaPronto(sessao)) {
    container.innerHTML = telaPronto();
    ligarPronto(container, sessao, () => render(container, params, { navegar }));
    return;
  }
  container.innerHTML = telaQuestao(sessao, questao, titulos);
  if (ehRelampago(sessao)) ligarRelogio(container, sessao, () => fimDoTempo(navegar));
  const area = container.querySelector('#area-feedback');
  await oferecerDica(container, sessao, questao);
  if (container.isConnected === false) return;
  ligarAnterior(container, sessao);
  if (!sessoes.semCorrecao(sessao)) lerSozinhoSeLigado(container); // F2.1: nunca lê sozinho no simulado nem na diagnóstica

  ligarQuestao(container, questao, async (bruto) => {
    const r = await sessoes.responder(sessao, bruto);
    if (!r) {
      toast('Digite um número, por exemplo 3/4 ou 0,75.');
      return false;
    }
    const terminou = sessoes.sessaoTerminada(r.sessao);
    if (sessoes.semCorrecao(sessao)) { // sem correção na hora: só registra e segue
      if (ehRelampago(sessao)) await pararRelogio();
      if (terminou) await finalizar(r.sessao, navegar); else render(container, params, { navegar });
      return true;
    }
    container.querySelector('#usar-dica')?.remove();
    const mostrar = async (bruto2, rr) => {
      marcarCorrecao(container, questao, bruto2, rr.correta, r.certa);
      const fala = await htmlFalaCorrecao(rr.correta, r.sessao.itens.length);
      area.innerHTML = htmlFeedback(questao, rr, bruto2, terminou, fala);
      ligarPassos(area, questao); // F10.2
      if (!rr.correta) ligarReveja(area, questao); // F4.1
      container.querySelector('#sair').classList.add('oculto');
      container.querySelector('#ver-anterior')?.parentElement.classList.add('oculto');
      const proxima = area.querySelector('#proxima');
      proxima.focus();
      proxima.scrollIntoView({ behavior: 'smooth', block: 'center' });
      proxima.addEventListener('click', async () => {
        proxima.disabled = true;
        if (terminou) await finalizar(r.sessao, navegar); else render(container, params, { navegar });
      });
    };
    tocarSe(sessao, r.correta ? 'acerto' : 'erro', acertosSeguidos(r.sessao.itens));
    if (!r.correta && permiteNovaTentativa(sessao, questao)) { // F3.4: pista e uma 2ª chance; o registro fica com a 1ª
      travarSemRevelar(container, bruto);
      area.innerHTML = htmlPista(r.motivo);
      container.querySelector('#sair').classList.add('oculto');
      container.querySelector('#ver-anterior')?.parentElement.classList.add('oculto');
      ligarPista(area, () => {
        reabrirQuestao(container, questao);
        area.innerHTML = '';
        ligarQuestao(container, questao, async (b2) => {
          const a2 = avaliarResposta(questao, b2);
          if (!a2.lida) { toast('Digite um número, por exemplo 3/4 ou 0,75.'); return false; }
          tocarSe(sessao, a2.correta ? 'acerto' : 'erro', 0);
          mostrar(b2, { ...r, correta: a2.correta, motivo: a2.motivo, segunda: a2.correta });
          return true;
        }, () => tocarSe(sessao, 'toque'));
      }, () => mostrar(bruto, r));
      return true;
    }
    mostrar(bruto, r);
    return true;
  }, () => tocarSe(sessao, 'toque'));
}
