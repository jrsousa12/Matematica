// Parte "Números da turma" da tela Alunos: cartões de resumo, medalhas, acerto por semana e nota de participação.
// Só desenha; os cálculos estão em js/analytics/.
import { META_EXPORTACAO } from '../analytics/metrics.js';
import { alunosComPista } from '../analytics/pistas.js';
import { formatarDiaBr } from '../util/datas.js';
import { esc, numeroBr } from './comum.js';
import { cartaoOlimpiadas } from './olimpiadas-aluno.js';
import { htmlQuadroMedalhas } from './quadro-medalhas.js';
import { semanasDeRespostas, htmlGraficoSemanas } from './grafico-semanas.js';

function cartao(titulo, valor, detalhe, cor = '') {
  return `<div class="cartao resumo ${cor ? `resumo--${cor}` : ''}"><span class="resumo__titulo">${titulo}</span>
    <strong class="resumo__valor">${valor}</strong><span class="suave resumo__detalhe">${detalhe}</span></div>`;
}

// F12.4: alunos com muitas respostas erradas em até 4 s (pista de chute, não prova).
function cartaoPistas(lista) {
  const nomes = lista.slice(0, 3).map((a) => esc(a.nome)).join(', ') + (lista.length > 3 ? ` e mais ${lista.length - 3}` : '');
  return cartao('Pista de chute', lista.length, lista.length ? `${nomes}. Só pista: conversar com o aluno` : 'ninguém com muitas respostas erradas em até 4 s', lista.length ? 'amarelo' : 'verde');
}

function htmlCards(r, config, pistas, daTurma) {
  const uso = r.sessoesPorSemana === null ? '-' : numeroBr(r.sessoesPorSemana, 1);
  const corUso = r.sessoesPorSemana === null ? 'cinza' : r.sessoesPorSemana >= config.meta_sessoes_semana ? 'verde' : 'amarelo';
  return `<div class="grade-resumo">
    ${cartao('Alunos ativos', `${r.ativos} de ${r.total}`, 'com missão nos últimos 7 dias', r.ativos ? 'verde' : 'cinza')}
    ${cartao('Sessões por semana', uso, `por aluno ativo (meta ${config.meta_sessoes_semana})`, corUso)}
    ${cartao('Acerto médio', r.acertoMedio === null ? '-' : `${r.acertoMedio}%`, 'respostas do período', r.acertoMedio === null ? 'cinza' : r.acertoMedio >= 60 ? 'verde' : 'amarelo')}
    ${cartao('Não estão em dia', r.emRisco, 'precisam de você ou de acompanhamento', r.emRisco ? 'vermelho' : 'verde')}
    ${cartao('Envio da semana', r.taxaExportacao === null ? '-' : `${r.taxaExportacao}%`, `${r.exportaram} de ${r.total} nos últimos 7 dias (meta ${META_EXPORTACAO}%)`, r.taxaExportacao === null ? 'cinza' : r.taxaExportacao >= META_EXPORTACAO ? 'verde' : 'amarelo')}
    ${cartaoPistas(pistas)}
    ${cartaoOlimpiadas(daTurma, cartao)}
  </div>`;
}

// turma: calcularTurma(); base: lerBase(). O período é o escolhido na parte Lista.
export function htmlNumeros(turma, base, config) {
  const ras = new Set(turma.alunos.map((a) => a.ra));
  const daTurma = base.filter((i) => ras.has(i.aluno.ra));
  return `<p class="suave">Período: ${formatarDiaBr(turma.periodo.inicio)} a ${formatarDiaBr(turma.periodo.fim)}. Para mudar, use "Período e ordem", na Lista.</p>
    ${htmlCards(turma.resumo, config, alunosComPista(daTurma), daTurma)}
    ${htmlQuadroMedalhas(daTurma, daTurma[0]?.aluno?.turma_codigo ?? 'Turma')}
    ${htmlGraficoSemanas(semanasDeRespostas(base.flatMap((i) => i.respostas || [])))}`;
}
