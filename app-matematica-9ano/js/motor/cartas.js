// Cartas colecionáveis de matemáticos e matemáticas (F7.6) + Ranking no aparelho (F7.4).

// Os textos ficam em js/data/cartas.json (o professor edita). Funções puras: recebem a lista de cartas.

// Acertos que contam para as cartas: toda resposta certa, menos as da avaliação diagnóstica.
export function contarAcertos(respostas = []) {
  return respostas.filter((r) => r.correta && r.origem !== 'diagnostica').length;
}

export function cartasDesbloqueadas(cartas = [], totalAcertos = 0) {
  return [...cartas].sort((a, b) => a.meta - b.meta).map((c) => ({ ...c, ganha: totalAcertos >= c.meta }));
}

// Cartas cuja meta foi alcançada entre `antes` (exclusive) e `depois` (inclusive): as ganhas nesta sessão.
export function cartasNovas(cartas = [], antes = 0, depois = 0) {
  return cartas.filter((c) => c.meta > antes && c.meta <= depois).sort((a, b) => a.meta - b.meta);
}

// Próxima carta a ganhar e quantos acertos faltam (null quando já tem todas).
export function proximaCarta(cartas = [], total = 0) {
  const c = [...cartas].sort((a, b) => a.meta - b.meta).find((x) => x.meta > total);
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
