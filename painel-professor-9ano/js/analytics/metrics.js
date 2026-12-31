// Métricas calculadas na leitura (funções puras, sem banco). Recebem os itens de lerBase().
// Sessão de prática = sessão do tipo "missao" (o desafio diário não conta para a métrica-norte).

import { diferencaDias, somarDias } from '../util/datas.js';
import { detectarRisco } from './risk-detector.js';
import { pausasDoEstado } from '../planejar/calendario.js';
import { dominioDoAluno } from './habilidades.js';

const DIAS_ATIVO = 7;
const DIAS_EXPORTACAO = 7; // "exportou na semana" = última exportação nos últimos 7 dias (contando hoje)
export const META_EXPORTACAO = 90; // taxa de exportação semanal da especificação (seção 1), em %

const dia = (iso) => String(iso).slice(0, 10);
const media = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : null);

// filtro: { tipo: 'inicio' | '30d' | 'personalizado', de, ate } (datas AAAA-MM-DD).
export function resolverPeriodo(filtro, itens, hojeDia) {
  if (filtro.tipo === '30d') return { inicio: somarDias(hojeDia, -29), fim: hojeDia };
  if (filtro.tipo === 'personalizado') {
    const inicio = filtro.de || '0000-01-01';
    const fim = filtro.ate || hojeDia;
    return inicio <= fim ? { inicio, fim } : { inicio: fim, fim: inicio };
  }
  const dias = itens.flatMap((i) => i.sessoes.map((s) => dia(s.data)));
  return { inicio: dias.length ? dias.reduce((a, b) => (a < b ? a : b)) : hojeDia, fim: hojeDia };
}

const noPeriodo = (iso, p) => dia(iso) >= p.inicio && dia(iso) <= p.fim;

// Faixas de uso da pesquisa: alta (>= 3 por semana), média (1 a 2), baixa (< 1).
export function faixaDeUso(sessoesPorSemana) {
  if (sessoesPorSemana >= 3) return 'alta';
  if (sessoesPorSemana >= 1) return 'media';
  return 'baixa';
}

function diasSemExportar(item, hojeDia) {
  const ultima = item.export_log?.ultima_exportacao ?? item.aluno.exported_at;
  return Math.max(0, diferencaDias(dia(ultima), hojeDia));
}

// Dias depois de "de" até "ate" que caem em férias, recesso ou feriado (Liberação, "pausas").
function diasDePausa(pausas, de, ate) {
  let n = 0;
  for (let d = somarDias(de, 1); pausas.length && d <= ate; d = somarDias(d, 1)) if (pausas.some((p) => d >= p.de && d <= p.ate)) n += 1;
  return n;
}

function calcularAluno(item, periodo, semanas, hojeDia, config) {
  const pausas = pausasDoEstado(config.liberacao ?? {});
  const missoes = item.sessoes.filter((s) => s.tipo === 'missao' && noPeriodo(s.data, periodo));
  const respostas = item.respostas.filter((r) => noPeriodo(r.respondida_em, periodo));
  const acertos = respostas.filter((r) => r.correta).length;
  const acerto = respostas.length ? Math.round((acertos / respostas.length) * 100) : null;
  const sessoesPorSemana = missoes.length / semanas;
  const limiteAtivo = somarDias(periodo.fim, -(DIAS_ATIVO - 1));
  const ativo = item.sessoes.some((s) => s.tipo === 'missao' && dia(s.data) >= limiteAtivo && dia(s.data) <= periodo.fim);
  const streak = item.progresso?.streak_atual ?? 0;
  const dominio = dominioDoAluno(item.dominio_habilidade);
  const exportar = diasSemExportar(item, hojeDia);
  const hojeMenos6 = somarDias(hojeDia, -6);
  const ate = (iso) => dia(iso) <= hojeDia;
  const todasMissoes = item.sessoes.filter((s) => s.tipo === 'missao' && ate(s.data));
  // Estudar é qualquer atividade: missão, treino, simulado, desafio ou resposta solta.
  const ultimoEstudo = [...item.sessoes.map((s) => s.data), ...item.respostas.map((r) => r.respondida_em)].filter(ate).map(dia).reduce((m, d) => (d > m ? d : m), '');
  const semana = item.respostas.filter((r) => dia(r.respondida_em) >= hojeMenos6 && ate(r.respondida_em));
  const sinais = {
    diasSemEstudar: ultimoEstudo ? diferencaDias(ultimoEstudo, hojeDia) : null,
    missoes7: todasMissoes.filter((s) => dia(s.data) >= hojeMenos6).length,
    respostas7: semana.length,
    acerto7: semana.length ? Math.round((semana.filter((r) => r.correta).length / semana.length) * 100) : null,
    diasSemExportar: exportar
  };
  const enviou = dia(item.export_log?.ultima_exportacao ?? item.aluno.exported_at);
  const parado = { estudo: ultimoEstudo ? diasDePausa(pausas, ultimoEstudo, hojeDia) : 0, envio: diasDePausa(pausas, enviou, hojeDia), semana: diasDePausa(pausas, somarDias(hojeDia, -7), hojeDia) };
  return {
    ra: item.aluno.ra, nome: item.aluno.nome, origem: item.aluno.origem ?? 'arquivo', sessoes: missoes.length, sessoesPorSemana,
    faixa: faixaDeUso(sessoesPorSemana), acerto, acertos, respostas: respostas.length, ativo, streak,
    ultimaExportacao: enviou, diasSemExportar: exportar,
    habilidadeAtual: item.progresso?.habilidade_atual ?? null, dominio,
    dominadas: Object.values(dominio).filter((d) => d.situacao === 'dominada').length,
    ...sinais, risco: detectarRisco(sinais, config, parado)
  };
}

// Resumo da turma para os 5 cards: ativos, sessões por semana (por aluno ativo), acerto médio, alunos em risco
// e taxa de exportação da semana (relativa a hoje, não ao período do filtro).
export function calcularTurma(itens, filtro, hojeDia, config) {
  const periodo = resolverPeriodo(filtro, itens, hojeDia);
  const semanas = Math.max(1, (diferencaDias(periodo.inicio, periodo.fim) + 1) / 7);
  const alunos = itens.map((i) => calcularAluno(i, periodo, semanas, hojeDia, config));
  const ativos = alunos.filter((a) => a.ativo);
  const totalRespostas = alunos.reduce((t, a) => t + a.respostas, 0);
  const totalAcertos = alunos.reduce((t, a) => t + a.acertos, 0);
  return {
    periodo, semanas, alunos,
    resumo: {
      total: alunos.length,
      ativos: ativos.length,
      sessoesPorSemana: media(ativos.map((a) => a.sessoesPorSemana)),
      acertoMedio: totalRespostas ? Math.round((totalAcertos / totalRespostas) * 100) : null,
      emRisco: alunos.filter((a) => a.risco.nivel !== 'ok').length,
      exportaram: alunos.filter((a) => a.diasSemExportar < DIAS_EXPORTACAO).length,
      taxaExportacao: alunos.length ? Math.round((alunos.filter((a) => a.diasSemExportar < DIAS_EXPORTACAO).length / alunos.length) * 100) : null
    }
  };
}
