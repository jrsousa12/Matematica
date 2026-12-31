// Contas do dia (A3): o treino e a rodada de hoje ficam em config "contas" (sem tabela nova no banco).
// Guarda a cada resposta: fechou o app no meio, continua de onde parou. Regras em motor/contas-treino.js.
// { treino, rodada: { dia, tipo: 'sondagem' | 'dia', numero, ids, respostas: [{ id, certa, codigo }], fim } }

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { contaDe, corrigirConta } from '../motor/contas.js';
import { comecarTreino, contaDaSondagem, contasDoDia, fecharDia, treinoNovo } from '../motor/contas-treino.js';
import { hoje } from '../util/datas.js';

const CHAVE = 'contas';
export const MOEDAS_CONTAS = 10; // só na primeira rodada do dia

const ler = async () => ({ treino: treinoNovo(), rodada: null, ...(await repo.obterConfig(CHAVE)) });
const semente = async () => { const p = await repo.obterPerfil(); return `${p?.ra || ''}|${p?.nome || ''}`; };

// A rodada de ontem que ficou pela metade some, sem perder nada. A sondagem continua no outro dia.
export async function obterContas() {
  const g = await ler();
  // Sondagem no meio, mas o treino já veio do outro celular: ela não vale mais (senão trocaria o degrau que ele tem).
  const vale = g.rodada?.tipo === 'sondagem' ? !g.treino.comecou || g.rodada.fim : g.rodada?.dia === hoje();
  return { ...g, rodada: vale ? g.rodada : null };
}

// Abre a rodada: continua a que está no meio ou monta outra (a sondagem, na primeira vez; depois, as 10 contas).
export async function abrirRodada() {
  const { treino, rodada } = await obterContas();
  if (rodada && !rodada.fim) return rodada;
  const dia = hoje(), quem = await semente(), numero = (rodada?.tipo === 'dia' ? rodada.numero : 0) + 1;
  const nova = treino.comecou
    ? { dia, tipo: 'dia', numero, ids: contasDoDia(treino, dia, `${quem}|${numero}`).map((c) => c.id), respostas: [], fim: null }
    : { dia, tipo: 'sondagem', numero, ids: [contaDaSondagem([], quem).id], respostas: [], fim: null };
  await repo.definirConfig(CHAVE, { treino, rodada: nova });
  return nova;
}

export const contaDaVez = (rodada) => contaDe(rodada.ids[rodada.respostas.length]);

// digitado = null: pulou (só na sondagem; vale como não saber). Devolve { correcao, rodada }, ou null se não é número.
export async function responderConta(digitado) {
  const quem = await semente();
  return db.transaction('rw', [db.config, db.progresso], async () => {
    const g = await ler(), conta = contaDaVez(g.rodada);
    const correcao = digitado === null ? { lida: true, certa: false, codigo: '', titulo: '', dica: '' } : corrigirConta(conta, digitado);
    if (!correcao.lida) return null;
    let { treino } = g;
    const rodada = { ...g.rodada, respostas: [...g.rodada.respostas, { id: conta.id, certa: correcao.certa, codigo: correcao.codigo }] };
    if (rodada.tipo === 'sondagem') {
      const proxima = contaDaSondagem(rodada.respostas, quem);
      if (proxima) rodada.ids = [...rodada.ids, proxima.id];
      else { if (!treino.comecou) treino = comecarTreino(treino, rodada.respostas); rodada.fim = { degrau: treino.degrau }; }
    } else if (rodada.respostas.length === rodada.ids.length) {
      const { treino: novo, ...fim } = fecharDia(treino, rodada.dia, rodada.respostas);
      treino = novo;
      rodada.fim = { ...fim, moedas: fim.valeu ? MOEDAS_CONTAS : 0 };
      if (fim.valeu) { const p = await repo.obterProgresso(); await repo.salvarProgresso({ ...p, moedas: (p.moedas || 0) + MOEDAS_CONTAS }); }
    }
    await repo.definirConfig(CHAVE, { treino, rodada });
    return { correcao, rodada };
  });
}

// App de teste: o professor toca num degrau e treina nele, sem esperar os dias.
export async function irParaDegrau(degrau) {
  const { treino } = await ler();
  await repo.definirConfig(CHAVE, { treino: { ...treino, comecou: true, completo: false, bons: [], degrau }, rodada: null });
}
