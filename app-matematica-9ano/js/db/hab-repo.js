// Acesso ao banco do ano por habilidades (Fase 3): conteúdo 2027, domínio, revisão e liberação.
// O progresso comum (perfil, progresso, sessão atual, badges) continua em progress-repo.js.

import { db, CHAVE_ALUNO } from './schema.js';
import * as repo from './progress-repo.js';
import { hoje } from '../util/datas.js';
import { escolherCalendario } from '../motor/calendario-nuvem.js';
import { habilidadesLiberadas, lerCodigo } from '../motor/liberacao.js';

export const listarHabilidades = () => db.habilidades.orderBy('ordem').toArray()
  .then((l) => l.sort((a, b) => a.bimestre - b.bimestre || a.ordem - b.ordem));
// O banco de questões inteiro (mais de 5 mil) é lido uma vez por abertura e fica na memória: quem chama não pode mudar as
// questões. Lê de novo se a quantidade mudar ou depois de chegar conteúdo novo (esquecerQuestoes, chamado por seed-2027.js).
let guardadas = null; // { quantas, lista }
export const esquecerQuestoes = () => { guardadas = null; };
export async function listarQuestoesHab() {
  const quantas = await db.questoes_hab.count();
  if (guardadas?.quantas !== quantas) {
    const lista = db.questoes_hab.toArray().then(Object.freeze);
    guardadas = { quantas, lista };
    lista.catch(esquecerQuestoes); // leitura que falhou não fica guardada
  }
  return guardadas.lista;
}
export const obterQuestaoHab = (id) => db.questoes_hab.get(id);
export const idsDasDificeis = () => db.questoes_hab.where('dificuldade').equals('dificil').primaryKeys(); // só os ids: leve
export const listarLicoesHab = () => db.licoes_hab.toArray();
export const listarDominioHab = () => db.dominio_habilidade.toArray();
export const listarRevisao = () => db.revisao_hab.toArray();

export async function obterMetaConteudo() {
  const v = await db.meta.get('content_version_2027');
  return { content_version: v?.value ?? null };
}

// ---------- Liberação ----------
// A mais nova entre a que o professor publicou pelo painel (nuvem) e o arquivo calendario.json.
export const obterCalendario = async () => escolherCalendario(await repo.obterConfig('calendario'), await repo.obterConfig('calendario_nuvem'));
export const salvarCalendario = (calendario) => repo.definirConfig('calendario', calendario);
export const listarCodigos = () => repo.obterConfig('codigos_liberacao');
export const salvarCodigos = (lista) => repo.definirConfig('codigos_liberacao', lista);

// Guarda um código digitado pelo aluno. Devolve { ok, repetido, qtd } (ok = false quando o código não confere).
export async function aceitarCodigo(texto) {
  const lido = lerCodigo(texto);
  if (!lido.valido) return { ok: false };
  const lista = (await listarCodigos()) || [];
  if (lista.some((c) => c.codigo === lido.codigo)) return { ok: true, repetido: true, qtd: lido.qtd };
  await salvarCodigos([...lista, { codigo: lido.codigo, em: hoje() }]);
  return { ok: true, repetido: false, qtd: lido.qtd };
}

export async function liberadasHoje(habilidades) {
  const [calendario, codigos] = await Promise.all([obterCalendario(), listarCodigos()]);
  return {
    calendario, codigos: codigos || [],
    liberadas: habilidadesLiberadas({ habilidades, calendario: calendario || null, codigos: codigos || [], dia: hoje() })
  };
}

// Estado completo que o motor usa para montar e corrigir as sessões.
export async function carregarEstado() {
  const [habilidades, questoes, dominio, fila, respostas, progresso, preferencias] = await Promise.all([
    listarHabilidades(), listarQuestoesHab(), listarDominioHab(), listarRevisao(), repo.listarRespostas(),
    repo.obterProgresso(), repo.obterConfig('preferencias')
  ]);
  const lib = await liberadasHoje(habilidades);
  return { habilidades, questoes, dominio, fila, respostas, progresso, dia: hoje(), adaptada: preferencias?.trilha_adaptada === true, ...lib };
}

// Trilha adaptada: fica nas preferências do aluno (config), que já vão na exportação e voltam na troca de celular.
export async function definirTrilhaAdaptada(ligada) {
  await repo.definirConfig('preferencias', { ...(await repo.obterConfig('preferencias')), trilha_adaptada: Boolean(ligada) });
}

export const respostasDaSessao = (sessaoId) => db.respostas.where('sessao_id').equals(sessaoId).toArray();

// ---------- Gravação ----------
// Efeito de uma resposta, numa única transação (se o celular desligar, nada fica pela metade).
export async function gravarRespostaHab({ resposta, dominio, filaColocar, filaRemover, progresso, sessaoAtual }) {
  await db.transaction('rw', [db.respostas, db.dominio_habilidade, db.revisao_hab, db.progresso, db.config], async () => {
    await db.respostas.put(resposta);
    if (dominio) await db.dominio_habilidade.put(dominio);
    if (filaColocar.length) await db.revisao_hab.bulkPut(filaColocar);
    for (const chave of filaRemover) await db.revisao_hab.delete(chave);
    await db.progresso.put({ ...progresso, key: CHAVE_ALUNO });
    await db.config.put({ key: 'sessao_atual', value: sessaoAtual });
  });
}

export async function gravarConclusaoHab({ sessao, progresso, badges, dominios = [], config = {} }) {
  await db.transaction('rw', [db.sessoes, db.progresso, db.badges, db.config, db.dominio_habilidade], async () => {
    await db.sessoes.put(sessao);
    await db.progresso.put({ ...progresso, key: CHAVE_ALUNO });
    if (badges?.length) await db.badges.bulkPut(badges);
    if (dominios.length) await db.dominio_habilidade.bulkPut(dominios);
    for (const [chave, valor] of Object.entries(config)) await db.config.put({ key: chave, value: valor });
    await db.config.put({ key: 'sessao_atual', value: null });
  });
}

// Substitui todo o progresso pelo de um arquivo de exportação (troca de celular). Mantém o conteúdo.
export async function restaurarProgresso({ perfil, progresso, sessoes, respostas, dominio, revisao, badges, config, exportLog }) {
  const tabelas = [db.perfil, db.progresso, db.sessoes, db.respostas, db.dominio_habilidade, db.revisao_hab,
    db.badges, db.config, db.eventos, db.export_log];
  await db.transaction('rw', tabelas, async () => {
    await Promise.all([db.sessoes, db.respostas, db.dominio_habilidade, db.revisao_hab, db.badges, db.eventos,
      db.progresso, db.perfil, db.export_log].map((t) => t.clear()));
    await db.perfil.put({ key: CHAVE_ALUNO, ...perfil });
    await db.progresso.put({ key: CHAVE_ALUNO, ...progresso });
    await db.sessoes.bulkPut(sessoes);
    await db.respostas.bulkPut(respostas);
    await db.dominio_habilidade.bulkPut(dominio);
    await db.revisao_hab.bulkPut(revisao);
    await db.badges.bulkPut(badges);
    for (const [chave, valor] of Object.entries(config)) await db.config.put({ key: chave, value: valor });
    await db.config.put({ key: 'sessao_atual', value: null });
    if (exportLog) await db.export_log.put({ key: CHAVE_ALUNO, ...exportLog });
  });
}
