// Tela Alunos: a lista da turma (busca, situação em botões e tabela com mini-mapa das habilidades) e, ao lado, os números.
// Só desenha; os cálculos estão em js/analytics/ e os números da turma em numeros-turma.js.

import { lerBase } from '../db/teacher-repo.js';
import { lerConfig } from '../db/schema.js';
import { calcularTurma } from '../analytics/metrics.js';
import { compararNivel } from '../analytics/hoje.js';
import { corSituacao } from '../analytics/risk-detector.js';
import { SITUACOES } from '../analytics/habilidades.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { formatarDiaBr, hoje } from '../util/datas.js';
import { esc, pilula, numeroBr, NIVEIS, FAIXAS } from './comum.js';
import { abrirModalAluno } from './modal-aluno.js';
import { usarParametros } from '../util/endereco.js';
import { montarFaixa } from './faixa-nuvem.js';
import { montarParticipacao } from './participacao.js';
import { htmlNumeros } from './numeros-turma.js';
import { htmlPartes, ligarPartes } from './partes.js';

const ORDENS = {
  risco: compararNivel,
  nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  uso: (a, b) => b.sessoesPorSemana - a.sessoesPorSemana,
  acerto: (a, b) => (a.acerto ?? 101) - (b.acerto ?? 101)
};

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

// No celular a linha mostra só o nome, o motivo (ou o último envio), a situação e o acerto (css/partes.css).
function linha(a, ordem) {
  const [rotulo, cor] = NIVEIS[a.risco.nivel];
  const envio = formatarDiaBr(a.ultimaExportacao);
  return `<tr><td><button type="button" class="link-aluno" data-ra="${esc(a.ra)}">${esc(a.nome)}</button><div class="suave so-grande">Código ${esc(a.ra)}</div></td>
    <td class="coluna-situacao">${pilula(rotulo, cor)}<div class="suave motivos">${a.risco.motivos.length ? esc(a.risco.motivos.join(' · ')) : `<span class="so-celular">Último envio em ${envio}</span>`}</div></td>
    <td class="num so-grande">${numeroBr(a.sessoesPorSemana, 1)}</td>
    <td class="so-grande">${pilula(...FAIXAS[a.faixa])}</td>
    <td class="num coluna-acerto">${a.acerto === null ? '<span class="so-celular">sem respostas</span><span class="so-grande">-</span>' : `<span class="so-celular">acerta </span>${a.acerto}%`}</td>
    <td class="num so-grande">${a.streak}</td>
    <td class="so-grande">${envio}<br><span class="suave motivos">${a.origem === 'nuvem' ? 'pela nuvem' : 'por arquivo'}</span></td>
    <td class="so-grande">${miniMapa(a.dominio, ordem)}<div class="suave motivos">Atual: ${esc(a.habilidadeAtual ?? '-')} · ${a.dominadas} dominada(s)</div></td></tr>`;
}

function htmlTabela(alunos, ordem) {
  if (!alunos.length) return '<p class="suave">Nenhum aluno corresponde aos filtros.</p>';
  return `<div class="tabela-rolagem"><table class="tabela tabela--alunos"><thead><tr><th>Aluno</th><th>Situação</th>
    <th class="num">Sessões/sem.</th><th>Uso</th><th class="num">Acerto</th><th class="num">Dias seguidos</th><th>Último envio</th><th>Habilidades</th></tr></thead>
    <tbody>${alunos.map((a) => linha(a, ordem)).join('')}</tbody></table></div>`;
}

const opcoes = (lista, atual) => Object.entries(lista).map(([id, nome]) => `<option value="${id}" ${id === atual ? 'selected' : ''}>${nome}</option>`).join('');
const PERIODOS = { inicio: 'Desde o início', '30d': 'Últimos 30 dias', personalizado: 'Personalizado' };
const NOMES_ORDEM = { risco: 'Quem precisa primeiro', nome: 'Nome', uso: 'Uso', acerto: 'Acerto' };
const PARTES = { lista: 'Lista', numeros: 'Números da turma' };
// Botões de situação: nome e quais níveis cada um mostra. "alerta" vem da tela Hoje e acende os dois primeiros.
const SITUACAO = { todos: ['Todos', ['risco', 'atencao', 'ok']], risco: ['Precisam de você', ['risco']], atencao: ['Acompanhar', ['atencao']], ok: ['Em dia', ['ok']] };
const niveisDe = (id) => (id === 'alerta' ? ['risco', 'atencao'] : SITUACAO[id][1]);
const aceso = (botao, id) => botao === id || (id === 'alerta' && niveisDe(id).includes(botao));

const filtros = { tipo: 'inicio', de: '', ate: '', busca: '', situacao: 'todos', ordem: 'risco' };
let parteAtual = 'lista';

const htmlFiltros = () => `<form id="filtros" aria-label="Filtros da lista">
    <label class="busca-lista">Buscar<input type="search" name="busca" placeholder="Nome ou código" value="${esc(filtros.busca)}"></label>
    <input type="hidden" name="situacao" value="${esc(filtros.situacao)}">
    <div class="fichas-filtro" role="group" aria-label="Situação">${Object.keys(SITUACAO).map((id) => `<button type="button" class="botao" data-filtro="${id}"></button>`).join('')}</div>
    <details class="mais-filtros"><summary>Período e ordem: <span id="resumo-filtros"></span></summary><div class="filtros">
      <label>Período<select name="tipo">${opcoes(PERIODOS, filtros.tipo)}</select></label>
      <label class="so-personalizado">De<input type="date" name="de" value="${filtros.de}"></label>
      <label class="so-personalizado">Até<input type="date" name="ate" value="${filtros.ate}"></label>
      <label>Ordenar por<select name="ordem">${opcoes(NOMES_ORDEM, filtros.ordem)}</select></label></div></details></form>`;

export async function renderizar(el) {
  const veio = usarParametros(); // da tela Hoje ou da busca: ?aluno=código ou ?situacao=alerta
  const [base, config, conteudo] = await Promise.all([lerBase(), lerConfig(), carregarConteudo()]);
  if (SITUACAO[veio.get('situacao')] || veio.get('situacao') === 'alerta') Object.assign(filtros, { situacao: veio.get('situacao'), busca: '' });
  if (veio.get('situacao') || veio.get('aluno')) parteAtual = 'lista';
  // Chegou novidade da nuvem: refaz a tela, menos com o professor digitando ou com uma ficha aberta.
  const digitando = () => el.contains(document.activeElement?.closest('input, select') ?? null);
  const aoReceber = ({ novidades }) => { if (novidades && !digitando() && !document.querySelector('dialog[open]')) renderizar(el); };
  const ordem = new Map(conteudo.habilidades.map((h) => [h.codigo, h.bimestre * 100 + h.ordem]));
  if (!base.length) {
    el.innerHTML = '<h1>Alunos</h1><div id="faixa"></div><section class="cartao"><p>Ainda não há alunos. Receba os arquivos deles em <a href="#/arquivos">Arquivos</a>.</p></section>';
    await montarFaixa(el.querySelector('#faixa'), aoReceber);
    return;
  }
  const corpo = (id, html) => `<div data-corpo="${id}" ${id === parteAtual ? '' : 'hidden'}>${html}</div>`;
  el.innerHTML = `<h1>Alunos</h1><div id="faixa"></div>${htmlPartes('O que ver', PARTES, parteAtual)}
    ${corpo('lista', `${htmlFiltros()}<p class="suave" id="periodo" aria-live="polite"></p><div id="tabela"></div>`)}
    ${corpo('numeros', '<div id="cards"></div><div id="participacao"></div>')}`;
  await montarFaixa(el.querySelector('#faixa'), aoReceber);
  const form = el.querySelector('#filtros');

  function desenhar() {
    for (const nome of Object.keys(filtros)) filtros[nome] = form.elements[nome].value;
    const turma = calcularTurma(base, filtros, hoje(), config);
    ultimaTurma = turma;
    const termo = filtros.busca.trim().toLowerCase();
    const niveis = niveisDe(filtros.situacao);
    const lista = turma.alunos
      .filter((a) => !termo || a.nome.toLowerCase().includes(termo) || a.ra.includes(termo))
      .filter((a) => niveis.includes(a.risco.nivel))
      .sort(ORDENS[filtros.ordem]);
    form.querySelectorAll('[data-filtro]').forEach((b) => {
      const [nome, quais] = SITUACAO[b.dataset.filtro];
      b.textContent = `${nome} ${turma.alunos.filter((a) => quais.includes(a.risco.nivel)).length}`;
      b.setAttribute('aria-pressed', String(aceso(b.dataset.filtro, filtros.situacao)));
    });
    el.querySelector('#resumo-filtros').textContent = `${PERIODOS[filtros.tipo]}, ${NOMES_ORDEM[filtros.ordem]}`.toLowerCase();
    el.querySelector('#cards').innerHTML = htmlNumeros(turma, base, config);
    el.querySelector('#periodo').textContent =
      `Período: ${formatarDiaBr(turma.periodo.inicio)} a ${formatarDiaBr(turma.periodo.fim)}. Mostrando ${lista.length} de ${turma.alunos.length} alunos.`;
    el.querySelector('#tabela').innerHTML = htmlTabela(lista, ordem);
    el.classList.toggle('periodo-personalizado', filtros.tipo === 'personalizado');
  }
  let ultimaTurma = null;
  el.querySelector('#tabela').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-ra]');
    if (botao) abrirFicha(botao.dataset.ra);
  });
  const abrirFicha = (ra) => {
    const calc = ultimaTurma.alunos.find((a) => a.ra === ra);
    if (calc) abrirModalAluno(base.find((i) => i.aluno.ra === ra), calc, conteudo.habilidades);
  };
  form.addEventListener('input', desenhar);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-filtro]');
    if (!botao) return;
    form.elements.situacao.value = botao.dataset.filtro;
    desenhar();
  });
  ligarPartes(el, (parte) => {
    parteAtual = parte;
    el.querySelectorAll('[data-corpo]').forEach((c) => { c.hidden = c.dataset.corpo !== parte; });
  });
  desenhar();
  // A tela ainda não está na página: a ficha pedida no endereço abre logo depois, mesmo que o filtro esconda o aluno.
  if (veio.get('aluno')) setTimeout(() => abrirFicha(veio.get('aluno')));
  montarParticipacao(el.querySelector('#participacao'), base, config.participacao);
}
