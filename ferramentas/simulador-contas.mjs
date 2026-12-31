// "Contas do dia" dos alunos fictícios (A4): treina com as regras de verdade do app e devolve o treino pronto para a
// exportação. Sorteio próprio, pelo código do aluno: não muda o resto do aluno fictício.
import { sorteioDe } from '../app-matematica-9ano/js/motor/embaralhar.js';
import { comecarTreino, contasDoDia, fecharDia, treinoNovo } from '../app-matematica-9ano/js/motor/contas-treino.js';
import { somarDias } from '../app-matematica-9ano/js/util/datas.js';

const UM_EM = 6; // um em cada 6 alunos ainda não começou

// acerto: chance de acertar cada conta. De inicio a fim (dias AAAA-MM-DD), treina em mais ou menos 2 de cada 5 dias.
export function treinoFicticio({ ra, acerto, inicio, fim }) {
  if (Number(ra) % UM_EM === 0) return null;
  const prox = sorteioDe(`contas|${ra}`);
  let treino = { ...comecarTreino(treinoNovo(), []), degrau: 1 + Math.floor(prox() * 4) };
  for (let dia = inicio; dia <= fim; dia = somarDias(dia, 1)) {
    if (prox() > 0.4) continue;
    treino = fecharDia(treino, dia, contasDoDia(treino, dia, ra).map((c) => {
      const certa = prox() < acerto, erro = c.erros[Math.floor(prox() ** 2 * c.erros.length)]; // os primeiros da lista saem mais
      return { id: c.id, certa, codigo: certa ? '' : erro?.codigo ?? '' };
    })).treino;
  }
  return treino.ultimoDia ? treino : null;
}
