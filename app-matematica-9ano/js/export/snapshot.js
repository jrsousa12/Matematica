// Exportação do progresso no schema 2.0 (ano por habilidades): gera o arquivo, baixa, compartilha ou copia.
// O formato está em materiais/schema-2.0.md; a montagem (função pura) fica em montador-2.js.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { obterMeta } from '../db/seed.js';
import { isoLocal, hoje } from '../util/datas.js';
import { montarSnapshot2, SCHEMA_VERSION_2 } from './montador-2.js';
import { normalizarTreino } from '../motor/contas-juntar.js';
import { montarLiberacao } from '../motor/liberacao.js';
import { listarDesafios } from '../db/desafio-repo.js';
import { acessoriosGanhos, cartasDoBau } from '../db/bau-repo.js';
import { obterEscolhas } from '../db/acabamentos-repo.js';
import { obterEnvios } from '../db/abertas-repo.js';
import { obterAvisos } from '../db/avisos-repo.js';
import { resumoOlimpiadas } from '../motor/olimpiadas-envio.js';
import { obterFeitos } from '../db/conquistas-repo.js';
import { lerVisual, visuaisLiberados } from '../db/preferencias.js';

export const SCHEMA_VERSION = SCHEMA_VERSION_2;

// perfilNovo: só no celular que está recebendo o progresso da nuvem e ainda não tem cadastro (N4).
export async function gerarSnapshot(perfilNovo = null) {
  const [meta, conteudo, perfil, estado, sessoes, badges, log, preferencias, loja, desafios, selos, cartas, acessorios, acabamentos, feitos, abertas, contas, avisos, olimpiadas] = await Promise.all([
    obterMeta(), hab.obterMetaConteudo(), repo.obterPerfil(), hab.carregarEstado(), repo.listarSessoes(),
    repo.listarBadges(), repo.obterExportLog(), repo.obterConfig('preferencias'), repo.obterConfig('loja'), listarDesafios(),
    repo.obterConfig('selos'), cartasDoBau(), acessoriosGanhos(), obterEscolhas(), obterFeitos(), obterEnvios(), repo.obterConfig('contas'), obterAvisos(), repo.obterConfig('olimpiadas')
  ]);
  return montarSnapshot2({
    quando: isoLocal(),
    meta: { app_version: meta.app_version, content_version: conteudo.content_version },
    perfil: perfil ?? perfilNovo,
    progresso: estado.progresso,
    liberacao: montarLiberacao({ liberadas: estado.liberadas, calendario: estado.calendario, codigos: estado.codigos }),
    preferencias: { ...(preferencias || {}), visual: lerVisual(visuaisLiberados()) }, // visual: parte D do V6 (no principal, sempre a Constelação: P1e)
    sessoes,
    respostas: estado.respostas,
    dominio: estado.dominio,
    revisao: estado.fila,
    badges,
    log,
    loja,
    desafios,
    selos,
    bau: { cartas, acessorios },
    acabamentos,
    feitos,
    abertas,
    avisos,
    olimpiadas: resumoOlimpiadas(olimpiadas),
    contas: normalizarTreino(contas?.treino)
  });
}

export function nomeArquivo(snapshot) {
  const turma = String(snapshot.turma_codigo).replace(/[^A-Za-z0-9-]/g, '');
  const ra = String(snapshot.perfil.ra).replace(/[^A-Za-z0-9-]/g, '');
  return `${turma}_${ra}_${hoje()}.json`;
}

export function serializar(snapshot) {
  return JSON.stringify(snapshot, null, 2);
}

// Tenta baixar como arquivo. Retorna true se o download foi disparado.
export function baixar(snapshot) {
  try {
    const blob = new Blob([serializar(snapshot)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo(snapshot);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch (e) {
    return false;
  }
}

export function podeCompartilhar(snapshot) {
  try {
    if (!navigator.canShare) return false;
    const f = new File(['{}'], nomeArquivo(snapshot), { type: 'application/json' });
    return navigator.canShare({ files: [f] });
  } catch (e) {
    return false;
  }
}

// Compartilha o arquivo pelo menu nativo (WhatsApp, Drive, e-mail...).
export async function compartilhar(snapshot) {
  const arquivo = new File([serializar(snapshot)], nomeArquivo(snapshot), { type: 'application/json' });
  await navigator.share({ files: [arquivo], title: 'Progresso de Matemática' });
  return true;
}

export async function copiarTexto(texto, textarea) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch (e) { /* tenta o metodo alternativo */ }
  if (textarea) {
    textarea.focus();
    textarea.select();
    try { return document.execCommand('copy'); } catch (e) { return false; }
  }
  return false;
}

// Registra a exportacao no log local (chamar apos download, compartilhamento ou copia).
export async function confirmarExportacao(snapshot, meio) {
  const log = await repo.registrarExportacao(snapshot.exported_at);
  await repo.registrarEvento('exportacao', { meio });
  return log;
}
