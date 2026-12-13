// Caderno de erros (F3.1): as questões que o aluno errou e ainda estão na revisão espaçada, por habilidade,
// com a resposta certa e a explicação, e o botão "Treinar meus erros". Aberto pelo Perfil (#/caderno).

import * as hab from '../db/hab-repo.js';
import { listarErros, totalErros } from '../motor/caderno.js';
import { iniciarTreinoErros, sessaoEmAndamento } from '../motor/sessao.js';
import { respostaCerta } from '../motor/avaliar.js';
import { enunciadoQuestao } from './questao-ui.js';
import { esc, toast, plural, NOME_BIMESTRE } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';
import { htmlEstado } from './estados.js';

const LETRAS = ['A', 'B', 'C', 'D'];

// Texto da resposta certa: "B) 12", "7,5", "Verdadeiro".
function textoCerto(q) {
  const certa = respostaCerta(q);
  if (!['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) return esc(String(certa));
  return `${esc(certa)}) ${q.alternativas[LETRAS.indexOf(certa)] ?? ''}`;
}

function quando(proxima, dia) {
  return proxima <= dia ? 'Volta na próxima missão' : `Volta em ${formatarDiaBr(proxima)}`;
}

// Início do enunciado em texto simples, para o título do cartão fechado.
function resumo(q) {
  const t = String(q.enunciado).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return esc(t.length > 90 ? `${t.slice(0, 90)}...` : t);
}

function cartaoErro(e, dia) {
  const q = e.questao;
  return `<li><details class="erro-caderno">
    <summary>${resumo(q)}</summary>
    <div class="pilha-sm">
      ${enunciadoQuestao(q)}
      <p><strong>Resposta certa:</strong> ${textoCerto(q)}</p>
      <p class="pequeno">${q.explicacao_erro ?? ''}</p>
      <p class="pequeno suave">${quando(e.proxima, dia)}.</p>
    </div></details></li>`;
}

function grupoHtml(g, dia) {
  return `<section class="card pilha-sm" style="--bim: var(--bim-${g.bimestre}, var(--cor-primaria))">
    <span class="rotulo">${esc(g.habilidade)} · ${NOME_BIMESTRE[g.bimestre] ?? ''}</span>
    <h2>${esc(g.titulo)} <span class="pequeno suave">(${plural(g.erros.length, 'erro', 'erros')})</span></h2>
    <ul class="lista-simples" role="list">${g.erros.map((e) => cartaoErro(e, dia)).join('')}</ul>
  </section>`;
}

export async function render(container, params, { navegar }) {
  const estado = await hab.carregarEstado();
  const grupos = listarErros(estado);
  const total = totalErros(grupos);
  container.innerHTML = `<div class="pilha">
    <section class="card pilha-sm">
      <h1>Caderno de erros</h1>
      <p class="pequeno suave">${total
    ? `${plural(total, 'questão para rever', 'questões para rever')}. Cada erro sai do caderno quando você acerta na revisão de 21 dias.`
    : 'Aqui ficam as questões que você errar, com a resposta certa e a explicação.'}</p>
      ${total ? '<button class="botao" id="treinar-erros">Treinar meus erros</button>' : ''}
    </section>
    ${total ? grupos.map((g) => grupoHtml(g, estado.dia)).join('') : htmlEstado('vazio', { titulo: 'Nenhum erro por enquanto', frase: 'Continue praticando. Quando errar, a questão aparece aqui.' })}
    <a class="botao botao--fantasma" href="#/perfil">Voltar ao perfil</a>
  </div>`;
  container.querySelector('#treinar-erros')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar um treino.'); b.disabled = false; return; }
    const s = await iniciarTreinoErros();
    if (!s) { toast('Não há erros para treinar agora.'); b.disabled = false; return; }
    navegar('pratica');
  });
}
