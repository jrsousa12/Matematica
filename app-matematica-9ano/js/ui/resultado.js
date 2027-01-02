// Resumo pós-sessão: acertos, XP, moedas, sequência, habilidades dominadas, medalhas e conquistas.
// Nos simulados, também os acertos por habilidade e a revisão das erradas (resultado-simulado.js).

import { blocoConquistasNovas } from './conquistas.js';
import { marcarTrofeuVisto, ultimoResultado } from '../motor/sessao-fim.js';
import { listarHabilidades } from '../db/hab-repo.js';
import { infoBadge } from '../motor/gamification.js';
import { iniciarRefazerErros, sessaoEmAndamento } from '../motor/sessao.js';
import { esc, htmlMedalha, toast } from './comum.js';
import { blocoSimulado, porHabilidade } from './resultado-simulado.js';
import { blocoTreinou, blocoRevisar, esconderPartes, revelarRecompensas } from './resultado-ceu.js';
import { blocoRelampago } from './resultado-relampago.js';
import { botaoCompartilhar, ligarCompartilhar } from './compartilhar.js';
import { htmlTrofeu } from './chefao-svg.js';
import { TROFEUS_BIMESTRE } from '../motor/chefao.js';
import { festaDoTrofeu } from './trofeu-festa.js';
import { confete } from './festa.js';
import { blocoCartaNova, ligarCartaNova } from './cartas.js';
import { blocoSelosNovos } from './selos.js';
import { palavra, visualAtual } from './visual.js';
import { marcaDoPonto } from './questao-visuais.js';
import { htmlFalaResultado } from './mascote-fala.js';
import { cabecalhoResultado } from './resultado-visuais.js';
import { mostrarBausPendentes } from './bau.js';
import { renderDesafio } from './resultado-desafio.js';

const ROTULO = { missao: 'Missão concluída', treino: 'Treino concluído', desafio: 'Desafio diário', diagnostica: 'Diagnóstica concluída',
  extra: 'Missão extra concluída', mini_simulado: 'Mini-simulado concluído', simulado_codigo: 'Simulado concluído', chefao: 'Chefão do bimestre',
  desafio_bimestre: 'Desafio do bimestre', ferias: 'Missão de férias concluída', revisao: 'Revisão feita' };
const INICIO = { reforco: 'começa em reforço (questões mais fáceis)', pratica: 'começa em prática normal', adiantado: 'começa adiantada' };

function mensagem(r) {
  const pct = r.total ? r.acertos / r.total : 0;
  if (pct === 1) return 'Prática perfeita!';
  if (pct >= 0.6) return 'Bom trabalho!';
  return 'Cada erro é uma pista. A revisão vai trazer essas questões de volta.';
}

function blocoChefao(r) {
  const c = r.chefao;
  if (!c) return '';
  if (c.venceu) {
    return `<section class="card trofeu-gala recompensa" data-bimestre="${c.bimestre}" data-som="vitoria" data-festa>
      ${htmlTrofeu(c.bimestre, true, true)}
      <h2>Chefão derrotado!</h2>
      <strong>${esc(TROFEUS_BIMESTRE.find((t) => t.bimestre === c.bimestre).nome)}</strong>
      <p>${c.novoTrofeu ? `Você conquistou o troféu do ${c.bimestre}º\u00a0bimestre!` : 'Vitória confirmada: o troféu já é seu.'}</p>
      <a class="trofeu-gala__link" href="#/colecao/trofeus">Ver na coleção</a>
    </section>`;
  }
  return `<section class="card centro pilha-sm" data-bimestre="${c.bimestre}">
    <h2>Quase lá!</h2>
    <p class="pequeno">Você deu ${c.acertos} golpes de ${c.total}. Precisava de ${c.meta} para vencer o chefão. Tente de novo quando quiser!</p>
  </section>`;
}

function blocoDiagnostica(r, titulos) {
  return `<section class="card pilha-sm"><h2>Por onde começar</h2>
    <ul class="lista-simples">${r.diagnostica.map((d) => `<li><strong>${esc(titulos.get(d.habilidade) || d.habilidade)}</strong>:
      ${d.acertos} de ${d.total}, ${INICIO[d.inicio] || 'prática normal'}</li>`).join('')}</ul></section>`;
}

const PROVAS = ['diagnostica', 'mini_simulado', 'simulado_codigo'];

// Troféu novo: primeiro a animação dele (uma vez só), depois os baús e então as partes da tela, uma por vez.
// Nas provas (e no simulado já feito) não há rolagem nem vibração.
async function recompensas(container, r) {
  const roteiro = !PROVAS.includes(r.tipo) && !r.jaFeito;
  const alvo = r.chefao?.novoTrofeu && !r.trofeuVisto && container.querySelector('.trofeu-img');
  if (alvo) {
    marcarTrofeuVisto(r);
    const festa = festaDoTrofeu(r.chefao.bimestre, alvo);
    if (festa) {
      const cartao = alvo.closest('.recompensa');
      cartao.classList.remove('recompensa'); // já vai estar à vista quando o troféu pousar
      esconderPartes(container, roteiro);
      await festa;
      if (!location.hash.startsWith('#/resultado') || !container.contains(cartao)) return; // o aluno saiu no meio: os baús esperam
      cartao.classList.add('trofeu-pousou');
      cartao.classList.remove('recompensa', 'recompensa--espera');
      confete();
    }
  }
  // P5d: baú pequeno da missão da trilha e grande das 3 missões, por cima do Resultado; a sequência espera fechar.
  revelarRecompensas(container, r.tipo, { roteiro, antes: mostrarBausPendentes });
}

export async function render(container, params, { navegar } = {}) {
  const r = await ultimoResultado();
  if (!r) { location.hash = '#/home'; return; }
  const habs = await listarHabilidades();
  const titulos = new Map(habs.map((h) => [h.codigo, h.titulo]));
  if (r.desafio) return renderDesafio(container, r, titulos, new Map(habs.map((h) => [h.codigo, h.bimestre]))); // P6d
  const badges = (r.badges || []).map(infoBadge).filter(Boolean);
  const diag = r.tipo === 'diagnostica';
  const simulado = r.simulado ? await blocoSimulado(r, titulos, new Map(habs.map((h) => [h.codigo, h.bimestre]))) : '';
  const sub = r.jaFeito ? `Você fez este simulado em ${r.jaFeito.split('-').reverse().join('/')}.` : diag ? 'Obrigado por responder com calma.' : mensagem(r);
  const carta = r.jaFeito ? { html: '', cartas: [] } : await blocoCartaNova(r);
  const fala = diag || r.simulado || r.jaFeito ? '' : await htmlFalaResultado(r.acertos, r.total);
  const visual = visualAtual();
  const pontos = r.itens.map((i) => diag ? 'feito' : i.correta ? 'certo' : 'errado').map((c) => `<span class="${c}">${marcaDoPonto(visual, c)}</span>`).join('');
  container.innerHTML = `
    <div class="pilha tela-ceu">
      <div class="pilha-sm centro">
        ${diag || r.jaFeito ? '' : cabecalhoResultado(visual, r)}
        <span class="rotulo">${r.refazer ? 'Erros refeitos' : r.relampago ? 'Treino relâmpago' : ROTULO[r.extra ? 'extra' : r.tipo] || 'Sessão concluída'}</span>
        <h1>${diag ? `${r.total} questões respondidas` : `${r.acertos} de ${r.total} acertos`}</h1>
        ${fala || `<p class="suave">${sub}</p>`}${r.codigo ? `<p class="pequeno suave">Código ${esc(r.codigo)}</p>` : ''}
        <div class="pontos" aria-hidden="true">${pontos}</div>
      </div>
      ${r.jaFeito || r.refazer || r.repetida || r.relampago ? '' : `<div class="indicadores recompensa" data-som="moedas">
        <div class="indicador indicador--xp"><strong>+${r.xp}</strong><span class="pequeno">XP</span></div>
        <div class="indicador indicador--moeda"><strong>+${r.moedas}</strong><span class="pequeno">moedas</span></div>
        <div class="indicador indicador--streak"><strong>${r.streak}</strong><span class="pequeno">dias seguidos</span></div>
      </div>`}
      ${blocoChefao(r)}
      ${r.jaFeito ? '' : blocoSelosNovos(r)}
      ${r.subiuNivel ? `<section class="card card--destaque centro recompensa" data-som="nivel" data-festa><h2>Você chegou ao nível ${r.nivel}!</h2></section>` : ''}
      ${r.dominadas.length ? `<section class="card card--destaque centro pilha-sm recompensa" data-som="dominio" data-festa><h2>Habilidade dominada!</h2>
        <p>${r.dominadas.map((c) => esc(titulos.get(c) || c)).join(', ')}</p>
        <p class="pequeno">Medalha de prata. Ela agora volta só na revisão.</p></section>` : ''}
      ${r.medalhas.filter((m) => !r.dominadas.includes(m.habilidade) || m.medalha !== 'prata').map((m) => `
        <section class="card centro pilha-sm recompensa">${htmlMedalha(m.medalha)}<p><strong>Medalha de ${m.medalha}</strong>
        <br><span class="pequeno suave">${esc(titulos.get(m.habilidade) || m.habilidade)}</span></p></section>`).join('')}
      ${carta.html}
      ${blocoRelampago(r)}
      ${diag || r.revisao ? '' : blocoTreinou(r, titulos)}
      ${blocoRevisar(r)}
      ${diag && r.diagnostica ? blocoDiagnostica(r, titulos) : ''}
      ${simulado}
      ${r.revisao ? porHabilidade([...r.revisao].sort((a, b) => a.acertos / a.total - b.acertos / b.total), titulos, new Map(habs.map((h) => [h.codigo, h.bimestre])), 'O que vale estudar mais') : ''}
      ${blocoConquistasNovas(badges)}
      <div class="pilha resultado-fim">
      ${r.tipo === 'missao' && r.primeiraDoDia ? '<p class="pequeno suave centro">Missão de hoje registrada na sua sequência.</p>' : ''}
      ${r.erradas?.length ? `<button class="botao" id="refazer-erros">Refazer só os erros (${r.erradas.length})</button>
        <p class="pequeno suave centro">Rodada só de estudo: não dá XP nem moedas.</p>` : ''}
      ${botaoCompartilhar(r)}
      <a class="botao${r.erradas?.length ? ' botao--secundario botao--voltar' : ''}" href="#/home">${palavra('voltar')}</a>
      <a class="botao botao--fantasma" href="#/mapa">Ver o ${palavra('mapa').toLowerCase()}</a>
      </div>
    </div>`;
  recompensas(container, r);
  ligarCompartilhar(container, r);
  ligarCartaNova(container, carta.cartas);
  container.querySelector('#refazer-erros')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar outra.'); b.disabled = false; return; }
    if (!(await iniciarRefazerErros(r.erradas))) { toast('Não há erros para refazer agora.'); b.disabled = false; return; }
    navegar('pratica');
  });
}
