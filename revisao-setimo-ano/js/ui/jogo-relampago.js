// Desafio relâmpago: 60 segundos de perguntas geradas na hora. Acerto vale 1 ponto; erro tira 3 segundos.
// iniciar(el) devolve a função de limpeza que para o relógio ao trocar de aba.

import { gerarDesafio } from '../motor/gerador.js';
import { esc, lerRecorde, salvarRecorde } from './comum.js';

const DURACAO = 60;
const PENALIDADE = 3;

export function iniciar(el) {
  let relogio = null;
  let pausa = null;
  const parar = () => { clearInterval(relogio); clearTimeout(pausa); };

  function abertura() {
    parar();
    const r = lerRecorde('relampago');
    el.innerHTML = `
      <h1>Desafio relâmpago</h1>
      <section class="cartao">
        <p>Você tem <strong>${DURACAO} segundos</strong>. Cada acerto vale 1 ponto. Cada erro tira <strong>${PENALIDADE} segundos</strong> do relógio, e a Clau mostra a conta certa com o relógio parado.</p>
        <p class="suave">Tenha papel e lápis por perto. ${r == null ? '' : `Recorde neste aparelho: ${r} acertos.`}</p>
        <div class="barra-acao"><button class="botao botao--primario" type="button" data-acao="comecar">Começar</button>
          <a class="botao" href="#jogos">Voltar aos jogos</a></div>
      </section>`;
    el.querySelector('[data-acao="comecar"]').addEventListener('click', jogar);
  }

  function jogar() {
    let restante = DURACAO;
    let pontos = 0;
    let erros = 0;
    el.innerHTML = `
      <h1>Desafio relâmpago</h1>
      <div class="placar-jogo"><span class="relogio" data-p="relogio" role="timer">${DURACAO}s</span>
        <span data-p="pontos">Acertos: 0</span></div>
      <section class="cartao relampago" data-p="caixa"></section>`;
    const caixa = el.querySelector('[data-p="caixa"]');
    const elRelogio = el.querySelector('[data-p="relogio"]');

    const mostrarTempo = () => {
      elRelogio.textContent = `${Math.max(restante, 0)}s`;
      elRelogio.classList.toggle('relogio--fim', restante <= 10);
    };

    function pergunta() {
      const d = gerarDesafio();
      caixa.innerHTML = `
        <span class="tipo">${esc(d.tema)}</span>
        <p class="enunciado">${esc(d.texto)}</p>
        <div class="opcoes">${d.opcoes.map((o) => `<button class="botao opcao" type="button" data-valor="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      caixa.querySelectorAll('.opcao').forEach((b) => b.addEventListener('click', () => {
        caixa.querySelectorAll('.opcao').forEach((o) => {
          o.disabled = true;
          if (o.dataset.valor === d.correta) o.classList.add('opcao--certa');
        });
        if (b.dataset.valor === d.correta) {
          pontos++;
          el.querySelector('[data-p="pontos"]').textContent = `Acertos: ${pontos}`;
          pausa = setTimeout(() => (restante > 0 ? pergunta() : fim()), 400);
        } else {
          erros++;
          b.classList.add('opcao--errada');
          restante -= PENALIDADE;
          mostrarTempo();
          // Relógio parado enquanto o aluno lê a explicação (a penalidade já foi descontada).
          clearInterval(relogio);
          caixa.insertAdjacentHTML('beforeend', `
            <div class="retorno retorno--errado"><svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
              <div><strong>Menos ${PENALIDADE} segundos. Veja a conta:</strong><p>${esc(d.explicacao)}</p></div></div>
            <div class="barra-acao"><button class="botao botao--primario" type="button" data-acao="seguir">Continuar</button></div>`);
          const seguir = caixa.querySelector('[data-acao="seguir"]');
          seguir.focus();
          seguir.addEventListener('click', () => { if (restante > 0) { ligarRelogio(); pergunta(); } else fim(); });
        }
      }));
    }

    function fim() {
      parar();
      const novo = salvarRecorde('relampago', pontos);
      el.innerHTML = `
        <h1>Desafio relâmpago</h1>
        <section class="cartao resultado">
          <svg class="clau" viewBox="0 0 120 120" aria-hidden="true"><use href="#clau"/></svg>
          <h2>Tempo esgotado!</h2>
          <p class="placar">${pontos} acertos</p>
          <p>${erros === 0 ? 'Nenhum erro!' : `Erros: ${erros}.`} ${novo ? 'Novo recorde neste aparelho!' : ''}</p>
          <div class="barra-acao"><button class="botao botao--primario" type="button" data-acao="denovo">Jogar de novo</button>
            <a class="botao" href="#jogos">Voltar aos jogos</a></div>
        </section>`;
      el.querySelector('[data-acao="denovo"]').addEventListener('click', jogar);
    }

    function ligarRelogio() {
      relogio = setInterval(() => {
        restante--;
        mostrarTempo();
        if (restante <= 0) fim();
      }, 1000);
    }
    ligarRelogio();
    pergunta();
  }

  abertura();
  return parar;
}
