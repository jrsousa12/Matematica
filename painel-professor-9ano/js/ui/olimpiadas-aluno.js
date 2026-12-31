// Olimpíadas (OBMEP e OLITEF) na ficha do aluno e no quadro da turma, pelo resumo que vem na exportação.
import { formatarDiaBr } from '../util/datas.js';
import { esc } from './comum.js';

const PROVAS = { obmep: 'OBMEP', olitef: 'OLITEF' };
const nome = (p) => PROVAS[p] ?? p.toUpperCase();

export function htmlOlimpiadas(r) {
  if (!r) return '';
  const linhas = Object.keys({ ...PROVAS }).map((p) => {
    const certas = r.certas.filter((id) => id.startsWith(`${p}_`)).length;
    const simulados = r.simulados.filter((s) => s.chave.startsWith(`${p}:`)).map((s) =>
      `Simulado ${s.chave.split(':')[1]}: melhor ${s.melhor}${s.maximo ? ` de ${s.maximo}` : ''} pontos${s.dia ? ` (${formatarDiaBr(s.dia)})` : ''}`);
    if (!certas && !simulados.length) return '';
    return `<div class="fato"><dt>${esc(nome(p))}</dt><dd>${certas} ${certas === 1 ? 'questão acertada' : 'questões acertadas'}${simulados.map((s) => `<br>${esc(s)}`).join('')}</dd></div>`;
  }).join('');
  return linhas ? `<h3>Olimpíadas</h3><dl class="fatos">${linhas}</dl>` : '';
}

// Quantos alunos da turma já acertaram alguma questão ou fizeram simulado.
export function cartaoOlimpiadas(daTurma, cartao) {
  const n = daTurma.filter((i) => i.progresso?.olimpiadas).length;
  return cartao('Olimpíadas', n, n ? `${n === 1 ? 'aluno treinando' : 'alunos treinando'}. Os detalhes estão na ficha` : 'ninguém treinou ainda', n ? 'verde' : 'cinza');
}
