// Aba Atividades: escolher um tema (ou todos misturados) e responder a sequência de questões.
// #atividades mostra o menu; #atividades-regra (juros, prob, todos) começa a sequência.

import { TEMAS } from '../dados/conteudo.js';
import { QUESTOES } from '../dados/questoes.js';
import { embaralhar } from '../motor/util.js';
import { montarQuestao } from './questao-tela.js';
import { esc, lerRecorde, salvarRecorde } from './comum.js';

const TODOS = { id: 'todos', cor: 'var(--noite)', titulo: 'Todos os temas misturados', resumo: '12 questões sorteadas dos três temas.' };
const QTD_MISTURADO = 12;

function recordeTexto(id, total) {
  const r = lerRecorde(`atividade-${id}`);
  return r == null ? 'Ainda não feito neste aparelho.' : `Melhor resultado: ${r} de ${total}.`;
}

function menu(el) {
  const opcoes = [...TEMAS, TODOS];
  el.innerHTML = `
    <h1>Atividades</h1>
    <p class="suave">Escolha um tema. Depois de cada resposta aparece a explicação.</p>
    <div class="grade grade--2">
      ${opcoes.map((t) => {
        const total = t.id === 'todos' ? QTD_MISTURADO : QUESTOES.filter((q) => q.tema === t.id).length;
        return `<section class="cartao escolha" style="--c:${t.cor}">
          <strong>${esc(t.titulo)}</strong>
          <p class="suave">${t.id === 'todos' ? esc(t.resumo) : `${total} questões.`} ${esc(recordeTexto(t.id, total))}</p>
          <a class="botao botao--primario" href="#atividades-${t.id}">Começar</a>
        </section>`;
      }).join('')}
    </div>`;
}

function sequencia(el, id) {
  const tema = [...TEMAS, TODOS].find((t) => t.id === id);
  const lista = id === 'todos'
    ? embaralhar(QUESTOES).slice(0, QTD_MISTURADO)
    : embaralhar(QUESTOES.filter((q) => q.tema === id));
  let atual = 0;
  let acertos = 0;

  el.innerHTML = `
    <h1>${esc(tema.titulo)}</h1>
    <div class="progresso"><span data-p="num"></span><span data-p="acertos"></span></div>
    <span class="barra"><span data-p="barra"></span></span>
    <section class="cartao" data-p="questao"></section>
    <div class="barra-acao"><a class="botao" href="#atividades">Voltar às atividades</a></div>`;
  const caixa = el.querySelector('[data-p="questao"]');

  function atualizarTopo() {
    el.querySelector('[data-p="num"]').textContent = `Questão ${Math.min(atual + 1, lista.length)} de ${lista.length}`;
    el.querySelector('[data-p="acertos"]').textContent = `Acertos: ${acertos}`;
    el.querySelector('[data-p="barra"]').style.width = `${(atual / lista.length) * 100}%`;
  }

  function mostrar() {
    atualizarTopo();
    el.style.setProperty('--c', TEMAS.find((t) => t.id === lista[atual].tema).cor);
    montarQuestao(caixa, lista[atual], (acertou) => {
      if (acertou) acertos++;
      atual++;
      atualizarTopo();
      const prox = document.createElement('div');
      prox.className = 'barra-acao';
      prox.innerHTML = `<button class="botao botao--primario" type="button">${atual < lista.length ? 'Próxima questão' : 'Ver resultado'}</button>`;
      prox.firstChild.addEventListener('click', () => (atual < lista.length ? mostrar() : final()));
      caixa.append(prox);
      prox.firstChild.focus();
    });
    caixa.querySelector('.opcao, input, select')?.focus();
  }

  function final() {
    const recorde = salvarRecorde(`atividade-${id}`, acertos);
    const pct = Math.round((acertos / lista.length) * 100);
    const frase = pct >= 80 ? 'Excelente! Você domina este assunto.'
      : pct >= 50 ? 'Bom trabalho! Revise as explicações das questões que errou.'
        : 'Vale a pena reler o conteúdo e tentar de novo.';
    el.style.setProperty('--c', tema.cor);
    caixa.classList.add('resultado');
    caixa.innerHTML = `
      <svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
      <h2>Resultado</h2>
      <p class="placar">${acertos} de ${lista.length}</p>
      <p>${frase}${recorde ? ' Novo recorde neste aparelho!' : ''}</p>
      <div class="barra-acao">
        <a class="botao botao--primario" href="#atividades-${id}" data-acao="repetir">Fazer de novo</a>
        ${id !== 'todos' ? `<a class="botao" href="#conteudo-${id}">Rever o conteúdo</a>` : ''}
      </div>`;
    caixa.querySelector('[data-acao="repetir"]').addEventListener('click', (e) => { e.preventDefault(); sequencia(el, id); });
  }

  mostrar();
}

export function renderizar(el, [id]) {
  if (id && (id === 'todos' || TEMAS.some((t) => t.id === id))) sequencia(el, id);
  else menu(el);
}
