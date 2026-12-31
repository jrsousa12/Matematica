// Aba Painel: 5 cards de resumo, busca, filtros e tabela de alunos com mini-mapa das habilidades.
// Só desenha; os cálculos estão em js/analytics/.

import { lerBase } from '../db/teacher-repo.js';
import { lerConfig } from '../db/schema.js';
import { calcularTurma, META_EXPORTACAO } from '../analytics/metrics.js';
import { compararNivel } from '../analytics/hoje.js';
import { corSituacao } from '../analytics/risk-detector.js';
import { SITUACOES } from '../analytics/habilidades.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { formatarDiaBr, hoje } from '../util/datas.js';
import { esc, pilula, numeroBr, NIVEIS, FAIXAS } from './comum.js';
import { abrirModalAluno } from './modal-aluno.js';
import { cartaoOlimpiadas } from './olimpiadas-aluno.js';
import { usarParametros } from '../util/endereco.js';
import { contarVisuais, NOMES_VISUAIS } from '../analytics/visuais.js';
import { alunosComPista } from '../analytics/pistas.js';
import { htmlQuadroMedalhas } from './quadro-medalhas.js';
import { montarFaixa } from './faixa-nuvem.js';
import { montarParticipacao } from './participacao.js';
import { semanasDeRespostas, htmlGraficoSemanas } from './grafico-semanas.js';

const ORDENS = {
  risco: compararNivel,
  nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  uso: (a, b) => b.sessoesPorSemana - a.sessoesPorSemana,
  acerto: (a, b) => (a.acerto ?? 101) - (b.acerto ?? 101)
};

function cartao(titulo, valor, detalhe, cor = '') {
  return `<div class="cartao resumo ${cor ? `resumo--${cor}` : ''}"><span class="resumo__titulo">${titulo}</span>
    <strong class="resumo__valor">${valor}</strong><span class="suave resumo__detalhe">${detalhe}</span></div>`;
}

// Parte D do visual V6: quantos alunos usam cada visual (só os da turma filtrada).
function cartaoVisuais(v) {
  const partes = Object.entries(NOMES_VISUAIS).map(([id, nome]) => `${nome} ${v[id]}`);
  if (v.sem) partes.push(`não informado ${v.sem}`);
  return cartao('Visual da turma', v.maisUsado ? NOMES_VISUAIS[v.maisUsado] : '-', partes.join(', '), v.maisUsado ? '' : 'cinza');
}

// F12.4: alunos com muitas respostas erradas em até 4 s (pista de chute, não prova).
function cartaoPistas(lista) {
  const nomes = lista.slice(0, 3).map((a) => esc(a.nome)).join(', ') + (lista.length > 3 ? ` e mais ${lista.length - 3}` : '');
  return cartao('Pista de chute', lista.length, lista.length ? `${nomes}. Só pista: conversar com o aluno` : 'ninguém com muitas respostas erradas em até 4 s', lista.length ? 'amarelo' : 'verde');
}

function htmlCards(r, config, visuais, pistas, daTurma) {
  const uso = r.sessoesPorSemana === null ? '-' : numeroBr(r.sessoesPorSemana, 1);
  const corUso = r.sessoesPorSemana === null ? 'cinza' : r.sessoesPorSemana >= config.meta_sessoes_semana ? 'verde' : 'amarelo';
  return `<div class="grade-resumo">
    ${cartao('Alunos ativos', `${r.ativos} de ${r.total}`, 'com missão nos últimos 7 dias', r.ativos ? 'verde' : 'cinza')}
    ${cartao('Sessões por semana', uso, `por aluno ativo (meta ${config.meta_sessoes_semana})`, corUso)}
    ${cartao('Acerto médio', r.acertoMedio === null ? '-' : `${r.acertoMedio}%`, 'respostas do período', r.acertoMedio === null ? 'cinza' : r.acertoMedio >= 60 ? 'verde' : 'amarelo')}
    ${cartao('Não estão em dia', r.emRisco, 'precisam de você ou de acompanhamento', r.emRisco ? 'vermelho' : 'verde')}
    ${cartao('Envio da semana', r.taxaExportacao === null ? '-' : `${r.taxaExportacao}%`, `${r.exportaram} de ${r.total} nos últimos 7 dias (meta ${META_EXPORTACAO}%)`, r.taxaExportacao === null ? 'cinza' : r.taxaExportacao >= META_EXPORTACAO ? 'verde' : 'amarelo')}
    ${cartaoVisuais(visuais)}
    ${cartaoPistas(pistas)}
    ${cartaoOlimpiadas(daTurma, cartao)}
  </div>`;
}

// Um quadrado por habilidade praticada pelo aluno, na ordem do ano, com a cor da situação.
function miniMapa(dominio, ordem) {
  const codigos = Object.keys(dominio).sort((a, b) => (ordem.get(a) ?? 999) - (ordem.get(b) ?? 999));
  if (!codigos.length) return '<span class="suave">Sem dados</span>';
  const quadros = codigos.map((c) => {
    const d = dominio[c];
    const texto = `${c}: ${d.percentual === null ? 'sem dados' : `${d.percentual}%`} (${SITUACOES[d.situacao]?.[0] ?? '-'})`;
    return `<i class="mapa__bloco mapa__bloco--${corSituacao(d.situacao)}" title="${esc(texto)}"></i>`;
  }).join('');
  return `<span class="mapa" role="img" aria-label="Domínio de ${codigos.length} habilidade(s)">${quadros}</span>`;
}

function linha(a, ordem) {
  const [rotulo, cor] = NIVEIS[a.risco.nivel];
  return `<tr><td><button type="button" class="link-aluno" data-ra="${esc(a.ra)}">${esc(a.nome)}</button><br><span class="suave">Código ${esc(a.ra)}</span></td>
    <td data-rotulo="Situação">${pilula(rotulo, cor)}<div class="suave motivos">${esc(a.risco.motivos.join('; '))}</div></td>
    <td class="num" data-rotulo="Sessões por semana">${numeroBr(a.sessoesPorSemana, 1)}</td>
    <td data-rotulo="Uso">${pilula(...FAIXAS[a.faixa])}</td>
    <td class="num" data-rotulo="Acerto">${a.acerto === null ? '-' : `${a.acerto}%`}</td>
    <td class="num" data-rotulo="Streak">${a.streak}</td>
    <td data-rotulo="Último envio">${formatarDiaBr(a.ultimaExportacao)}<br><span class="suave motivos">${a.origem === 'nuvem' ? 'pela nuvem' : 'por arquivo'}</span></td>
    <td data-rotulo="Habilidades">${miniMapa(a.dominio, ordem)}<div class="suave motivos">Atual: ${esc(a.habilidadeAtual ?? '-')} · ${a.dominadas} dominada(s)</div></td></tr>`;
}

function htmlTabela(alunos, ordem) {
  if (!alunos.length) return '<p class="suave">Nenhum aluno corresponde aos filtros.</p>';
  return `<div class="tabela-rolagem"><table class="tabela tabela--cartoes"><thead><tr><th>Aluno</th><th>Situação</th>
    <th class="num">Sessões/sem.</th><th>Uso</th><th class="num">Acerto</th><th class="num">Streak</th><th>Último envio</th><th>Habilidades</th></tr></thead>
    <tbody>${alunos.map((a) => linha(a, ordem)).join('')}</tbody></table></div>`;
}

const filtros = { tipo: 'inicio', de: '', ate: '', busca: '', situacao: 'todos', ordem: 'risco' };

export async function renderizar(el) {
  const veio = usarParametros(); // da tela Hoje ou da busca: ?aluno=código ou ?situacao=risco
  const [base, config, conteudo] = await Promise.all([lerBase(), lerConfig(), carregarConteudo()]);
  if (veio.get('situacao')) Object.assign(filtros, { situacao: veio.get('situacao'), busca: '' });
  // Chegou novidade da nuvem: refaz a tela, menos com o professor digitando ou com uma ficha aberta.
  const aoReceber = ({ novidades }) => { if (novidades && !el.contains(document.activeElement) && !document.querySelector('dialog[open]')) renderizar(el); };
  const ordem = new Map(conteudo.habilidades.map((h) => [h.codigo, h.bimestre * 100 + h.ordem]));
  if (!base.length) {
    el.innerHTML = '<h1>Alunos</h1><div id="faixa"></div><section class="cartao"><p>Ainda não há alunos. Importe os arquivos exportados na aba <a href="#/importar">Importar</a>.</p></section>';
    await montarFaixa(el.querySelector('#faixa'), aoReceber);
    return;
  }
  el.innerHTML = `<h1>Alunos</h1><div id="faixa"></div>
    <form class="filtros" id="filtros" aria-label="Filtros da tabela">
      <label>Buscar<input type="search" name="busca" placeholder="Nome ou código" value="${esc(filtros.busca)}"></label>
      <label>Situação<select name="situacao"><option value="todos">Todos</option><option value="risco">Com sinal de alerta</option><option value="ok">Em dia</option></select></label>
      <label>Período<select name="tipo"><option value="inicio">Desde o início</option><option value="30d">Últimos 30 dias</option><option value="personalizado">Personalizado</option></select></label>
      <label class="so-personalizado">De<input type="date" name="de" value="${filtros.de}"></label>
      <label class="so-personalizado">Até<input type="date" name="ate" value="${filtros.ate}"></label>
      <label>Ordenar por<select name="ordem"><option value="risco">Risco</option><option value="nome">Nome</option><option value="uso">Uso</option><option value="acerto">Acerto</option></select></label>
    </form>
    <p class="suave" id="periodo" aria-live="polite"></p><div id="tabela"></div>
    <h2>Números da turma</h2><div id="cards"></div><div id="participacao"></div>`;
  await montarFaixa(el.querySelector('#faixa'), aoReceber);
  const form = el.querySelector('#filtros');
  for (const [nome, valor] of Object.entries(filtros)) if (form.elements[nome]) form.elements[nome].value = valor;

  function desenhar() {
    for (const nome of Object.keys(filtros)) filtros[nome] = form.elements[nome].value;
    const turma = calcularTurma(base, filtros, hoje(), config);
    ultimaTurma = turma;
    const termo = filtros.busca.trim().toLowerCase();
    const lista = turma.alunos
      .filter((a) => !termo || a.nome.toLowerCase().includes(termo) || a.ra.includes(termo))
      .filter((a) => filtros.situacao === 'todos' || (filtros.situacao === 'ok') === (a.risco.nivel === 'ok'))
      .sort(ORDENS[filtros.ordem]);
    const ras = new Set(turma.alunos.map((a) => a.ra));
    const daTurma = base.filter((i) => ras.has(i.aluno.ra));
    el.querySelector('#cards').innerHTML = htmlCards(turma.resumo, config, contarVisuais(daTurma), alunosComPista(daTurma), daTurma)
      + htmlQuadroMedalhas(daTurma, daTurma[0]?.aluno?.turma_codigo ?? 'Turma');
    el.querySelector('#periodo').textContent =
      `Período: ${formatarDiaBr(turma.periodo.inicio)} a ${formatarDiaBr(turma.periodo.fim)}. Mostrando ${lista.length} de ${turma.alunos.length} alunos.`;
    const todasResp = base.flatMap((i) => i.respostas || []);
    el.querySelector('#tabela').innerHTML = htmlTabela(lista, ordem) + htmlGraficoSemanas(semanasDeRespostas(todasResp));
    el.classList.toggle('periodo-personalizado', filtros.tipo === 'personalizado');
  }
  let ultimaTurma = null;
  el.querySelector('#tabela').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-ra]');
    if (!botao || !ultimaTurma) return;
    abrirFicha(botao.dataset.ra);
  });
  const abrirFicha = (ra) => {
    const calc = ultimaTurma.alunos.find((a) => a.ra === ra);
    if (calc) abrirModalAluno(base.find((i) => i.aluno.ra === ra), calc, conteudo.habilidades);
  };
  form.addEventListener('input', desenhar);
  form.addEventListener('submit', (e) => e.preventDefault());
  desenhar();
  // A tela ainda não está na página: a ficha pedida no endereço abre logo depois, mesmo que o filtro esconda o aluno.
  if (veio.get('aluno')) setTimeout(() => abrirFicha(veio.get('aluno')));
  montarParticipacao(el.querySelector('#participacao'), base, config.participacao);
}
