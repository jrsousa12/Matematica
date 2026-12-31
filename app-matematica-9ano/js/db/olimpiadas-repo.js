// Olimpíadas (B2) no aparelho: config "olimpiadas" (sem tabela nova). Guarda a cada resposta: fechou o app, continua de onde parou.
// { certas: { id: true }, erradas: { id: true } (voltam depois das novas), temas: { 'obmep:contagem': true (moedas dadas) }, treinos: { 'obmep:contagem': { ids, respostas, fim } },
//   simulados: { 'obmep:1': { aberto: { respostas, usado, atual } | null, ultimo: { ...resultado, respostas, dia, usado }, melhor } } }
// Regras em motor/olimpiadas.js. Na exportação e na nuvem vai só o resumo (motor/olimpiadas-envio.js).
import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { carregarOlimpiadas } from '../util/extras.js';
import { MOEDAS_SIMULADO, MOEDAS_TEMA, corrigirSimulado, doSimulado, doTema, idsDoTreino, quantasCertas } from '../motor/olimpiadas.js';
import { hoje } from '../util/datas.js';

const CHAVE = 'olimpiadas';
const ler = async () => ({ certas: {}, erradas: {}, temas: {}, treinos: {}, simulados: {}, ...(await repo.obterConfig(CHAVE)) });
export const obterOlimpiadas = async () => ({ questoes: await carregarOlimpiadas(), estado: await ler() });

// Uma transação por mudança: dois toques seguidos não se apagam. tarefa(estado) muda o estado e devolve { moedas?, ... }.
const mudar = (tarefa) => db.transaction('rw', [db.config, db.progresso], async () => {
  const estado = await ler(), r = tarefa(estado);
  await repo.definirConfig(CHAVE, estado);
  if (r.moedas) { const p = await repo.obterProgresso(); await repo.salvarProgresso({ ...p, moedas: (p.moedas || 0) + r.moedas }); }
  return r;
});

// ---- Treino por tema
export async function abrirTreino(prova, tema) {
  const questoes = doTema(await carregarOlimpiadas(), prova, tema), chave = `${prova}:${tema}`;
  return mudar((e) => {
    const t = e.treinos[chave], sumiu = t?.ids.some((id) => !questoes.some((q) => q.id === id)); // questão retirada do banco
    if (!t || t.fim || sumiu) e.treinos[chave] = { ids: idsDoTreino(questoes, e.certas, e.erradas), respostas: [], fim: null };
    return e.treinos[chave];
  });
}

export async function responderTreino(q, letra) {
  const questoes = doTema(await carregarOlimpiadas(), q.prova, q.tema), chave = `${q.prova}:${q.tema}`;
  return mudar((e) => {
    const t = e.treinos[chave], certa = letra === q.correta;
    t.respostas.push({ id: q.id, letra, certa });
    if (certa) e.certas[q.id] = true;
    else e.erradas[q.id] = true;
    if (t.respostas.length < t.ids.length) return { treino: t, certa };
    const completo = quantasCertas(questoes, e.certas) === questoes.length, moedas = completo && !e.temas[chave] ? MOEDAS_TEMA : 0;
    if (moedas) e.temas[chave] = true;
    t.fim = { acertos: t.respostas.filter((r) => r.certa).length, total: t.ids.length, certas: quantasCertas(questoes, e.certas), doTema: questoes.length, moedas };
    return { treino: t, certa, moedas };
  });
}

// ---- Simulado: respostas livres até entregar, com o tempo usado
export const abrirSimulado = (prova, caderno) => mudar((e) => {
  const chave = `${prova}:${caderno}`, s = e.simulados[chave] ?? {};
  if (!s.aberto) s.aberto = { respostas: {}, usado: 0, atual: 0 };
  e.simulados[chave] = s;
  return s.aberto;
});

// mudanca: { respostas?, usado?, atual? }. Depois de entregue, não muda nada (relógio que ainda ia gravar).
export const guardarSimulado = (prova, caderno, mudanca) => mudar((e) => {
  const s = e.simulados[`${prova}:${caderno}`];
  if (s?.aberto) Object.assign(s.aberto, mudanca);
  return {};
});

export async function entregarSimulado(prova, caderno) {
  const questoes = doSimulado(await carregarOlimpiadas(), prova, caderno);
  return mudar((e) => {
    const s = e.simulados[`${prova}:${caderno}`];
    if (!s?.aberto) return {}; // já entregue (toque duplo ou tempo que acabou junto)
    const { respostas, usado } = s.aberto, r = corrigirSimulado(questoes, respostas), moedas = s.ultimo || s.melhor != null ? 0 : MOEDAS_SIMULADO; // melhor: feito antes em outro celular
    questoes.forEach((q) => { if (respostas[q.id] === q.correta) e.certas[q.id] = true; });
    s.melhor = Math.max(s.melhor ?? 0, r.pontos);
    s.ultimo = { ...r, respostas, usado, dia: hoje(), moedas };
    s.aberto = null;
    return { moedas };
  });
}
