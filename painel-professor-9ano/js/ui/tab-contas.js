// Aba Contas (A4): em que degrau das "Contas do dia" está cada aluno, os erros mais comuns da turma e quem travou.
// Só desenha; as contas estão em js/analytics/contas.js. Tocar no nome abre a ficha do aluno.
import { lerBase } from '../db/teacher-repo.js';
import { lerConfig } from '../db/schema.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { calcularTurma } from '../analytics/metrics.js';
import { DIAS_TRAVADO, contasDaTurma } from '../analytics/contas.js';
import { formatarDiaBr, hoje } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { exemploDoErro } from './contas-aluno.js';
import { abrirModalAluno } from './modal-aluno.js';

const ERROS_NA_TELA = 8;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const cartao = (titulo, valor, detalhe, cor) => `<div class="cartao resumo resumo--${cor}"><span class="resumo__titulo">${titulo}</span>
  <strong class="resumo__valor">${valor}</strong><span class="suave resumo__detalhe">${detalhe}</span></div>`;

function htmlCartoes(t) {
  const cheio = t.degraus.reduce((m, d) => (d.alunos.length > m.alunos.length ? d : m)), [erro] = t.erros, faltam = t.naoComecaram.length;
  return `<div class="grade-resumo grade-contas" id="cartoes-contas">
    ${cartao('Treinaram na semana', `${t.naSemana} de ${t.alunos.length}`, faltam ? plural(faltam, 'ainda não começou', 'ainda não começaram') : 'Todos já começaram', 'verde')}
    ${cartao('Degrau com mais alunos', cheio.numero, `${cheio.nome}: ${plural(cheio.alunos.length, 'aluno', 'alunos')}`, 'cinza')}
    ${cartao('Erro mais comum', erro ? plural(erro.vezes, 'vez', 'vezes') : '-', erro ? esc(erro.nome) : 'Nenhum nas últimas 4 semanas', erro ? 'amarelo' : 'cinza')}
    ${cartao('Travados', t.travados, `${DIAS_TRAVADO} dias ou mais no mesmo degrau`, t.travados ? 'amarelo' : 'verde')}</div>`;
}

function htmlDegraus(t) {
  const maior = Math.max(...t.degraus.map((d) => d.alunos.length));
  const chip = (a) => `<button type="button" class="aluno-chip${a.contas.travado ? ' aluno-chip--travado' : ''}" data-ra="${esc(a.ra)}">${esc(a.nome)}${a.contas.travado ? ' (travado)' : ''}</button>`;
  return `<section class="cartao"><h2>Em que degrau está cada um</h2>
    <p class="suave">O aluno sobe quando acerta 8 de 10 em 2 dias. Em amarelo, quem treinou ${DIAS_TRAVADO} dias ou mais no mesmo degrau.</p>
    <ol class="degraus">${t.degraus.map((d) => `<li><span class="degraus__nome"><i>${d.numero}</i>${d.nome}</span>
      <span class="degraus__conta">${d.alunos.length}<span class="barra"><span class="barra__preenchida" style="width:${(d.alunos.length / maior) * 100}%"></span></span></span>
      <span class="degraus__alunos">${d.alunos.map(chip).join('')}</span></li>`).join('')}</ol>
    ${t.naoComecaram.length ? `<p class="suave degraus-faltam">Ainda não começaram: ${esc(t.naoComecaram.join(', '))}.</p>` : ''}</section>`;
}

const htmlErros = (t) => `<section class="cartao"><h2>Erros que mais aparecem</h2>${t.erros.length ? `
  <p class="suave">Últimas 4 semanas. No exemplo, a resposta errada vem riscada e a certa, em verde.</p>
  <div class="tabela-rolagem"><table class="tabela tabela-erros"><thead><tr><th>Erro</th><th>Exemplo</th><th class="num">Vezes</th><th class="num">Alunos</th></tr></thead>
    <tbody>${t.erros.slice(0, ERROS_NA_TELA).map((e) => `<tr><td><b>${esc(e.nome)}</b><br><span class="suave motivos">Degrau ${e.degrau}: ${t.degraus[e.degrau - 1].nome}</span></td>
      <td>${exemploDoErro(e)}</td><td class="num">${e.vezes}</td><td class="num">${e.alunos}</td></tr>`).join('')}</tbody></table></div>`
  : '<p class="suave">Nenhum erro conhecido nas últimas 4 semanas.</p>'}</section>`;

function linha({ ra, nome, contas: c }) {
  const quem = `<td><button type="button" class="link-aluno" data-ra="${esc(ra)}">${esc(nome)}</button></td>`;
  if (!c) return `<tr>${quem}<td>${pilula('Não começou', 'cinza')}</td><td class="num">-</td><td class="num">-</td><td>-</td></tr>`;
  return `<tr>${quem}<td>${c.degrau}. ${c.nome}${c.completo ? ` ${pilula('Completo', 'verde')}` : ''}</td><td class="num">${c.noDegrau}${c.travado ? ` ${pilula('Travado', 'amarelo')}` : ''}</td>
    <td class="num">${c.total}</td><td>${formatarDiaBr(c.ultimo)}</td></tr>`;
}

const htmlAlunos = (t) => `<section class="cartao"><h2>Alunos</h2><div class="tabela-rolagem"><table class="tabela" id="tabela-contas"><thead><tr><th>Aluno</th><th>Degrau</th>
  <th class="num">Dias no degrau</th><th class="num">Dias no total</th><th>Último treino</th></tr></thead><tbody>${t.alunos.map(linha).join('')}</tbody></table></div></section>`;

export async function renderizar(el) {
  const [base, config, conteudo] = await Promise.all([lerBase(), lerConfig(), carregarConteudo()]);
  const t = contasDaTurma(base, hoje());
  el.innerHTML = `<h1>Contas do dia</h1>${t.comecaram ? htmlCartoes(t) + htmlDegraus(t) + htmlErros(t) + htmlAlunos(t)
    : `<section class="cartao"><h2>Ninguém começou ainda</h2><p class="suave">Quando os alunos fizerem as Contas do dia (aba Praticar do app)
      e enviarem o progresso, os degraus e os erros aparecem aqui.</p></section>`}`;
  el.addEventListener('click', (e) => {
    const ra = e.target.closest('[data-ra]')?.dataset.ra;
    if (ra) abrirModalAluno(base.find((i) => i.aluno.ra === ra), calcularTurma(base, { tipo: 'inicio' }, hoje(), config).alunos.find((a) => a.ra === ra), conteudo.habilidades);
  });
}
