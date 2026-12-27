// CRUD de progresso, sessao_atual, configuracoes e eventos.

import { db, CHAVE_ALUNO, CONFIG_PADRAO, progressoInicial } from './schema.js';
import { isoLocal } from '../util/datas.js';

// ---------- Perfil ----------
export async function obterPerfil() {
  return db.perfil.get(CHAVE_ALUNO);
}

export async function salvarPerfil(dados) {
  await db.perfil.put({ key: CHAVE_ALUNO, ...dados });
}

// ---------- Progresso ----------
export async function obterProgresso() {
  const p = await db.progresso.get(CHAVE_ALUNO);
  return p ? { ...progressoInicial(), ...p } : progressoInicial();
}

export async function salvarProgresso(progresso) {
  await db.progresso.put({ ...progresso, key: CHAVE_ALUNO });
}

// Grava só os campos que mudaram entre antes e depois, por cima do que está no banco agora: moedas ou XP ganhos enquanto
// a conta era feita não se perdem.
export async function mudarProgresso(antes, depois) {
  const campos = Object.fromEntries(Object.entries(depois).filter(([k, v]) => v !== antes[k]));
  await db.transaction('rw', [db.progresso], async () => salvarProgresso({ ...await obterProgresso(), ...campos }));
}

// ---------- Config ----------
export async function obterConfig(chave) {
  const reg = await db.config.get(chave);
  return reg ? reg.value : CONFIG_PADRAO[chave];
}

export async function definirConfig(chave, valor) {
  await db.config.put({ key: chave, value: valor });
}

export async function obterSessaoAtual() {
  return obterConfig('sessao_atual');
}

export async function salvarSessaoAtual(sessao) {
  await definirConfig('sessao_atual', sessao);
}

// ---------- Historico ----------
export async function listarRespostas() {
  return db.respostas.orderBy('respondida_em').toArray();
}

export async function listarSessoes() {
  return db.sessoes.orderBy('data').toArray();
}

export async function listarBadges() {
  return db.badges.toArray();
}

export async function salvarBadges(badges) {
  if (badges.length) await db.badges.bulkPut(badges);
}

// ---------- Eventos ----------
export async function registrarEvento(tipo, payload = {}) {
  try {
    await db.eventos.add({ tipo, payload, data: isoLocal() });
  } catch (e) {
    // Eventos sao auxiliares; falha aqui nunca bloqueia o aluno.
  }
}

// ---------- Exportacao ----------
export async function obterExportLog() {
  const reg = await db.export_log.get(CHAVE_ALUNO);
  return reg || { key: CHAVE_ALUNO, ultima_exportacao: null, total_exportacoes: 0 };
}

export async function registrarExportacao(quando) {
  const atual = await obterExportLog();
  const novo = { key: CHAVE_ALUNO, ultima_exportacao: quando, total_exportacoes: atual.total_exportacoes + 1 };
  await db.export_log.put(novo);
  return novo;
}
