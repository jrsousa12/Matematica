// Stores IndexedDB do painel (Dexie carregado globalmente via vendor/dexie.min.js).
// Cada aluno é identificado pelo RA. Tabelas de dados do aluno têm chave composta [ra+...].
import { EM_TESTE } from '../util/ambiente.js';

/* global Dexie */

export const db = new Dexie(EM_TESTE ? 'painel_matematica_9ano_teste' : 'painel_matematica_9ano'); // tester: banco próprio

db.version(1).stores({
  config: 'key',
  alunos: 'ra, turma_codigo',
  progresso: 'ra',
  sessoes: '[ra+id], ra, data',
  respostas: '[ra+id], ra, bloco_id, respondida_em',
  dominio_bloco: '[ra+bloco_id], ra',
  badges: '[ra+id], ra',
  export_log_aluno: 'ra',
  import_log: '++id, lote_id, importado_em',
  import_snapshot: 'lote_id'
});

// Versão 2 (Fase 5): o painel passa a guardar tudo por habilidade (schema 2.0; arquivo 1.0 entra convertido).
// Os dados por bloco da versão 1 não servem mais: são apagados na troca (ainda não havia turma usando;
// basta importar de novo os arquivos dos alunos). A configuração fica.
export const TABELAS_APAGADAS_NA_V2 = ['alunos', 'progresso', 'sessoes', 'respostas', 'badges', 'export_log_aluno', 'import_log', 'import_snapshot'];

db.version(2).stores({
  sessoes: '[ra+id], ra, data, tipo, codigo',
  respostas: '[ra+id], ra, habilidade, questao_id, respondida_em',
  dominio_bloco: null,
  dominio_habilidade: '[ra+habilidade], ra, habilidade',
  resumo_respostas: '[ra+questao_id], ra, habilidade',
  liberacao_aluno: 'ra',
  simulados: 'codigo, criado_em'
}).upgrade(async (tx) => {
  for (const nome of TABELAS_APAGADAS_NA_V2) await tx.table(nome).clear();
});

// Versão 3 (Firebase N3): lista da chamada (nomes e termo, só neste computador) e os pacotes recebidos da nuvem.
db.version(3).stores({
  chamada: 'numero',
  nuvem_alunos: 'numero',
  nuvem_dias: '[numero+dia], numero'
});

// Versão 4 (F10.4): o que o aluno escreveu nas atividades abertas e a correção do professor (não é trocada na importação).
db.version(4).stores({
  abertas: '[ra+atividade+enviada_em], ra',
  correcoes: '[ra+atividade], ra'
});

// Versão 5: os erros que os alunos avisaram nas questões (um por aluno e questão).
db.version(5).stores({
  avisos: '[ra+questao_id], ra'
});

// Versão 6: anotações do professor na ficha de cada aluno (só neste computador e na cópia de segurança).
db.version(6).stores({
  notas: 'ra'
});

export const CONFIG_PADRAO = {
  turma_codigo: '9A-2027',
  turma_nome: '9º Ano A',
  meta_sessoes_semana: 3,
  dias_sem_estudar: 7,
  risco_acerto_minimo: 50,
  risco_dias_sem_exportar: 10
};

export async function garantirConfigPadrao() {
  for (const [key, value] of Object.entries(CONFIG_PADRAO)) {
    if (!(await db.config.get(key))) await db.config.put({ key, value });
  }
}

export async function lerConfig() {
  const linhas = await db.config.toArray();
  return { ...CONFIG_PADRAO, ...Object.fromEntries(linhas.map((l) => [l.key, l.value])) };
}
