// Troca de celular (Fase 3, parte 3i): lê um arquivo de exportação 2.0 e devolve os registros para o banco.
// Funções puras, sem banco. O último arquivo exportado leva o aluno de volta ao ponto em que estava
// (só se perde o que foi feito depois dessa exportação).

import { progressoInicial } from '../db/schema.js';
import { normalizarSelos } from '../motor/selos.js';
import { normalizarGanhos } from '../motor/acessorios.js';
import { normalizarFeitos } from '../motor/conquistas-contagem.js';
import { lerEnvios } from '../motor/abertas.js';
import { normalizarAvisos } from '../motor/avisos.js';
import { comResumoOlimpiadas, lerResumoOlimpiadas } from '../motor/olimpiadas-envio.js';
import { normalizarTreino } from '../motor/contas-juntar.js';
import { normalizarEscolhas } from '../motor/acabamentos.js';
import { treinoNovo } from '../motor/contas-treino.js';
import { VERSOES_2 } from './montador-2.js';

const LISTAS = ['sessoes', 'respostas', 'dominio_habilidade', 'badges'];

// Números e medalhas vão para a tela: texto no lugar deles é arquivo adulterado (poderia virar código na tela).
const numeros = (obj, nomes) => nomes.every((n) => obj?.[n] === undefined || obj[n] === null || Number.isFinite(obj[n]));
const DO_PROGRESSO = ['xp_total', 'nivel', 'moedas', 'streak_atual', 'streak_recorde', 'freezes_usados_semana', 'sequencia_acertos'];
const MEDALHAS = [undefined, null, 'bronze', 'prata', 'ouro'];
const adulterado = (s) => !numeros(s.progresso, DO_PROGRESSO) || !numeros(s.export_log, ['total_exportacoes'])
  || !s.sessoes.every((x) => numeros(x, ['xp_ganho', 'acertos', 'total']))
  || !s.dominio_habilidade.every((d) => MEDALHAS.includes(d?.medalha));

// O que vem da nuvem (N4) passa pela mesma conferência do arquivo.
export const arquivoIntegro = (s) => Boolean(s?.perfil?.ra && s.progresso) && LISTAS.every((l) => Array.isArray(s[l])) && !adulterado(s);

// Devolve { ok: true, snapshot } ou { ok: false, erro } com a mensagem para o aluno.
export function lerExportacao(texto) {
  let s;
  try {
    s = JSON.parse(String(texto ?? '').trim());
  } catch {
    return { ok: false, erro: 'O arquivo não é válido (pode estar incompleto). Peça o arquivo de novo ou exporte outra vez.' };
  }
  if (!s || typeof s !== 'object' || s.schema_version === undefined) {
    return { ok: false, erro: 'Este não é um arquivo de progresso do app.' };
  }
  if (!VERSOES_2.includes(s.schema_version)) {
    return { ok: false, erro: `Este arquivo é de uma versão antiga do app (${s.schema_version}). Fale com o professor.` };
  }
  if (!s.perfil?.nome || !s.perfil?.ra || !s.turma_codigo || !s.progresso || LISTAS.some((l) => !Array.isArray(s[l]))) {
    return { ok: false, erro: 'O arquivo está incompleto. Exporte de novo no celular antigo.' };
  }
  if (adulterado(s)) return { ok: false, erro: 'O arquivo foi alterado e não pode ser restaurado. Exporte de novo no celular antigo.' };
  return { ok: true, snapshot: s };
}

// habilidades: lista do conteúdo ({ codigo, bimestre }) para saber de qual bimestre foi cada diagnóstica.
export function paraBanco(s, habilidades = []) {
  const bimestre = new Map(habilidades.map((h) => [h.codigo, h.bimestre]));
  const diagnostica = {};
  for (const x of s.sessoes.filter((y) => y.tipo === 'diagnostica')) {
    const b = bimestre.get((x.habilidades || [])[0]);
    if (b) diagnostica[b] = String(x.data).slice(0, 10);
  }
  const quando = String(s.exported_at).slice(0, 10);
  return {
    perfil: { nome: s.perfil.nome, ra: s.perfil.ra, turma_codigo: s.turma_codigo, criado_em: s.perfil.criado_em ?? s.exported_at },
    progresso: { ...progressoInicial(), ...s.progresso },
    sessoes: s.sessoes,
    respostas: s.respostas,
    dominio: s.dominio_habilidade,
    revisao: s.revisao || [],
    badges: s.badges.map((b) => ({ ...b, conquistada: true })),
    exportLog: s.export_log ?? null,
    config: {
      codigos_liberacao: (s.liberacao?.codigos || []).map((codigo) => ({ codigo, em: quando })),
      preferencias: s.preferencias || {},
      diagnostica_feita: diagnostica,
      ...(s.loja ? { loja: s.loja } : {}),
      ...(s.desafios?.length ? { desafios: Object.fromEntries(s.desafios.map((d) => [d.codigo, d])) } : {}),
      ...(s.avisos ? { avisos: normalizarAvisos(s.avisos) } : {}),
      ...(lerResumoOlimpiadas(s.olimpiadas) ? { olimpiadas: comResumoOlimpiadas(null, lerResumoOlimpiadas(s.olimpiadas)) } : {}),
      abertas: lerEnvios(s.abertas), // sempre: sem o campo, as respostas que estavam no celular saem
      contas: s.contas ? { treino: normalizarTreino(s.contas) ?? treinoNovo(), rodada: null } : null, // sempre, pelo mesmo motivo
      ...(s.selos ? { selos: normalizarSelos(s.selos) } : {}),
      ...(s.bau ? { cartas_bau: [s.bau.cartas ?? []].flat().map(String), acessorios: normalizarGanhos(s.bau.acessorios) } : {}),
      ...(s.acabamentos ? { acabamentos: normalizarEscolhas(s.acabamentos) } : {}),
      ...(s.feitos ? { feitos: normalizarFeitos(s.feitos) } : {})
    }
  };
}
