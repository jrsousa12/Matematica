// Dashboard diario: streak, XP, missao do dia, desafio e lembrete de exportacao.

import { resumoHome } from '../motor/resumos.js';
import { iniciarMissao, iniciarDesafio } from '../motor/session-runner.js';
import { esc, toast, formatarNumero } from './comum.js';
import { ICONES } from './icones.js';

function textoStreak(r) {
  if (r.streak === 'feito_hoje') return 'Missão de hoje concluída. Volte amanhã para manter a sequência.';
  if (r.streak === 'pendente_hoje') return 'Faça a missão de hoje para manter a sequência.';
  return 'Conclua uma missão para começar a sua sequência.';
}

function missao(r) {
  const icone = `${ICONES.alvo}`;
  if (r.sessaoEmAndamento) {
    const feitas = r.sessaoEmAndamento.itens.length;
    return `<section class="lousa__missao">
      <span class="rotulo">${icone} Missão em andamento</span>
      <h2>Continue de onde parou</h2>
      <p>${feitas} de ${r.sessaoEmAndamento.fontes.length} questões respondidas.</p>
      <button class="botao botao--claro" data-acao="missao">Continuar missão</button>
    </section>`;
  }
  const feita = r.sessoesHoje > 0;
  return `<section class="lousa__missao">
    <span class="rotulo">${icone} ${feita ? 'Missão de hoje feita' : 'Missão do dia'}</span>
    <h2>${esc(r.bloco.titulo)}</h2>
    <p>${feita ? 'Quer praticar mais? Uma nova prática também vale XP.' : '5 questões rápidas. Leva cerca de 10 minutos.'}</p>
    <button class="botao botao--claro" data-acao="missao">${feita ? 'Nova prática' : 'Começar missão'}</button>
  </section>`;
}

function atalho(icone, corpo) {
  return `<section class="card atalho"><span class="atalho__icone">${ICONES[icone]}</span>
    <div class="atalho__corpo pilha-sm">${corpo}</div></section>`;
}

function cardDesafio(r) {
  const titulo = '<span class="rotulo">Desafio diário</span>';
  if (r.sessaoEmAndamento) {
    return atalho('raio', `${titulo}<p class="pequeno suave">Termine a missão em andamento para liberar o desafio.</p>`);
  }
  if (r.desafioEmAndamento) {
    return atalho('raio', `${titulo}<p class="pequeno">Você tem um desafio aberto.</p>
      <button class="botao botao--secundario" data-acao="desafio">Continuar desafio</button>`);
  }
  if (!r.desafioDisponivel) {
    return atalho('raio', `${titulo}<p class="pequeno suave">Desafio de hoje já feito. Amanhã tem outro.</p>`);
  }
  return atalho('raio', `${titulo}<p class="pequeno">Uma questão difícil, estilo SAEB e OBMEP. Acertou, ganha +15 XP extra.</p>
    <button class="botao botao--secundario" data-acao="desafio">Aceitar desafio</button>`);
}

function cardBloco(r) {
  const dominio = r.dominioBloco === null ? 'Ainda sem respostas' : `${r.dominioBloco}% de acerto`;
  return atalho('livro', `<span class="rotulo">Bloco ${r.bloco.ordem} de 10</span>
    <p><strong>${esc(r.bloco.titulo)}</strong></p>
    <p class="pequeno suave">${dominio}</p>
    <a class="botao botao--fantasma botao--compacto" href="#/licao/${r.bloco.id}">Revisar a lição do bloco</a>`);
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
    <div class="lousa__nivel">
      <div class="linha linha--entre"><strong>Nível ${r.nivel.nivel}</strong>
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
  const r = await resumoHome();
  document.getElementById('topo-extra').textContent = `Nível ${r.nivel.nivel}`;
  container.innerHTML = `
    <div class="pilha">
      ${lousa(r)}
      ${cardExportacao(r)}
      ${cardDesafio(r)}
      ${cardBloco(r)}
    </div>`;

  container.querySelectorAll('[data-acao]').forEach((botao) => {
    botao.addEventListener('click', async () => {
      botao.disabled = true;
      const sessao = botao.dataset.acao === 'missao' ? await iniciarMissao() : await iniciarDesafio();
      if (!sessao) {
        toast('Não há questões disponíveis agora.');
        botao.disabled = false;
        return;
      }
      navegar('pratica');
    });
  });
}
