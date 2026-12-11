// Resumo pós-sessão: acertos, XP, moedas, sequência, habilidades dominadas, medalhas e conquistas.

import { ultimoResultado } from '../motor/sessao-fim.js';
import { listarHabilidades } from '../db/hab-repo.js';
import { infoBadge } from '../motor/gamification.js';
import { esc, htmlMedalha } from './comum.js';

const ROTULO = { missao: 'Missão concluída', treino: 'Treino concluído', desafio: 'Desafio diário', diagnostica: 'Diagnóstica concluída' };
const INICIO = { reforco: 'começa em reforço (questões mais fáceis)', pratica: 'começa em prática normal', adiantado: 'começa adiantada' };

function mensagem(r) {
  const pct = r.total ? r.acertos / r.total : 0;
  if (pct === 1) return 'Prática perfeita!';
  if (pct >= 0.6) return 'Bom trabalho!';
  return 'Cada erro é uma pista. A revisão vai trazer essas questões de volta.';
}

function blocoDiagnostica(r, titulos) {
  return `<section class="card pilha-sm"><h2>Por onde começar</h2>
    <ul class="lista-simples">${r.diagnostica.map((d) => `<li><strong>${esc(titulos.get(d.habilidade) || d.habilidade)}</strong>:
      ${d.acertos} de ${d.total}, ${INICIO[d.inicio] || 'prática normal'}</li>`).join('')}</ul></section>`;
}

export async function render(container) {
  const r = await ultimoResultado();
  if (!r) { location.hash = '#/home'; return; }
  const titulos = new Map((await listarHabilidades()).map((h) => [h.codigo, h.titulo]));
  const badges = (r.badges || []).map(infoBadge).filter(Boolean);
  const diag = r.tipo === 'diagnostica';
  const pontos = r.itens.map((i) => `<span class="${diag ? 'feito' : i.correta ? 'certo' : 'errado'}"></span>`).join('');
  container.innerHTML = `
    <div class="pilha">
      <div class="pilha-sm centro">
        <span class="rotulo">${ROTULO[r.tipo] || 'Sessão concluída'}</span>
        <h1>${diag ? `${r.total} questões respondidas` : `${r.acertos} de ${r.total} acertos`}</h1>
        <p class="suave">${diag ? 'Obrigado por responder com calma.' : mensagem(r)}</p>
        <div class="pontos" aria-hidden="true">${pontos}</div>
      </div>
      <div class="indicadores">
        <div class="indicador indicador--xp"><strong>+${r.xp}</strong><span class="pequeno">XP</span></div>
        <div class="indicador indicador--moeda"><strong>+${r.moedas}</strong><span class="pequeno">moedas</span></div>
        <div class="indicador indicador--streak"><strong>${r.streak}</strong><span class="pequeno">dias seguidos</span></div>
      </div>
      ${r.subiuNivel ? `<section class="card card--destaque centro"><h2>Você chegou ao nível ${r.nivel}!</h2></section>` : ''}
      ${r.dominadas.length ? `<section class="card card--destaque centro pilha-sm"><h2>Habilidade dominada!</h2>
        <p>${r.dominadas.map((c) => esc(titulos.get(c) || c)).join(', ')}</p>
        <p class="pequeno">Medalha de prata. Ela agora volta só na revisão.</p></section>` : ''}
      ${r.medalhas.filter((m) => !r.dominadas.includes(m.habilidade) || m.medalha !== 'prata').map((m) => `
        <section class="card centro pilha-sm">${htmlMedalha(m.medalha)}<p><strong>Medalha de ${m.medalha}</strong>
        <br><span class="pequeno suave">${esc(titulos.get(m.habilidade) || m.habilidade)}</span></p></section>`).join('')}
      ${diag && r.diagnostica ? blocoDiagnostica(r, titulos) : ''}
      ${badges.length ? `<section class="card pilha-sm"><h2>Nova conquista</h2>
        <div class="badges">${badges.map((b) => `<div class="badge badge--conquistada">
          <strong>${esc(b.titulo)}</strong>${esc(b.descricao)}</div>`).join('')}</div></section>` : ''}
      ${r.tipo === 'missao' && r.primeiraDoDia ? '<p class="pequeno suave centro">Missão de hoje registrada na sua sequência.</p>' : ''}
      <a class="botao" href="#/home">Voltar ao início</a>
      <a class="botao botao--fantasma" href="#/mapa">Ver o mapa do ano</a>
    </div>`;
}
