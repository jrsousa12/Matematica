// Junta no banco o que veio da nuvem (Firebase N4), tudo ou nada: ou entra o progresso inteiro, com as marcas do que já
// está na nuvem, ou nada muda. As regras de cada campo estão em motor/juntar.js.
// Config "nuvem_junta": { id (este celular), raiz (de qual aluno), outros (o que veio dos outros celulares) }.
import { db, CHAVE_ALUNO } from './schema.js';
import * as repo from './progress-repo.js';
import { lerNuvem, criarNuvem } from './nuvem-repo.js';
import { gravarVisual, IDS_VISUAIS } from './preferencias.js';
import { gravarEnvios } from './abertas-repo.js';
import { gerarSnapshot } from '../export/snapshot.js';
import { paraBanco } from '../export/restaurar-2.js';
import { contasParaEnviar, juntar, novoAparelho } from '../motor/juntar.js';
import { marcasDosDias } from '../motor/nuvem.js';
import { hoje, isoLocal } from '../util/datas.js';
import { obterCalendario } from './hab-repo.js';
import { comResumoOlimpiadas } from '../motor/olimpiadas-envio.js';

const CHAVE = 'nuvem_junta';
const lerJunta = async (raiz) => {
  const j = await repo.obterConfig(CHAVE);
  return j?.raiz === raiz ? j : { id: novoAparelho(), raiz };
};

// O arquivo deste celular com o que ele não leva quando vai para o professor.
async function arquivoLocal(perfilNovo) {
  const [arquivo, progresso, trofeus] = await Promise.all([gerarSnapshot(perfilNovo), repo.obterProgresso(), repo.obterConfig('trofeus_bimestre')]);
  return { ...arquivo, progresso: { ...arquivo.progresso, dias_congelados: progresso.dias_congelados }, trofeus };
}

// Para o envio: { arquivo, contas }.
export async function prepararEnvio(raiz) {
  const [{ trofeus, ...arquivo }, lida] = await Promise.all([arquivoLocal(), lerJunta(raiz)]);
  const junta = { ...lida, outros: lida.outros ?? {} };
  await repo.definirConfig(CHAVE, junta);
  const { dias_congelados: congelados, ...progresso } = arquivo.progresso;
  return { arquivo: { ...arquivo, progresso }, contas: { aparelhos: contasParaEnviar(arquivo, junta), trofeus, congelados } };
}

const diasDeEstudo = (a) => new Set([...a.sessoes.map((s) => s.data), ...a.respostas.map((r) => r.respondida_em)].map((x) => String(x).slice(0, 10))).size;
export const estudoGuardado = async () => { // para avisar antes de ligar: { xp, dias }
  const [sessoes, respostas, p] = await Promise.all([repo.listarSessoes(), repo.listarRespostas(), repo.obterProgresso()]);
  return { xp: p.xp_total, dias: diasDeEstudo({ sessoes, respostas }) };
};

async function gravarArquivo(a, preferencias) {
  const b = paraBanco(a);
  await db.perfil.put({ key: CHAVE_ALUNO, ...b.perfil });
  await repo.salvarProgresso({ ...await repo.obterProgresso(), ...a.progresso });
  await db.sessoes.bulkPut(b.sessoes);
  await db.respostas.bulkPut(b.respostas);
  await db.dominio_habilidade.bulkPut(b.dominio);
  await db.revisao_hab.clear();
  await db.revisao_hab.bulkPut(b.revisao);
  await db.badges.bulkPut(b.badges);
  const codigos = new Map([...b.config.codigos_liberacao, ...(await repo.obterConfig('codigos_liberacao'))].map((c) => [c.codigo, c]));
  const { loja, desafios, selos, cartas_bau, acessorios, acabamentos, feitos, avisos = [] } = b.config;
  const config = { avisos, loja, selos, cartas_bau, acessorios, acabamentos, feitos, desafios: desafios ?? {}, preferencias, trofeus_bimestre: a.trofeus, codigos_liberacao: [...codigos.values()] };
  for (const [chave, valor] of Object.entries(config)) await repo.definirConfig(chave, valor);
  if (a.contas) await repo.definirConfig('contas', { ...await repo.obterConfig('contas'), treino: a.contas }); // a rodada de hoje continua a deste celular
  await gravarEnvios(b.config.abertas);
  if (a.olimpiadas) await repo.definirConfig('olimpiadas', comResumoOlimpiadas(await repo.obterConfig('olimpiadas'), a.olimpiadas));
}

// Bimestre de cada diagnóstica feita no outro celular, para não pedir de novo.
async function marcarDiagnosticas(a) {
  const { diagnostica_feita: feitas } = paraBanco(a, await db.habilidades.toArray()).config;
  await repo.definirConfig('diagnostica_feita', { ...feitas, ...(await repo.obterConfig('diagnostica_feita')) });
}

// nuvem: arquivo remontado. dias: os que chegaram agora. marcas: { visto, cursor }. perfilNovo: celular sem cadastro.
// Devolve { chegou, daqui, agora: { xp, nivel, dias } } ou null se a ligação mudou no meio.
export async function juntarNoBanco({ uid, raiz, nuvem, dias, marcas, perfilNovo }) {
  const r = await db.transaction('rw', db.tables, async () => {
    const ligacao = await lerNuvem();
    if (ligacao?.uid !== uid) return null;
    const [local, junta, freeze, calendario] = await Promise.all([arquivoLocal(perfilNovo), lerJunta(raiz), repo.obterConfig('freeze_automatico'), obterCalendario()]);
    const j = juntar(local, nuvem, junta, { hoje: hoje(), freeze, pausas: calendario?.pausas });
    const primeira = !ligacao.visto;
    const { visual, ...daNuvem } = nuvem.preferencias ?? {};
    const minhas = (await repo.obterConfig('preferencias')) ?? {};
    await gravarArquivo(j.arquivo, primeira ? { ...daNuvem, ...minhas, trilha_adaptada: Boolean(daNuvem.trilha_adaptada || minhas.trilha_adaptada) } : minhas);
    await marcarDiagnosticas(j.arquivo);
    await repo.definirConfig(CHAVE, j.junta);
    const temNovidade = !primeira && (j.chegou.missoes || j.chegou.xp);
    await criarNuvem({ ...ligacao, ...marcas, recebido: true, enviados: { ...ligacao.enviados, ...marcasDosDias(dias) },
      ...(temNovidade ? { chegou: { em: isoLocal(), ...j.chegou } } : {}) });
    const p = j.arquivo.progresso;
    return { chegou: j.chegou, visual, daqui: local.progresso.xp_total, agora: { xp: p.xp_total, nivel: p.nivel, dias: diasDeEstudo(j.arquivo) } };
  });
  if (r && perfilNovo && IDS_VISUAIS.includes(r.visual)) gravarVisual(r.visual, IDS_VISUAIS); // celular novo abre com o visual de antes
  return r;
}
