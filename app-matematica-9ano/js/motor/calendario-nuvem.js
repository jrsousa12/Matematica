// Confere a liberação que veio da nuvem antes de usar: mesmo formato do calendario.json. Puro.
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const listaDe = (x, teste) => x === undefined || (Array.isArray(x) && x.length <= 200 && x.every((i) => i && typeof i === 'object' && teste(i)));

export function lerCalendarioNuvem(texto) {
  let c;
  try { c = JSON.parse(texto); } catch { return null; }
  if (!c || typeof c !== 'object' || !DIA.test(c.versao) || !Array.isArray(c.habilidades)) return null;
  const ok = listaDe(c.habilidades, (h) => typeof h.codigo === 'string' && DIA.test(h.desde))
    && listaDe(c.provas, (p) => DIA.test(p.data)) && listaDe(c.pausas, (p) => DIA.test(p.de));
  return ok ? c : null;
}
