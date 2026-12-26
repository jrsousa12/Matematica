// Cartas colecionáveis de matemáticos e matemáticas (F7.6) + Ranking no aparelho (F7.4).

import { nivelDaCarta } from './acabamentos.js';
import { TUDO_LIBERADO } from '../util/ambiente.js';

// Os textos ficam em js/data/cartas.json (o professor edita). Funções puras: recebem a lista de cartas.

// Acertos que contam para as cartas: toda resposta certa, menos as da avaliação diagnóstica.
// No app de teste entram acertos de sobra (2 vezes a maior meta), para todas as cartas terem os 3 acabamentos.
export const ACERTOS_DE_TESTE = 2000;
export function contarAcertos(respostas = [], teste = TUDO_LIBERADO) {
  return respostas.filter((r) => r.correta && r.origem !== 'diagnostica').length + (teste ? ACERTOS_DE_TESTE : 0);
}

// doBau = ids das cartas que vieram do baú (P5d, config "cartas_bau"): ganhas antes de chegar aos acertos.
// nivel: 0 bloqueada, 1 a 3 = acabamentos liberados.
export function cartasDesbloqueadas(cartas = [], totalAcertos = 0, doBau = []) {
  return [...cartas].sort((a, b) => a.meta - b.meta).map((c) => {
    const nivel = nivelDaCarta(c.meta, totalAcertos, doBau.includes(c.id));
    return { ...c, nivel, ganha: nivel > 0 };
  });
}

// Cartas cuja meta foi alcançada entre `antes` (exclusive) e `depois` (inclusive): as ganhas nesta sessão.
// A que já veio do baú não aparece de novo como "Carta nova!".
export function cartasNovas(cartas = [], antes = 0, depois = 0, doBau = []) {
  return cartas.filter((c) => c.meta > antes && c.meta <= depois && !doBau.includes(c.id)).sort((a, b) => a.meta - b.meta);
}

// Ids das cartas que o aluno ainda não tem (o baú só sorteia entre elas).
export const cartasQueFaltam = (cartas = [], total = 0, doBau = []) =>
  cartasDesbloqueadas(cartas, total, doBau).filter((c) => !c.ganha).map((c) => c.id);

// Próxima carta a ganhar pelos acertos e quantos faltam (null quando já tem todas). Pula as que vieram do baú.
export function proximaCarta(cartas = [], total = 0, doBau = []) {
  const c = [...cartas].sort((a, b) => a.meta - b.meta).find((x) => x.meta > total && !doBau.includes(x.id));
  return c ? { carta: c, faltam: c.meta - total } : null;
}

// F7.4: melhores marcas do aluno neste aparelho.
export function rankingAparelho(sessoes = [], progresso = {}, recordeRelampago = null) {
  const topXp = [...sessoes].sort((a, b) => (b.xp_ganho || 0) - (a.xp_ganho || 0)).slice(0, 5);
  const melhorPct = [...sessoes]
    .filter((s) => s.total >= 5)
    .map((s) => ({ ...s, pct: Math.round((s.acertos / s.total) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.total - a.total)
    .slice(0, 3);
  return {
    xpTotal: progresso.xp_total || 0,
    maiorSequencia: progresso.streak_recorde || 0,
    recordeRelampago: recordeRelampago?.acertos || 0,
    topXp,
    melhorPct
  };
}
