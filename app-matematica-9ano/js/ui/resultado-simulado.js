// Resultado do simulado (Fase 4, parte 4c; visual V6.10): acertos por habilidade em barras na cor de cada bimestre
// e revisão das erradas com a explicação.

import { obterQuestaoHab } from '../db/hab-repo.js';
import { avaliarResposta, respostaCerta } from '../motor/avaliar.js';
import { enunciadoQuestao } from './questao-ui.js';
import { esc } from './comum.js';

const LETRAS = ['A', 'B', 'C', 'D'];

// Texto de uma resposta: na múltipla escolha, a letra e a alternativa; no V/F, a palavra; na numérica, o que foi digitado.
function textoResposta(q, valor) {
  if (valor === null || valor === undefined || valor === '') return 'sem resposta';
  if (q.tipo === 'verdadeiro_falso') return valor === 'V' || valor === 'Verdadeiro' ? 'Verdadeiro' : 'Falso';
  if (['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) {
    const i = LETRAS.indexOf(valor);
    return i >= 0 ? `${valor}) ${q.alternativas[i]}` : esc(valor);
  }
  return esc(valor);
}

function porHabilidade(lista, titulos, bimestres) {
  return `<section class="card pilha-sm"><h2>Acertos por habilidade</h2>
    <ul class="lista-simples barras-hab">${lista.map((h) => `<li style="--bim: var(--bim-${bimestres.get(h.habilidade) || 1}, var(--cor-primaria))">
      <div class="linha linha--entre"><strong>${esc(titulos.get(h.habilidade) || h.habilidade)}</strong>
        <span class="nowrap">${h.acertos} de ${h.total}</span></div>
      <div class="barra-progresso barra-progresso--bim" aria-hidden="true"><span style="width:${h.total ? Math.round((h.acertos / h.total) * 100) : 0}%"></span></div>
    </li>`).join('')}</ul></section>`;
}

async function revisao(erradas) {
  const itens = [];
  for (const [n, e] of erradas.entries()) {
    const q = await obterQuestaoHab(e.questao_id);
    if (!q) continue;
    const motivo = e.resposta ? avaliarResposta(q, e.resposta).motivo : '';
    itens.push(`<li class="card pilha-sm revisao-errada">
      <span class="rotulo">Questão ${n + 1} de ${erradas.length}</span>
      ${enunciadoQuestao(q)}
      <p class="pequeno"><strong>Sua resposta:</strong> ${textoResposta(q, e.resposta)}</p>
      <p class="pequeno"><strong>Resposta certa:</strong> ${textoResposta(q, respostaCerta(q))}</p>
      ${motivo ? `<p class="pequeno">${motivo}</p>` : ''}
      <p class="pequeno">${q.explicacao_erro || ''}</p>
    </li>`);
  }
  return itens.length ? `<section class="pilha-sm"><h2>Reveja as que você errou</h2>
    <ol class="pilha-sm lista-revisao">${itens.join('')}</ol></section>` : '';
}

// r.simulado: { porHabilidade, erradas }. titulos e bimestres: Map código → título / bimestre da habilidade.
export async function blocoSimulado(r, titulos, bimestres = new Map()) {
  if (!r.simulado) return '';
  const fim = r.simulado.erradas.length ? await revisao(r.simulado.erradas)
    : '<section class="card card--destaque centro"><h2>Você acertou todas!</h2></section>';
  return `${porHabilidade(r.simulado.porHabilidade, titulos, bimestres)}${fim}`;
}
