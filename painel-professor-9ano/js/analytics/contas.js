// "Contas do dia" no painel (A4): em que degrau está cada aluno, os erros das últimas 4 semanas e quem travou.
// Funções puras. O treino vem conferido da importação (compartilhado/motor/contas-juntar.js).
import { DEGRAUS } from '../compartilhado/motor/contas.js';
import { DIAS_DE_ERROS } from '../compartilhado/motor/contas-treino.js';
import { diferencaDias, somarDias } from '../util/datas.js';
import { erroDaConta } from './contas-erros.js';

export const DIAS_TRAVADO = 6;
const SEMANA = 7;

// Dias de treino no degrau de agora: do mais novo para trás, até o dia em que ele treinou em outro degrau.
function diasNoDegrau(dias, degrau) {
  const degraus = Object.keys(dias).sort().reverse().map((d) => dias[d]), fim = degraus.findIndex((x) => x !== degrau);
  return fim < 0 ? degraus.length : fim;
}

// Do que mais aparece para o que menos aparece; empate, na ordem dos degraus.
const ordenar = (lista) => lista.sort((a, b) => b.vezes - a.vezes || a.degrau - b.degrau || a.nome.localeCompare(b.nome, 'pt-BR'));

function errosRecentes(erros, hojeDia) {
  const inicio = somarDias(hojeDia, -DIAS_DE_ERROS), soma = {};
  for (const [dia, lista] of Object.entries(erros)) if (dia > inicio) for (const [c, n] of Object.entries(lista)) soma[c] = (soma[c] ?? 0) + n;
  return ordenar(Object.entries(soma).map(([chave, vezes]) => ({ chave, vezes, ...erroDaConta(chave) })).filter((e) => e.nome));
}

// null: ainda não começou (ou o app dele é de antes das contas)
export function contasDoAluno(item, hojeDia) {
  const t = item.liberacao?.contas;
  if (!t) return null;
  const noDegrau = diasNoDegrau(t.dias, t.degrau);
  return { degrau: t.degrau, nome: DEGRAUS[t.degrau - 1].nome, completo: t.completo, noDegrau, total: Object.keys(t.dias).length,
    ultimo: t.ultimoDia, travado: !t.completo && noDegrau >= DIAS_TRAVADO, erros: errosRecentes(t.erros, hojeDia) };
}

export function contasDaTurma(base, hojeDia) {
  const alunos = base.map((i) => ({ ra: i.aluno.ra, nome: i.aluno.nome, contas: contasDoAluno(i, hojeDia) })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const comecaram = alunos.filter((a) => a.contas), travado = (a) => Boolean(a.contas?.travado), erros = new Map();
  for (const e of comecaram.flatMap((a) => a.contas.erros)) {
    const j = erros.get(e.chave) ?? { ...e, vezes: 0, alunos: 0 };
    erros.set(e.chave, { ...j, vezes: j.vezes + e.vezes, alunos: j.alunos + 1 });
  }
  return { alunos: [...alunos].sort((a, b) => travado(b) - travado(a)), comecaram: comecaram.length, naoComecaram: alunos.filter((a) => !a.contas).map((a) => a.nome),
    naSemana: comecaram.filter((a) => a.contas.ultimo && diferencaDias(a.contas.ultimo, hojeDia) < SEMANA).length,
    degraus: DEGRAUS.map((d, i) => ({ numero: i + 1, nome: d.nome, alunos: comecaram.filter((a) => a.contas.degrau === i + 1) })),
    travados: comecaram.filter(travado).length, erros: ordenar([...erros.values()]) };
}
