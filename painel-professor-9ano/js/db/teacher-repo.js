// Acesso ao banco do painel: substituição atômica do snapshot de um aluno (por RA) e consultas.
// Nenhuma regra de validação aqui; só leitura e gravação. O snapshot já chega no formato 2.0
// (arquivo 1.0 é convertido antes, em batch-processor.js).

import { db } from './schema.js';
import { normalizarTreino } from '../compartilhado/motor/contas-juntar.js';
import { normalizarAvisos } from '../compartilhado/motor/avisos.js';
import { lerResumoOlimpiadas } from '../compartilhado/motor/olimpiadas-envio.js';

const TABELAS_DO_ALUNO = ['sessoes', 'respostas', 'dominio_habilidade', 'resumo_respostas', 'badges', 'abertas', 'avisos'];
const UNICAS = ['progresso', 'export_log_aluno', 'liberacao_aluno'];
export const TABELAS = ['alunos', ...UNICAS, ...TABELAS_DO_ALUNO, 'correcoes', 'notas'];

// Resumos de bimestres encerrados: um por questão (se vier repetido, soma).
function juntarResumos(lista) {
  const por = new Map();
  for (const r of lista) {
    const j = por.get(r.questao_id);
    if (!j) { por.set(r.questao_id, { ...r, escolhas: { ...r.escolhas } }); continue; }
    j.vezes += r.vezes;
    j.acertos += r.acertos;
    for (const [k, v] of Object.entries(r.escolhas)) j.escolhas[k] = (j.escolhas[k] ?? 0) + v;
  }
  return [...por.values()];
}

const tabelas = () => TABELAS.map((nome) => db[nome]);

// Converte o snapshot do app do aluno nas linhas do banco do painel.
export function snapshotParaLinhas(s, importadoEm) {
  const ra = s.perfil.ra.trim();
  const comRa = (lista) => lista.map((x) => ({ ...x, ra }));
  return {
    alunos: {
      ra,
      nome: s.perfil.nome.trim(),
      turma_codigo: s.turma_codigo,
      exported_at: s.exported_at,
      app_version: s.app_version ?? null,
      content_version: s.content_version ?? null,
      convertido_de: s.convertido_de ?? null,
      origem: s.origem ?? 'arquivo', // 'nuvem' ou 'arquivo'
      importado_em: importadoEm
    },
    progresso: { ...s.progresso, ra, olimpiadas: lerResumoOlimpiadas(s.olimpiadas) },
    export_log_aluno: s.export_log ? { ...s.export_log, ra } : null,
    liberacao_aluno: { ...(s.liberacao ?? {}), preferencias: s.preferencias ?? null, desafios: s.desafios ?? [], contas: normalizarTreino(s.contas), ra },
    sessoes: comRa(s.sessoes),
    respostas: comRa(s.respostas),
    dominio_habilidade: comRa(s.dominio_habilidade),
    resumo_respostas: comRa(juntarResumos(s.resumo_respostas ?? [])),
    badges: comRa(s.badges),
    abertas: comRa((s.abertas ?? []).map(({ atividade, texto, enviada_em }) => ({ atividade, texto, enviada_em }))),
    avisos: comRa(normalizarAvisos(s.avisos))
  };
}

// Lê tudo de um aluno (ou null se ele não existe). Serve de "foto" para o desfazer.
export async function lerAlunoCompleto(ra) {
  const aluno = await db.alunos.get(ra);
  if (!aluno) return null;
  const dados = { alunos: aluno };
  for (const nome of UNICAS) dados[nome] = (await db[nome].get(ra)) ?? null;
  for (const nome of TABELAS_DO_ALUNO) dados[nome] = await db[nome].where('ra').equals(ra).toArray();
  return dados;
}

export async function apagarAluno(ra) {
  await db.alunos.delete(ra);
  for (const nome of UNICAS) await db[nome].delete(ra);
  for (const nome of TABELAS_DO_ALUNO) await db[nome].where('ra').equals(ra).delete();
}

// O aluno sai do painel: vai junto a correção das atividades abertas, que a importação não troca.
export async function apagarDeVez(ra) {
  await apagarAluno(ra);
  await db.correcoes.where('ra').equals(ra).delete();
  await db.notas.delete(ra);
}

async function gravarLinhas(linhas) {
  await db.alunos.put(linhas.alunos);
  for (const nome of UNICAS) if (linhas[nome]) await db[nome].put(linhas[nome]);
  for (const nome of TABELAS_DO_ALUNO) await db[nome].bulkPut(linhas[nome] ?? []); // foto do "desfazer" de antes da tabela existir
}

// Substitui os dados do aluno pelo snapshot, tudo ou nada.
export function substituirSnapshot(snapshot, importadoEm) {
  const linhas = snapshotParaLinhas(snapshot, importadoEm);
  return db.transaction('rw', tabelas(), async () => {
    await apagarAluno(linhas.alunos.ra);
    await gravarLinhas(linhas);
  });
}

// Volta o aluno ao estado de antes (dados = foto de lerAlunoCompleto, ou null para remover).
export function restaurarAluno(ra, dados) {
  return db.transaction('rw', tabelas(), async () => {
    if (!dados) { await apagarDeVez(ra); return; }
    await apagarAluno(ra);
    await gravarLinhas(dados);
  });
}

// Lê a base inteira, agrupada por RA, para o painel calcular métricas.
export async function lerBase() {
  const [correcoes, notas, alunos, progresso, exportLog, liberacao, ...listas] = await Promise.all([
    db.correcoes.toArray(), db.notas.toArray(), db.alunos.toArray(), db.progresso.toArray(), db.export_log_aluno.toArray(), db.liberacao_aluno.toArray(),
    ...TABELAS_DO_ALUNO.map((nome) => db[nome].toArray())
  ]);
  const porRa = (lista) => {
    const mapa = new Map();
    for (const x of lista) {
      if (!mapa.has(x.ra)) mapa.set(x.ra, []);
      mapa.get(x.ra).push(x);
    }
    return mapa;
  };
  const unico = (lista) => new Map(lista.map((x) => [x.ra, x]));
  const [prog, log, lib] = [progresso, exportLog, liberacao].map(unico);
  const agrupadas = listas.map(porRa);
  const corrigidas = porRa(correcoes);
  return alunos.map((aluno) => {
    const item = {
      aluno,
      progresso: prog.get(aluno.ra) ?? null,
      export_log: log.get(aluno.ra) ?? null,
      liberacao: lib.get(aluno.ra) ?? null,
      correcoes: corrigidas.get(aluno.ra) ?? [],
      nota: notas.find((n) => n.ra === aluno.ra)?.texto ?? ''
    };
    TABELAS_DO_ALUNO.forEach((nome, i) => { item[nome] = agrupadas[i].get(aluno.ra) ?? []; });
    return item;
  });
}
