// Curiosidade do dia (F4.5). Funções puras: escolhem um fato por dia, sempre o mesmo no mesmo dia.
// Dados em js/data/curiosidades.json: { curiosidades: [{ id, texto, bimestre?, habilidade? }] }.
// Entram no sorteio as da habilidade atual, as do bimestre dela e as gerais (sem habilidade nem bimestre).

function numeroDoDia(dia) {
  const [a, m, d] = String(dia).split('-').map(Number);
  return Math.floor(Date.UTC(a, m - 1, d) / 86400000);
}

export function escolherCurioso(lista, { dia, habilidade, bimestre }) {
  if (!lista?.length) return null;
  const daHab = lista.filter((c) => habilidade && c.habilidade === habilidade);
  const doBim = lista.filter((c) => !c.habilidade && bimestre && c.bimestre === bimestre);
  const gerais = lista.filter((c) => !c.habilidade && !c.bimestre);
  // Mistura os três grupos (habilidade, bimestre, gerais) para variar de um dia para o outro sem repetir o mesmo fato.
  const grupos = [daHab, doBim, gerais].filter((g) => g.length);
  const pool = grupos.length ? grupos.flat() : lista;
  return pool[((numeroDoDia(dia) % pool.length) + pool.length) % pool.length];
}
