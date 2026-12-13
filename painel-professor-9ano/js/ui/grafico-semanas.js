// Gráfico "Acerto por semana" (F11.5) em barras CSS puras, sem biblioteca externa.

function chaveSemana(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const dia = d.getDay() || 7;
  d.setDate(d.getDate() - dia + 1);
  return d.toISOString().slice(0, 10);
}

export function semanasDeRespostas(respostas = [], limite = 6) {
  const mapa = new Map();
  for (const r of respostas) {
    if (r.origem === 'diagnostica') continue;
    const sem = chaveSemana(r.respondida_em || r.data);
    if (!sem) continue;
    const cur = mapa.get(sem) || { semana: sem, total: 0, acertos: 0 };
    cur.total += 1;
    if (r.correta) cur.acertos += 1;
    mapa.set(sem, cur);
  }
  return [...mapa.values()]
    .sort((a, b) => a.semana.localeCompare(b.semana))
    .slice(-limite)
    .map((s) => ({
      ...s,
      pct: s.total ? Math.round((s.acertos / s.total) * 100) : 0,
      rotulo: s.semana.slice(5).split('-').reverse().join('/')
    }));
}

export function htmlGraficoSemanas(semanas, titulo = 'Acerto por semana') {
  if (!semanas.length) return '';
  return `<section class="cartao"><h2>${titulo}</h2>
    <div style="display:flex;align-items:flex-end;gap:0.75rem;height:130px;padding-top:1rem;">
      ${semanas.map((s) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:0.25rem;height:100%;justify-content:flex-end;">
        <span style="font-size:0.75rem;font-weight:700;">${s.pct}%</span>
        <div style="width:100%;max-width:44px;height:${Math.max(8, s.pct)}%;background:var(--primaria,#2563eb);border-radius:6px 6px 0 0;" title="${s.acertos}/${s.total}"></div>
        <span style="font-size:0.72rem;color:#64748b;">${s.rotulo}</span>
      </div>`).join('')}
    </div></section>`;
}
