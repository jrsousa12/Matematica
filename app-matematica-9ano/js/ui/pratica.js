// Fluxo da sessão (missão, treino, desafio, diagnóstica e simulados): mostra a questão, corrige na hora (menos na
// diagnóstica e nos simulados, que só mostram o resultado no fim) e salva a cada resposta. Se o navegador fechar, a sessão continua de onde parou (sessao_atual).

import * as sessoes from '../motor/sessao.js';
import { concluirSessao } from '../motor/sessao-fim.js';
import { listarHabilidades } from '../db/hab-repo.js';
import { NOME_DIFICULDADE, toast, esc } from './comum.js';
import { corpoQuestao, ligarQuestao, marcarCorrecao, htmlFeedback } from './questao-ui.js';

const TITULO = { missao: 'Missão do dia', treino: 'Treino livre', desafio: 'Desafio diário', diagnostica: 'Diagnóstica',
  mini_simulado: 'Mini-simulado', simulado_codigo: 'Simulado' };
const ORIGEM = { missao: 'Prática', revisao: 'Revisão', reforco: 'Reforço', treino: 'Treino', desafio: 'Desafio', diagnostica: 'Diagnóstica', simulado: 'Simulado' };

function pontos(sessao) {
  const html = sessao.plano.map((_, i) => {
    const item = sessao.itens[i];
    const classe = item ? (sessoes.semCorrecao(sessao) ? 'feito' : item.correta ? 'certo' : 'errado')
      : i === sessao.itens.length ? 'atual' : '';
    return `<span class="${classe}"></span>`;
  }).join('');
  return `<div class="pontos" aria-hidden="true">${html}</div>`;
}

function telaQuestao(sessao, questao, titulos) {
  const item = sessao.corrente;
  const dif = sessoes.semCorrecao(sessao) ? '' : ` · ${NOME_DIFICULDADE[questao.dificuldade] || ''}`;
  return `
    <div class="pilha">
      ${pontos(sessao)}
      <div class="linha linha--entre pequeno suave">
        <span>${ORIGEM[item.origem] || 'Prática'} · ${esc(titulos.get(item.habilidade) || item.habilidade)}${dif}</span>
        <span class="nowrap">Questão ${sessao.itens.length + 1} de ${sessao.plano.length}</span>
      </div>
      <section class="card card--questao pilha" data-formato="${questao.tipo}">${corpoQuestao(questao)}</section>
      <div id="area-feedback" aria-live="polite"></div>
      <a class="botao botao--fantasma" href="#/home" id="sair">Sair e continuar depois</a>
    </div>`;
}

async function finalizar(sessao, navegar) {
  await concluirSessao(sessao);
  navegar('resultado');
}

export async function render(container, params, { navegar }) {
  const sessao = await sessoes.sessaoEmAndamento();
  if (!sessao) return navegar('home');
  if (sessoes.sessaoTerminada(sessao)) return finalizar(sessao, navegar);
  const questao = await sessoes.questaoCorrente(sessao);
  if (!questao) return finalizar(sessao, navegar);
  const titulos = new Map((await listarHabilidades()).map((h) => [h.codigo, h.titulo]));
  document.getElementById('titulo-pagina').textContent = TITULO[sessao.tipo] || 'Prática';
  container.innerHTML = telaQuestao(sessao, questao, titulos);
  const area = container.querySelector('#area-feedback');

  ligarQuestao(container, questao, async (bruto) => {
    const r = await sessoes.responder(sessao, bruto);
    if (!r) {
      toast('Digite um número, por exemplo 3/4 ou 0,75.');
      return false;
    }
    const terminou = sessoes.sessaoTerminada(r.sessao);
    if (sessoes.semCorrecao(sessao)) { // sem correção na hora: só registra e segue
      if (terminou) await finalizar(r.sessao, navegar); else render(container, params, { navegar });
      return true;
    }
    marcarCorrecao(container, questao, bruto, r.correta, r.certa);
    area.innerHTML = htmlFeedback(questao, r, bruto, terminou);
    container.querySelector('#sair').classList.add('oculto');
    const proxima = area.querySelector('#proxima');
    proxima.focus();
    proxima.scrollIntoView({ behavior: 'smooth', block: 'center' });
    proxima.addEventListener('click', async () => {
      proxima.disabled = true;
      if (terminou) await finalizar(r.sessao, navegar); else render(container, params, { navegar });
    });
    return true;
  });
}
