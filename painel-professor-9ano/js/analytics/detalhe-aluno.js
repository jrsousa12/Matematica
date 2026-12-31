// Dados do detalhe de um aluno (função pura, sem banco). Entrada: item de lerBase(), o resultado de calcularAluno
// e as habilidades do conteúdo 2027 (para os títulos e a ordem do ano).

import { listaDoAluno } from './habilidades.js';
import { visualDoAluno, nomeDoVisual } from './visuais.js';
import { pistaRapidas } from './pistas.js';
import { BADGES } from '../compartilhado/motor/conquistas-lista.js';
import { abertasDoAluno } from './abertas.js';
import { contasDoAluno } from './contas.js';
import { hoje } from '../util/datas.js';
import { desafiosParaFicha } from '../planejar/desafios.js';

// Nome de cada conquista do app (cópia da lista dele em js/compartilhado/).
export const NOMES_BADGES = Object.fromEntries(BADGES.map((b) => [b.id, b.titulo]));

export const TIPOS_SESSAO = {
  missao: 'Missão', desafio: 'Desafio', treino: 'Treino livre', mini_simulado: 'Mini-simulado',
  simulado_codigo: 'Simulado com código', diagnostica: 'Diagnóstica', ferias: 'Férias', revisao: 'Revisão com código',
  chefao: 'Chefão do bimestre', desafio_bimestre: 'Desafio do bimestre'
};
const RECENTES = 10;

export function montarDetalhe(item, calc, habilidades = []) {
  const recentes = [...item.sessoes].sort((a, b) => String(b.data).localeCompare(String(a.data))).slice(0, RECENTES)
    .map((s) => ({
      data: s.data, tipo: TIPOS_SESSAO[s.tipo] ?? s.tipo, codigo: s.codigo ?? null,
      habilidades: (s.habilidades ?? []).join(', '), acertos: s.acertos, total: s.total, xp: s.xp_ganho
    }));
  const conquistadas = new Set(item.badges.filter((b) => b.conquistada).map((b) => b.id));
  const badges = Object.entries(NOMES_BADGES).map(([id, nome]) => ({ id, nome, conquistada: conquistadas.has(id) }));
  const tempos = item.respostas.map((r) => r.tempo_seg).filter((t) => Number.isFinite(t));
  return {
    nome: item.aluno.nome, ra: item.aluno.ra, turma: item.aluno.turma_codigo,
    convertido: item.aluno.convertido_de === '1.0',
    progresso: item.progresso ?? {}, habilidades: listaDoAluno(item, habilidades), recentes, badges,
    liberadas: item.liberacao?.habilidades?.length ?? 0, visual: nomeDoVisual(visualDoAluno(item)),
    trilhaAdaptada: item.liberacao?.preferencias?.trilha_adaptada === true,
    desafios: desafiosParaFicha(item),
    abertas: abertasDoAluno(item),
    contas: contasDoAluno(item, hoje()),
    totalSessoes: item.sessoes.length, totalRespostas: item.respostas.length,
    tempoMedio: tempos.length ? Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null,
    pistaRapidas: pistaRapidas(item.respostas),
    exportacoes: item.export_log?.total_exportacoes ?? null,
    risco: calc.risco, faixa: calc.faixa, sessoesPorSemana: calc.sessoesPorSemana, acerto: calc.acerto,
    ultimaExportacao: calc.ultimaExportacao, diasSemExportar: calc.diasSemExportar
  };
}
