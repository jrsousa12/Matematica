// Tela inicial: topo com mascote, mini-constelação e "Continuar"; avisos fixos e a fileira "Para hoje" (P3c).

import { resumoHome, resumoMapa } from '../motor/resumos.js';
import { iniciarMissao, iniciarDesafio, iniciarDiagnostica, iniciarChefao } from '../motor/sessao.js';
import { svgChefao } from './chefao-svg.js';
import { esc, toast, NOME_BIMESTRE } from './comum.js';
import { ICONES } from './icones.js';
import { cardMiniHoje, ligarSimulados } from './home-simulado.js';
import { cartaoInstalarHome, ligarAparelho } from './aparelho.js';
import { cardCuriosidade } from './curiosidade.js';
import { cartaoNovosVisuais, ligarAvisoVisuais } from './aviso-visuais.js';
import { htmlAvisos, htmlFileira } from './home-fileira.js';
import { htmlTopoTrilha, htmlMomento, htmlTrilha, htmlEstrelasFundo, botaoAgora, idDoNo } from './trilha.js';
import { abrirFolha } from './trilha-folha.js';
import { montarTrilha } from '../motor/trilha.js';
import { cardProva } from './prova-card.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';

function atalho(icone, corpo) {
  return `<section class="card atalho"><span class="atalho__icone">${ICONES[icone]}</span>
    <div class="atalho__corpo pilha-sm">${corpo}</div></section>`;
}

function cardDesafio(r) {
  const titulo = '<span class="rotulo">Desafio diário</span>';
  if (r.semLiberacao || !r.podeMissao) return '';
  if (r.sessaoEmAndamento && r.sessaoEmAndamento.tipo !== 'desafio') {
    return atalho('raio', `${titulo}<p class="pequeno suave">Termine a sessão em andamento para liberar o desafio.</p>`);
  }
  if (r.sessaoEmAndamento) {
    return atalho('raio', `${titulo}<p class="pequeno">Você tem um desafio aberto.</p>
      <button class="botao botao--secundario" data-acao="continuar">Continuar desafio</button>`);
  }
  if (!r.desafioDisponivel) {
    return atalho('raio', `${titulo}<p class="pequeno suave">Desafio de hoje já feito. Amanhã tem outro.</p>`);
  }
  return atalho('raio', `${titulo}<p class="pequeno">Uma questão difícil, estilo SAEB e OBMEP. Acertou, ganha +15 XP extra.</p>
    <button class="botao botao--secundario" data-acao="desafio">Aceitar desafio</button>`);
}

function cardTarefa(r) {
  const t = r.tarefaProfessor;
  if (!t) return '';
  const hab = t.habilidades?.[0] || '';
  return `<section class="card card--destaque pilha-sm">
    <span class="rotulo">Tarefa do professor</span>
    <strong>${esc(t.titulo)}</strong>
    ${t.recado ? `<p class="pequeno">${esc(t.recado)}</p>` : ''}
    ${hab ? `<a class="botao botao--compacto" href="#/habilidade/${esc(hab)}">Praticar ${esc(hab)}</a>` : ''}
  </section>`;
}

function cardSemana(r) {
  const s = r.resumoSemana;
  if (!s || !s.questoes) return '';
  return `<section class="card pilha-sm"><span class="rotulo">Sua semana (últimos 7 dias)</span>
    <p class="pequeno">${s.dias} ${s.dias === 1 ? 'dia' : 'dias'} de estudo · ${s.questoes} questões · ${s.pct}% de acerto.</p></section>`;
}

function cardChefao(r) {
  if (r.sessaoEmAndamento || !r.chefoes?.length) return '';
  return r.chefoes.map((b) => `<section class="card atalho" data-bimestre="${b}">
    <span class="atalho__icone" style="color:var(--bim)">${svgChefao(b)}</span>
    <div class="atalho__corpo pilha-sm">
      <span class="rotulo">Chefão do ${NOME_BIMESTRE[b]}</span>
      <p class="pequeno">15 questões do bimestre. Acerte 12 (80%) para conquistar o troféu!</p>
      <button class="botao botao--secundario" data-acao="chefao" data-bimestre="${b}">Enfrentar chefão</button>
    </div></section>`).join('');
}

function cardDiagnostica(r) {
  if (r.sessaoEmAndamento || !r.diagnosticas.length) return '';
  return r.diagnosticas.map((b) => atalho('lapis', `<span class="rotulo">Diagnóstica do ${NOME_BIMESTRE[b]}</span>
    <p class="pequeno">2 questões por habilidade, cerca de 15 minutos. Ela mostra por onde começar. Não vale XP de acerto.</p>
    <button class="botao botao--secundario" data-acao="diagnostica" data-bimestre="${b}">Fazer a diagnóstica</button>`)).join('');
}

function cardExportacao(r) {
  if (!r.lembrarExportacao) return '';
  const texto = r.nuncaExportou
    ? 'Você ainda não enviou seu progresso ao professor.'
    : `Faz ${r.diasSemExportar} dias que você não envia seu progresso.`;
  return `<section class="card card--alerta pilha-sm" role="status">
    <strong>Hora de exportar</strong>
    <p class="pequeno">${texto} Exporte e entregue o arquivo ao professor.</p>
    <a class="botao botao--compacto" href="#/perfil/exportar">Exportar agora</a>
  </section>`;
}

// Cartões que ainda moram abaixo da trilha (viram stories na P3g).
const cartoesDeHoje = (r, miniLivre, curiosidade) => htmlFileira([
  cardDiagnostica(r), cardChefao(r), cardDesafio(r), cardProva(r), cardMiniHoje(r, miniLivre), cardSemana(r), curiosidade]);

async function acionar(botao, navegar) {
  botao.disabled = true;
  const acao = botao.dataset.acao;
  let sessao;
  if (acao === 'continuar') sessao = true;
  else if (acao === 'missao') sessao = await iniciarMissao();
  else if (acao === 'desafio') sessao = await iniciarDesafio();
  else if (acao === 'chefao') sessao = await iniciarChefao(Number(botao.dataset.bimestre));
  else sessao = await iniciarDiagnostica(Number(botao.dataset.bimestre));
  if (!sessao) {
    toast('Não há questões disponíveis agora.');
    botao.disabled = false;
    return;
  }
  navegar('pratica');
}

// Toques na trilha: abrir/fechar bimestre recolhido e a folha de cada bolinha.
function ligarTrilha(raiz, trilha, balao) {
  const nos = new Map(trilha.secoes.flatMap((s) => s.nos.map((n) => [idDoNo(n), n])));
  raiz.addEventListener('click', (e) => {
    const faixa = e.target.closest('.trilha-faixa--botao');
    if (faixa) {
      const aberto = faixa.getAttribute('aria-expanded') === 'true';
      faixa.setAttribute('aria-expanded', String(!aberto));
      faixa.nextElementSibling.hidden = aberto;
      return;
    }
    const no = e.target.closest('[data-no]');
    if (no) abrirFolha(raiz, nos.get(no.dataset.no), balao, no);
  });
}

export async function render(container, params, { navegar }) {
  const [r, miniLivre, mapa] = await Promise.all([resumoHome(), miniDaSemanaDisponivel(), resumoMapa()]);
  const curiosidade = await cardCuriosidade(r);
  document.getElementById('topo-extra').textContent = `Nível ${r.nivel.nivel}`;
  const trilha = montarTrilha(mapa.bimestres, r.habilidade, { chefoes: r.chefoes || [], trofeus: r.trofeus || [] });
  const balao = trilha.agora ? botaoAgora(r) : null;
  container.innerHTML = `${htmlEstrelasFundo()}
    <div class="pilha inicio-trilha">
      ${htmlTopoTrilha(r)}
      ${htmlAvisos([cartaoNovosVisuais(), cartaoInstalarHome(), cardExportacao(r), cardTarefa(r)])}
      ${htmlMomento(r, balao)}
      ${htmlTrilha(trilha, balao)}
      ${cartoesDeHoje(r, miniLivre, curiosidade)}
    </div>`;
  const raiz = container.querySelector('.inicio-trilha');

  ligarSimulados(container, navegar);
  ligarAparelho(container);
  ligarAvisoVisuais(container);
  ligarTrilha(raiz, trilha, balao);
  raiz.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-acao]');
    if (botao) acionar(botao, navegar);
  });
  container.querySelector('.no--agora')?.scrollIntoView({ block: 'center' });
}
