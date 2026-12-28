// Lição em telas (Fase 3f; visual V6.5b): um foco por tela (ideia, exemplo, atenção, guiado) e, no fim, o resumo.
// Estrelinhas de leitura no topo, X para sair, Voltar e Continuar grandes embaixo, folha com a faixa do bimestre.
// Os passos do exemplo entram um a um (pulável; de uma vez quando o aluno desliga as animações).
// O exercício guiado não vale XP nem entra no domínio. Desenho de cada tela: licao-telas.js.

import { db } from '../db/schema.js';
import { registrarEvento } from '../db/progress-repo.js';
import { contarMissao } from '../db/missoes-repo.js';
import { mostrarBausPendentes } from './bau.js';
import { avisarConquistas } from './conquista-aviso.js';
import { listarQuestoesHab, listarHabilidades } from '../db/hab-repo.js';
import { avaliarResposta, respostaCerta } from '../motor/avaliar.js';
import { montarTelas } from '../motor/licao.js';
import { iniciarExtra } from '../motor/sessao-extra.js';
import { ligarQuestao, marcarCorrecao } from './questao-ui.js';
import { htmlPista, travarSemRevelar, ligarPista } from './nova-tentativa.js';
import { htmlTela, htmlCorrecaoGuiada } from './licao-telas.js';
import { ligarPassos } from './passos.js';
import { esc, toast } from './comum.js';
import { visualAtual } from './visual.js';
import { marcaDoPonto } from './questao-visuais.js';
import { sublinharTermos } from './termo.js';
import { ligarLeiaMais } from './leia-mais.js';

const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
const parado = () => document.documentElement.dataset.animacoes === 'off' || document.documentElement.dataset.leve === 'on' || matchMedia('(prefers-reduced-motion: reduce)').matches;

function ligarExemplo(area) {
  const lista = area.querySelector('#passos');
  const botao = area.querySelector('#revelar');
  const ultimo = lista.lastElementChild;
  const terminar = () => { lista.classList.add('passos--todos'); botao.classList.add('oculto'); };
  if (parado() || !ultimo) { terminar(); return; }
  lista.classList.add('passos--animado');
  ultimo.addEventListener('animationend', () => botao.classList.add('oculto'));
  botao.addEventListener('click', terminar);
}

function ligarGuiado(area, q, aoCorrigir, reabrir) {
  area.querySelector('#ver-dica')?.addEventListener('click', (e) => { area.querySelector('#dica').hidden = false; e.currentTarget.classList.add('oculto'); });
  ligarQuestao(area, q, async (bruto) => {
    const r = avaliarResposta(q, bruto);
    const saida = area.querySelector('#resposta-guiada');
    if (!r.lida) { saida.textContent = 'Digite um número, por exemplo 3/4 ou 0,75.'; return false; }
    const corrigir = () => {
      marcarCorrecao(area, q, bruto, r.correta, respostaCerta(q));
      saida.innerHTML = htmlCorrecaoGuiada(q, r, respostaCerta(q));
      ligarPassos(saida, q);
      aoCorrigir();
    };
    if (!r.correta && q.tipo !== 'verdadeiro_falso') { // F3.4: pista e nova tentativa antes de ver a resposta
      travarSemRevelar(area, bruto);
      saida.innerHTML = htmlPista(r.motivo);
      ligarPista(saida, reabrir, corrigir);
      return true;
    }
    corrigir();
    return true;
  });
}

// params: [id da lição] ou [id, 'extra'] quando veio da missão extra (no fim, leva às 5 questões).
export async function render(container, params, { navegar } = {}) {
  const licao = await db.licoes_hab.get(params[0]);
  if (!licao) {
    container.innerHTML = `<div class="card pilha-sm"><h2>Lição em breve</h2>
      <p class="suave">Esta lição ainda não foi publicada.</p><a class="botao" href="#/mapa">Voltar ao mapa</a></div>`;
    return;
  }
  registrarEvento('licao_aberta', { licao_id: licao.id });
  contarMissao({ tipo: 'estudo' }).then(mostrarBausPendentes).catch(() => {}); // missões do dia (P5b); nunca atrapalha a lição
  const hab = (await listarHabilidades()).find((h) => h.codigo === licao.habilidade);
  const bim = hab?.bimestre || 1;
  const faceis = (await listarQuestoesHab()).filter((q) => q.habilidade === licao.habilidade && q.dificuldade === 'facil'
    && q.uso !== 'diagnostica' && q.ativa !== false && q.tipo !== 'numerica');
  const telas = montarTelas(licao, faceis[0]);
  const extra = params[1] === 'extra';
  const voltarA = `#/habilidade/${esc(licao.habilidade)}`;
  let n = 0;

  const mostrar = () => {
    const t = telas[n];
    const ultima = n === telas.length - 1;
    const visual = visualAtual();
    container.innerHTML = `
      <article class="pilha licao" style="--licao-bim: var(--bim-${bim}); --licao-bim-texto: var(--bim-${bim}-texto)">
        <div class="questao-topo">
          <div class="pontos" aria-hidden="true">${telas.map((_, i) => `<span class="${i < n ? 'feito' : i === n ? 'atual' : ''}">${marcaDoPonto(visual, i < n ? 'feito' : i === n ? 'atual' : '')}</span>`).join('')}</div>
          <a class="questao-topo__sair" href="${voltarA}" aria-label="Sair da lição" title="Sair da lição">${X}</a>
        </div>
        <div class="pilha-sm">
          <span class="rotulo">${esc(licao.habilidade)} · Tela ${n + 1} de ${telas.length}</span>
          <h1>${esc(licao.titulo)}</h1>
        </div>
        ${htmlTela(t, licao)}
        <div class="linha navegacao-licao">
          <button class="botao botao--secundario botao--voltar" id="voltar" ${n === 0 ? 'disabled' : ''}>Voltar</button>
          ${ultima ? (extra ? '<button class="botao" id="fazer-extra">Fazer as 5 questões</button>' : `<a class="botao" href="${voltarA}">Concluir</a>`)
    : `<button class="botao${t.tipo === 'guiado' ? ' botao--secundario' : ''}" id="avancar">Continuar</button>`}
        </div>
      </article>`;
    const area = container.querySelector('.tela-licao');
    if (t.tipo === 'exemplo') ligarExemplo(area);
    if (t.tipo !== 'guiado') sublinharTermos(area); // F4.2: termos do glossário tocáveis
    if (t.tipo === 'fim') { ligarLeiaMais(container, licao); avisarConquistas('licoes', licao.id); } // F4.6; lida até o fim
    // no guiado o amarelo é o Conferir; o Continuar só fica amarelo depois da correção (um amarelo por tela)
    if (t.tipo === 'guiado') ligarGuiado(area, t.questao, () => container.querySelector('#avancar')?.classList.remove('botao--secundario'), () => mostrar());
    container.querySelector('#fazer-extra')?.addEventListener('click', async (e) => {
      e.currentTarget.disabled = true;
      if (await iniciarExtra(licao.habilidade)) navegar('pratica');
      else toast('Estas questões ainda não estão abertas. Seu professor libera em breve.');
    });
    container.querySelector('#voltar').addEventListener('click', () => { n -= 1; mostrar(); window.scrollTo(0, 0); });
    container.querySelector('#avancar')?.addEventListener('click', () => { n += 1; mostrar(); window.scrollTo(0, 0); });
  };
  mostrar();
}
