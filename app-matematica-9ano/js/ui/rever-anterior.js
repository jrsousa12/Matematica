// F3.2: botão "Anterior" na missão e no treino. Abre, só para leitura, as questões já respondidas da rodada
// (enunciado, o que o aluno marcou, a resposta certa e a explicação). Não grava nada e nunca aparece nas provas.

import { obterQuestaoHab } from '../db/hab-repo.js';
import { semCorrecao } from '../motor/sessao.js';
import { respostaCerta, respostaDada } from '../motor/avaliar.js';
import { enunciadoQuestao } from './questao-ui.js';
import { botaoPassos, ligarPassos } from './passos.js';
import { esc } from './comum.js';

const SETA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const podeRever = (sessao) => !semCorrecao(sessao) && sessao.itens.length > 0;

export const botaoAnterior = () => `<button class="botao botao--fantasma botao--compacto" id="ver-anterior" type="button">${SETA} Anterior</button>`;

// Texto do que o aluno marcou (letra, V/F ou número digitado).
function textoMarcado(q, resposta) {
  if (q.tipo === 'verdadeiro_falso') return resposta === 'V' ? 'Verdadeiro' : 'Falso';
  if (q.tipo === 'analise_erro') return respostaDada(q, resposta);
  return esc(String(resposta ?? ''));
}

function painel(q, item, posicao, feitas, total) {
  const motivo = !item.correta && ['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo) && q.explicacao_alternativas?.[item.resposta]
    ? `<p class="pequeno"><strong>Por que a ${esc(item.resposta)} está errada:</strong> ${q.explicacao_alternativas[item.resposta]}</p>` : '';
  return `<section class="card pilha rever" aria-label="Questão já respondida">
    <p class="pequeno suave">Questão ${posicao} de ${total} (só leitura)</p>
    <section class="pilha" data-formato="${q.tipo}">${enunciadoQuestao(q)}</section>
    <div class="feedback ${item.correta ? 'feedback--acerto' : 'feedback--erro'}">
      <p><strong>Você marcou:</strong> ${textoMarcado(q, item.resposta)} (${item.correta ? 'certo' : 'errado'}).
        ${item.correta ? '' : `<strong>A certa é:</strong> ${esc(String(respostaCerta(q)))}.`}</p>
      ${motivo}
      <p class="pequeno">${item.correta ? q.explicacao_acerto : q.explicacao_erro}</p>
      ${botaoPassos(q)}
    </div>
    <div class="linha linha--entre">
      <button class="botao botao--fantasma botao--compacto" id="rever-antes" type="button" ${posicao === 1 ? 'disabled' : ''}>${SETA} Anterior</button>
      <button class="botao botao--fantasma botao--compacto" id="rever-depois" type="button" ${posicao === feitas ? 'disabled' : ''}>Seguinte</button>
    </div>
    <button class="botao" id="rever-voltar" type="button">Voltar à questão ${feitas + 1}</button>
  </section>`;
}

// Liga o botão: troca a questão atual pelo painel de leitura e volta sem perder nada (a tela não é refeita).
export function ligarAnterior(container, sessao) {
  const abrir = container.querySelector('#ver-anterior');
  if (!abrir) return;
  const pilha = container.querySelector('.pilha');
  const feitas = sessao.itens.length;
  const total = sessao.plano.length;
  const esconder = [...pilha.children].filter((el) => !el.classList.contains('questao-topo'));
  let mostrado = null;

  const mostrar = async (posicao) => {
    const item = sessao.itens[posicao - 1];
    const q = await obterQuestaoHab(item.questao_id);
    if (!q) return;
    mostrado?.remove();
    esconder.forEach((el) => el.classList.add('oculto'));
    pilha.insertAdjacentHTML('beforeend', painel(q, item, posicao, feitas, total));
    mostrado = pilha.lastElementChild;
    ligarPassos(mostrado, q);
    mostrado.querySelector('#rever-antes').addEventListener('click', () => mostrar(posicao - 1));
    mostrado.querySelector('#rever-depois').addEventListener('click', () => mostrar(posicao + 1));
    mostrado.querySelector('#rever-voltar').addEventListener('click', () => {
      mostrado.remove();
      mostrado = null;
      esconder.forEach((el) => el.classList.remove('oculto'));
      abrir.focus();
    });
    mostrado.querySelector('#rever-voltar').focus();
  };
  abrir.addEventListener('click', () => mostrar(feitas));
}
