// Treino relâmpago no app (F5.4/F5.5): cria a sessão cronometrada. A sessão é um "treino" comum (não muda a exportação)
// com o campo `relampago` (o relógio). Não dá XP nem moedas, como o "refazer os erros".

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { criarSessao } from './sessao.js';
import { montarRelampago, novoRelogio, descontar, habilidadesRelampago } from './relampago.js';

export async function iniciarRelampago(habilidade = null) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('treino', montarRelampago(await hab.carregarEstado(), habilidade), { relampago: novoRelogio() });
}

// Guarda quanto tempo falta (a cada resposta e ao pausar), para o aluno retomar de onde parou.
export async function guardarRestante(restanteMs) {
  const s = await repo.obterSessaoAtual();
  if (!s?.relampago) return;
  await repo.salvarSessaoAtual({ ...s, relampago: { ...s.relampago, restante_ms: restanteMs } });
}

export const restanteDaSessao = (sessao, passouMs = 0) => descontar(sessao.relampago.restante_ms, passouMs);

// Lista da aba Praticar (P2b): habilidades abertas que têm relâmpago, a última praticada primeiro.
export async function listaRelampago() {
  return habilidadesRelampago(await hab.carregarEstado());
}
