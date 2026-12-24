// Missão de férias: opcional, uma por dia, só nos dias de pausa do calendário. XP em dobro, sem valer a sequência.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { hoje } from '../util/datas.js';
import { pausaDe, montarFerias } from './ferias.js';
import { tamanhoDaMissao } from './missao.js';
import { criarSessao } from './sessao.js';

// null fora das pausas. Senão: { nome, volta, dias, feita, andamento, total, disponivel }.
export async function situacaoFerias() {
  // Primeiro só o calendário: carregar o estado (todo o banco de questões) fora das pausas atrasava a Início.
  const pausa = pausaDe(hoje(), (await hab.obterCalendario())?.pausas);
  if (!pausa) return null;
  const [estado, sessoes, atual] = await Promise.all([hab.carregarEstado(), repo.listarSessoes(), repo.obterSessaoAtual()]);
  const feita = sessoes.some((s) => s.tipo === 'ferias' && String(s.data).slice(0, 10) === estado.dia);
  return {
    ...pausa, dias: estado.progresso.streak_atual || 0, feita, andamento: atual?.tipo === 'ferias',
    total: tamanhoDaMissao(estado), disponivel: !feita && !atual && Boolean(montarFerias(estado))
  };
}

export async function iniciarFerias() {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  const s = await situacaoFerias();
  if (!s?.disponivel) return null;
  return criarSessao('ferias', montarFerias(await hab.carregarEstado()));
}
