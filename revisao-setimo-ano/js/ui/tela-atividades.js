// Aba Atividades: escolher um tema (ou todos misturados) e o nível, e responder uma rodada de questões sorteadas.
// #atividades mostra o menu; #atividades-regra-2 (tema regra, juros, prob ou todos; nível 1, 2, 3 ou 0 = todos) começa a rodada.

import { TEMAS } from '../dados/conteudo.js';
import { QUESTOES } from '../dados/questoes.js';
import { embaralhar } from '../motor/util.js';
import { montarQuestao } from './questao-tela.js';
import { esc, lerRecorde, salvarRecorde } from './comum.js';

const TODOS = { id: 'todos', cor: 'var(--noite)', titulo: 'Todos os temas misturados', resumo: 'Questões sorteadas dos três temas.' };
const QTD_RODADA = 10;
const NIVEIS = [[1, 'Nível 1'], [2, 'Nível 2'], [3, 'Nível 3'], [0, 'Misturado']];
const NOME_NIVEL = { 0: 'todos os níveis', 1: 'nível 1 (básico)', 2: 'nível 2 (médio)', 3: 'nível 3 (desafio)' };

const daRodada = (id, nivel) => QUESTOES.filter((q) => (id === 'todos' || q.tema === id) && (!nivel || q.nivel === nivel));

function recordes(id) {
  const feitos = NIVEIS.map(([n, nome]) => [nome, lerRecorde(`atividade-${id}-${n}`)]).filter(([, r]) => r != null);
  return feitos.length ? `Recordes: ${feitos.map(([nome, r]) => `${nome}, ${r} de ${QTD_RODADA}`).join('; ')}.` : 'Ainda não feito neste aparelho.';
}

function menu(el) {
  const opcoes = [...TEMAS, TODOS];
  el.innerHTML = `
    <h1>Atividades</h1>
    <p class="suave">Escolha um tema e um nível: 1 é o básico, 2 é o médio e 3 é o desafio. Cada rodada sorteia ${QTD_RODADA} questões, e depois de cada resposta aparece a explicação.</p>
    <div class="grade grade--2">
      ${opcoes.map((t) => {
        const total = daRodada(t.id, 0).length;
        return `<section class="cartao escolha" style="--c:${t.cor}">
          <strong>${esc(t.titulo)}</strong>
          <p class="suave">${t.id === 'todos' ? esc(t.resumo) : `${total} questões.`} ${esc(recordes(t.id))}</p>
          <div class="niveis">${NIVEIS.map(([n, nome]) =>
            `<a class="botao${n === 1 ? ' botao--primario' : ''}" href="#atividades-${t.id}-${n}">${nome}</a>`).join('')}</div>
        </section>`;
      }).join('')}
    </div>`;
}

function sequencia(el, id, nivel) {
  const tema = [...TEMAS, TODOS].find((t) => t.id === id);
  const lista = embaralhar(daRodada(id, nivel)).slice(0, QTD_RODADA);
  let atual = 0;
  let acertos = 0;

  el.innerHTML = `
    <h1>${esc(tema.titulo)}</h1>
    <p class="suave">Rodada de ${lista.length} questões, ${NOME_NIVEL[nivel]}.</p>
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
    const recorde = salvarRecorde(`atividade-${id}-${nivel}`, acertos);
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
        <a class="botao botao--primario" href="#atividades-${id}-${nivel}" data-acao="repetir">Nova rodada</a>
        ${nivel && nivel < 3 ? `<a class="botao" href="#atividades-${id}-${nivel + 1}">Subir para o nível ${nivel + 1}</a>` : ''}
        ${id !== 'todos' ? `<a class="botao" href="#conteudo-${id}">Rever o conteúdo</a>` : ''}
      </div>`;
    caixa.querySelector('[data-acao="repetir"]').addEventListener('click', (e) => { e.preventDefault(); sequencia(el, id, nivel); });
  }

  mostrar();
}

export function renderizar(el, [id, n]) {
  const nivel = [1, 2, 3].includes(Number(n)) ? Number(n) : 0;
  if (id && (id === 'todos' || TEMAS.some((t) => t.id === id))) sequencia(el, id, nivel);
  else menu(el);
}
