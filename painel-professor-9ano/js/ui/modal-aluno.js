// Modal com o detalhe de um aluno. Só desenha; os dados vêm de js/analytics/detalhe-aluno.js.

import { montarDetalhe } from '../analytics/detalhe-aluno.js';
import { corSituacao } from '../analytics/risk-detector.js';
import { SITUACOES } from '../analytics/habilidades.js';
import { formatarDataHoraBr, formatarDiaBr } from '../util/datas.js';
import { htmlTrilhaAdaptada, mostrarCodigoTrilha } from './trilha-adaptada.js';
import { htmlSenhaAluno, mostrarCodigoSenha } from './senha-esquecida.js';
import { htmlContasDoAluno } from './contas-aluno.js';
import { htmlNota, salvarNota } from './nota-aluno.js';
import { htmlOlimpiadas } from './olimpiadas-aluno.js';
import { esc, pilula, numeroBr, NIVEIS, FAIXAS, SITUACAO_ABERTA } from './comum.js';


const fato = (rotulo, valor) => `<div class="fato"><dt>${rotulo}</dt><dd>${valor}</dd></div>`;

function htmlHabilidades(lista) {
  if (!lista.length) return '<p class="suave">Ainda sem respostas por habilidade.</p>';
  return `<ul class="lista-blocos">${lista.map((h) => {
    const largura = h.percentual ?? 0;
    const situacao = SITUACOES[h.situacao]?.[0] ?? '-';
    return `<li><span class="lista-blocos__nome">${esc(h.codigo)} ${esc(h.titulo)}</span>
      <span class="barra" role="img" aria-label="${h.percentual === null ? 'sem dados' : `${h.percentual}%`}"><i class="barra__preenchida mapa__bloco--${corSituacao(h.situacao)}" style="width:${largura}%"></i></span>
      <span class="lista-blocos__valor">${h.percentual === null ? '-' : `${h.percentual}%`} ${esc(situacao)} (${h.acertos_total}/${h.total})</span></li>`;
  }).join('')}</ul>`;
}

function htmlSessoes(recentes) {
  if (!recentes.length) return '<p class="suave">Nenhuma sessão registrada.</p>';
  return `<div class="tabela-rolagem"><table class="tabela"><thead><tr><th>Data</th><th>Tipo</th><th>Habilidades</th><th class="num">Acertos</th><th class="num">XP</th></tr></thead>
    <tbody>${recentes.map((s) => `<tr><td>${formatarDataHoraBr(s.data)}</td><td>${esc(s.tipo)}${s.codigo ? `<br><span class="suave">${esc(s.codigo)}</span>` : ''}</td>
      <td>${esc(s.habilidades)}</td><td class="num">${s.acertos}/${s.total}</td><td class="num">${esc(s.xp ?? '-')}</td></tr>`).join('')}</tbody></table></div>`;
}

function htmlDetalhe(d, item) {
  const [rotuloRisco, corRisco] = NIVEIS[d.risco.nivel];
  const [rotuloFaixa, corFaixa] = FAIXAS[d.faixa];
  const p = d.progresso;
  return `<header class="modal__topo"><div><h2 id="modal-titulo">${esc(d.nome)}</h2><span class="suave">Código ${esc(d.ra)} - Turma ${esc(d.turma)}</span></div>
    <span><button type="button" class="botao botao--secundario" data-imprimir>Imprimir</button> <button type="button" class="botao" data-fechar>Fechar</button></span></header>
    <p>${pilula(rotuloRisco, corRisco)} ${pilula(rotuloFaixa, corFaixa)}</p>
    ${d.risco.motivos.length ? `<ul class="motivos-lista">${d.risco.motivos.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
    ${htmlNota(item)}
    <dl class="fatos">
      ${fato('Nível', esc(p.nivel ?? '-'))}${fato('XP total', numeroBr(p.xp_total ?? 0))}${fato('Moedas', numeroBr(p.moedas ?? 0))}
      ${fato('Streak atual', esc(p.streak_atual ?? 0))}${fato('Recorde de streak', esc(p.streak_recorde ?? 0))}${fato('Habilidade atual', esc(p.habilidade_atual ?? '-'))}
      ${fato('Sessões', d.totalSessoes)}${fato('Sessões por semana', numeroBr(d.sessoesPorSemana, 1))}${fato('Acerto no período', d.acerto === null ? '-' : `${d.acerto}%`)}
      ${fato('Respostas', d.totalRespostas)}${fato('Tempo médio por questão', d.tempoMedio === null ? '-' : `${d.tempoMedio} s`)}
      ${fato('Último envio', `${formatarDiaBr(d.ultimaExportacao)} (${d.diasSemExportar === 1 ? '1 dia' : `${d.diasSemExportar} dias`})`)}
      ${fato('Exportações feitas', esc(d.exportacoes ?? '-'))}${fato('Habilidades abertas no celular', d.liberadas)}${fato('Visual do app', esc(d.visual))}
      ${fato('Respostas muito rápidas (até 4 s)', `${d.pistaRapidas.rapidas}, das quais ${d.pistaRapidas.chutes} erradas`)}
    </dl>
    ${d.pistaRapidas.pista ? '<p>' + pilula('Pista de chute', 'amarelo') + ' Muitas respostas erradas em até 4 segundos. É só uma pista, não prova: vale conversar com o aluno.</p>' : ''}
    ${d.convertido ? '<p class="suave">Arquivo do app antigo (1.0), convertido: as respostas foram encaixadas nas habilidades e não têm a letra escolhida.</p>' : ''}
    ${htmlDesafios(d.desafios)}
    ${htmlAbertas(d.abertas)}
    ${htmlContasDoAluno(d.contas)}
    ${htmlOlimpiadas(item.progresso?.olimpiadas)}
    ${htmlTrilhaAdaptada(d.trilhaAdaptada)}
    ${htmlSenhaAluno(d.ra)}
    <h3>Domínio por habilidade</h3>${htmlHabilidades(d.habilidades)}
    <h3>Últimas sessões</h3>${htmlSessoes(d.recentes)}
    <h3>Badges (${d.badges.filter((b) => b.conquistada).length} de ${d.badges.length})</h3>
    <p class="badges">${d.badges.map((b) => pilula(b.nome, b.conquistada ? 'verde' : 'cinza')).join(' ')}</p>`;
}

const ROTULO_DESAFIO = { liberou: 'Liberou o par (80% ou mais).', esgotou: 'Não liberou o par (precisa de 80%).', tentando: 'Ainda pode tentar de novo.', nao_fez: 'Não fez.' };
// Desafio do bimestre (P6c): nota de cada tentativa; sem desafio na exportação, a seção nem aparece.
function htmlDesafios(lista) {
  if (!lista.length) return '';
  return `<h3>Desafio do bimestre</h3><dl class="fatos">${lista.map((x) => fato(`Desafio do ${x.bimestre}º bimestre <code>${esc(x.codigo)}</code>`,
    `${x.tentativas.map((t, i) => `Tentativa ${i + 1}: ${t.acertos}/${t.total} (${formatarDiaBr(t.dia)})`).join(' · ') || 'Nenhuma tentativa'}<br>${ROTULO_DESAFIO[x.situacao]}`)).join('')}</dl>`;
}

// Atividades abertas (F10.4): o que ele escreveu e a situação; corrigir é na aba Abertas.
function htmlAbertas(lista) {
  if (!lista.length) return '';
  return `<h3>Atividades abertas</h3><dl class="fatos">${lista.map((x) => fato(`${esc(x.atividade)} ${pilula(...SITUACAO_ABERTA[x.situacao])}`,
    `<span class="ab-na-ficha">${esc(x.ultimo.texto)}</span>`)).join('')}</dl>`;
}

let aberto = null; // o aluno da ficha que está na janela
export function abrirModalAluno(item, calc, habilidades) {
  let dialogo = document.getElementById('modal-aluno');
  if (!dialogo) {
    dialogo = document.createElement('dialog');
    dialogo.id = 'modal-aluno';
    dialogo.className = 'modal';
    dialogo.setAttribute('aria-labelledby', 'modal-titulo');
    dialogo.addEventListener('click', (e) => { if (e.target === dialogo || e.target.closest('[data-fechar]')) dialogo.close();
      else if (e.target.closest('[data-trilha]')) mostrarCodigoTrilha(e.target.closest('[data-trilha]'));
      else if (e.target.closest('[data-senha-ra]')) mostrarCodigoSenha(e.target.dataset.senhaRa, dialogo.querySelector('#senha-aluno output'));
      else if (e.target.closest('[data-nota]')) salvarNota(e.target.closest('[data-nota]'), aberto);
      else if (e.target.closest('[data-imprimir]')) window.print(); // F12.9: o CSS de impressão deixa só o resumo do aluno
    });
    document.body.append(dialogo);
  }
  aberto = item;
  dialogo.innerHTML = htmlDetalhe(montarDetalhe(item, calc, habilidades), item);
  dialogo.showModal();
}
