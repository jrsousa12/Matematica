// "Minhas colinhas" (F4.4). Funções puras: junta as lições das habilidades já abertas, por bimestre.
// Devolve [{ bimestre, habilidades: [{ codigo, titulo, licoes: [lição] }] }], na ordem do ano; só entram habilidades com lição.

import { ordenarHabilidades } from './liberacao.js';

export function agruparColinhas({ habilidades, licoes, liberadas }) {
  const abertas = new Set(liberadas.map((l) => l.codigo));
  const grupos = new Map();
  for (const h of ordenarHabilidades(habilidades)) {
    if (!abertas.has(h.codigo)) continue;
    const minhas = licoes.filter((l) => l.habilidade === h.codigo).sort((a, b) => a.id.localeCompare(b.id));
    if (!minhas.length) continue;
    if (!grupos.has(h.bimestre)) grupos.set(h.bimestre, { bimestre: h.bimestre, habilidades: [] });
    grupos.get(h.bimestre).habilidades.push({ codigo: h.codigo, titulo: h.titulo, licoes: minhas });
  }
  return [...grupos.values()];
}
