// "Contas do dia" na ficha do aluno (A4) e o desenho do exemplo de erro, que a aba Contas também usa.
import { DEGRAUS } from '../compartilhado/motor/contas.js';
import { formatarDiaBr } from '../util/datas.js';
import { esc, pilula } from './comum.js';

const NA_FICHA = 5;
export const exemploDoErro = (e) => `<span class="erros-exemplo">${esc(e.conta)} = <s>${esc(e.errada)}</s> <b>${esc(e.certa)}</b></span>`;
const fato = (rotulo, valor) => `<div class="fato"><dt>${rotulo}</dt><dd>${valor}</dd></div>`;

function htmlErros(erros) {
  if (!erros.length) return '<p class="suave">Nenhum erro conhecido nas últimas 4 semanas.</p>';
  return `<ul class="lista-blocos erros-barra">${erros.slice(0, NA_FICHA).map((e) => `<li><span>${esc(e.nome)}<br>${exemploDoErro(e)}</span>
    <span class="barra"><span class="barra__preenchida" style="width:${(e.vezes / erros[0].vezes) * 100}%"></span></span>
    <span class="lista-blocos__valor">${e.vezes} ${e.vezes === 1 ? 'vez' : 'vezes'}</span></li>`).join('')}</ul>`;
}

export function htmlContasDoAluno(c) {
  if (!c) return '<h3>Contas do dia</h3><p class="suave">Ainda não fez as Contas do dia.</p>';
  return `<h3>Contas do dia</h3>
    ${c.travado ? `<p>${pilula('Travado', 'amarelo')} ${c.noDegrau} dias de treino neste degrau sem subir. Vale sentar com o aluno e ver uma conta juntos.</p>` : ''}
    ${c.completo ? `<p>${pilula('Caminho completo', 'verde')} Passou pelos 10 degraus e continua treinando com as contas misturadas.</p>` : ''}
    <div class="caminho" role="img" aria-label="Degrau ${c.degrau} de ${DEGRAUS.length}">${DEGRAUS.map((_, i) => `<span class="${c.completo || i + 1 < c.degrau ? 'ok' : i + 1 === c.degrau ? 'agora' : ''}">${i + 1}</span>`).join('')}</div>
    <dl class="fatos">${fato('Degrau de hoje', `${c.degrau}. ${c.nome}`)}${fato('Dias neste degrau', c.noDegrau)}${fato('Dias no total', c.total)}${fato('Último treino', formatarDiaBr(c.ultimo))}</dl>
    <h3>O que mais erra nas contas (últimas 4 semanas)</h3>${htmlErros(c.erros)}`;
}
