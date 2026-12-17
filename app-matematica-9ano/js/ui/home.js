// Tela inicial: sequência, XP, missão do dia, desafio, diagnóstica, simulados, habilidade atual e medalhas.

import { resumoHome } from '../motor/resumos.js';
import { iniciarMissao, iniciarDesafio, iniciarDiagnostica, iniciarChefao } from '../motor/sessao.js';
import { svgChefao } from './chefao-svg.js';
import { esc, toast, formatarNumero, NOME_SITUACAO, NOME_BIMESTRE, htmlMedalha } from './comum.js';
import { ICONES } from './icones.js';
import { nomeDoNivel, visualAtual, palavra } from './visual.js';
import { ilhaTopoSvg, rabiscoCadernoSvg } from './visuais-ilustra.js';
import { cardMini, cardCodigo, ligarSimulados } from './home-simulado.js';
import { cartaoInstalarHome, ligarAparelho } from './aparelho.js';
import { cardCuriosidade } from './curiosidade.js';
import { cartaoNovosVisuais, ligarAvisoVisuais } from './aviso-visuais.js';
import { cardProva } from './prova-card.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';

const ROTULO_SESSAO = { missao: 'Missão', treino: 'Treino livre', diagnostica: 'Diagnóstica', desafio: 'Desafio',
  mini_simulado: 'Mini-simulado', simulado_codigo: 'Simulado', chefao: 'Chefão' };

function textoStreak(r) {
  if (r.streak === 'feito_hoje') return 'Missão de hoje concluída. Volte amanhã para manter a sequência.';
  if (r.streak === 'pendente_hoje') return 'Faça a missão de hoje para manter a sequência.';
  return 'Conclua uma missão para começar a sua sequência.';
}

function missao(r) {
  const icone = ICONES.alvo;
  const s = r.sessaoEmAndamento;
  if (s && s.tipo !== 'desafio') {
    return `<section class="lousa__missao">
      <span class="rotulo">${icone} ${ROTULO_SESSAO[s.tipo]} em andamento</span>
      <h2>Continue de onde parou</h2>
      <p>${s.itens.length} de ${s.plano.length} questões respondidas.</p>
      <button class="botao" data-acao="continuar">Continuar</button>
    </section>`;
  }
  if (r.semLiberacao) {
    return `<section class="lousa__missao">
      <span class="rotulo">${icone} Missão do dia</span>
      <h2>Aguardando liberação</h2>
      <p>O professor ainda não abriu nenhuma habilidade. Se ele passou um código, digite no Mapa.</p>
      <a class="botao botao--claro" href="#/mapa">Abrir o mapa</a>
    </section>`;
  }
  if (!r.podeMissao) {
    return `<section class="lousa__missao">
      <span class="rotulo">${icone} Missão do dia</span>
      <h2>Questões em breve</h2>
      <p>As habilidades abertas ainda não têm questões. Volte em alguns dias.</p>
    </section>`;
  }
  const feita = r.sessoesHoje > 0;
  const revisao = r.revisaoPendente ? ` ${Math.min(3, r.revisaoPendente)} delas são revisão.` : '';
  const bim = r.habilidade ? ` data-bimestre="${r.habilidade.bimestre}"` : '';
  const rabisco = visualAtual() === 'caderno' ? rabiscoCadernoSvg() : '';
  return `<section class="lousa__missao"${bim}>${rabisco}
    <span class="rotulo">${icone} ${feita ? 'Missão de hoje feita' : 'Missão do dia'}</span>
    <h2>${r.habilidade ? esc(r.habilidade.titulo) : 'Prática do dia'}</h2>
    <p>${feita ? 'Quer praticar mais? Uma nova prática também vale XP.' : `8 questões, cerca de 10 minutos.${revisao}`}</p>
    <button class="botao" data-acao="missao">${feita ? 'Nova prática' : 'Começar missão'}</button>
  </section>`;
}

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

// Etapa 8: cartão de "Jogos e laboratórios" (a barra de baixo continua com 4 botões).
const cardJogos = () => atalho('jogo', `<span class="rotulo">Jogos e laboratórios</span>
    <p class="pequeno">Partidas rápidas valem moedas, até 3 por dia. E os laboratórios para mexer nos números.</p>
    <a class="botao botao--secundario" href="#/jogos" data-cartao="jogos">Abrir os jogos</a>`);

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

function cardHabilidade(r) {
  if (!r.habilidade) return '';
  const d = r.dominioAtual;
  const pct = d.percentual === null ? 'Ainda sem respostas' : `${d.percentual}% de acerto nas últimas 10`;
  const reforco = d.situacao === 'reforco'
    ? '<p class="pequeno">Vamos reforçar: as questões ficam mais fáceis. Que tal rever a lição?</p>' : '';
  const barra = d.percentual === null ? '' : `<div class="barra-progresso barra-progresso--dominio" aria-hidden="true">
    <span style="width:${d.percentual}%"></span></div>`;
  const rotHab = visualAtual() === 'arquipelago' ? 'Sua parada agora' : 'Sua habilidade agora';
  return atalho('livro', `<span class="rotulo">${rotHab} ${htmlMedalha(d.medalha)}</span>
    <p><strong>${esc(r.habilidade.titulo)}</strong></p>
    <p class="pequeno suave">${NOME_SITUACAO[d.situacao]} · ${pct}</p>${barra}${reforco}
    <a class="botao botao--fantasma botao--compacto" href="#/habilidade/${r.habilidade.codigo}">Lição, ficha e treino</a>`);
}

function cardMedalhas(r) {
  if (r.semLiberacao) return '';
  const m = r.medalhas;
  return `<section class="card pilha-sm" aria-label="Suas medalhas">
    <div class="linha linha--entre"><span class="rotulo">${visualAtual() === 'arquipelago' ? 'Seu tesouro' : 'Suas medalhas'}</span><a class="pequeno link" href="#/mapa">Ver o ${palavra('mapa').toLowerCase()}</a></div>
    <div class="medalhas">
      ${['bronze', 'prata', 'ouro'].map((t) => `<span class="medalhas__item ${m[t] ? '' : 'medalhas__item--vazio'}">
        <span class="medalha medalha--${t}" aria-hidden="true">${ICONES.medalha}</span><strong>${m[t]}</strong><small>${t}</small></span>`).join('')}
    </div>
  </section>`;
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

function lousa(r) {
  const p = r.progresso;
  const inicial = esc((r.nome || '?').trim().charAt(0).toUpperCase());
  return `<section class="lousa" aria-label="Seu progresso">
    <div class="lousa__topo">
      <span class="lousa__avatar" aria-hidden="true">${inicial}</span>
      <div class="lousa__ola"><span>Olá,</span><h1>${esc(r.nome)}</h1></div>
    </div>
    <div class="selos" aria-label="Seus números">
      <span class="selo selo--chama" title="dias seguidos">${ICONES.chama}${p.streak_atual} <small>${p.streak_atual === 1 ? 'dia' : 'dias'}<span class="sr"> seguidos</span></small></span>
      <span class="selo selo--estrela">${ICONES.estrela}${formatarNumero(p.xp_total)} <small>XP</small></span>
      <span class="selo selo--moeda">${ICONES.moeda}${formatarNumero(p.moedas)} <small>moedas</small></span>
    </div>
    ${visualAtual() === 'arquipelago' ? ilhaTopoSvg(r.habilidade?.bimestre || 1, NOME_BIMESTRE[r.habilidade?.bimestre || 1]) : ''}
    <div class="lousa__nivel">
      <div class="linha linha--entre"><strong>Nível ${r.nivel.nivel} · ${nomeDoNivel(r.nivel.nivel)}</strong>
        <span>${r.nivel.faltam ? `faltam ${r.nivel.faltam} XP` : 'nível máximo'}</span></div>
      <div class="barra-progresso" role="progressbar" aria-valuemin="0" aria-valuemax="100"
        aria-valuenow="${r.nivel.percentual}"><span style="width:${r.nivel.percentual}%"></span></div>
      <p class="lousa__nota">${textoStreak(r)} ${r.freezeDisponivel
    ? 'Proteção da semana disponível.' : 'Proteção da semana já usada.'}</p>
    </div>
    ${missao(r)}
  </section>`;
}

export async function render(container, params, { navegar }) {
  const [r, miniLivre] = await Promise.all([resumoHome(), miniDaSemanaDisponivel()]);
  const curiosidade = await cardCuriosidade(r);
  document.getElementById('topo-extra').textContent = `Nível ${r.nivel.nivel}`;
  container.innerHTML = `
    <div class="pilha grade-home">
      <div class="pilha">${lousa(r)}</div>
      <div class="pilha">${cartaoNovosVisuais()}${cartaoInstalarHome()}${cardProva(r)}${cardExportacao(r)}${cardTarefa(r)}${cardDiagnostica(r)}${cardChefao(r)}${cardDesafio(r)}${cardSemana(r)}${cardMini(r, miniLivre)}${cardCodigo(r)}${cardHabilidade(r)}${cardMedalhas(r)}${cardJogos()}${curiosidade}</div>
    </div>`;

  ligarSimulados(container, navegar);
  ligarAparelho(container);
  ligarAvisoVisuais(container);
  container.querySelectorAll('[data-acao]').forEach((botao) => {
    botao.addEventListener('click', async () => {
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
    });
  });
}
