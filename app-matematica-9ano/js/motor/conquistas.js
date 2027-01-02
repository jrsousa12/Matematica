// Quanto falta para cada conquista e qual está mais perto (Minha coleção > Conquistas). Funções puras.

import { BADGES, GRUPOS_BADGES, METAS } from './conquistas-lista.js';

// contagens: ver conquistas-contagem.js. null = conquista sem número para mostrar.
export function progressoDaConquista(id, contagens = {}) {
  const [campo, meta, unidade] = METAS[id] ?? [];
  if (!(meta > 1)) return null;
  const tem = Math.min(contagens[campo] || 0, meta);
  return { tem, meta, unidade, percentual: Math.round((tem / meta) * 100) };
}

// badges: lista do resumo do Perfil ({ id, conquistada, conquistada_em }) -> { grupos, ganhas, total, perto }.
export function resumoConquistas(badges, contagens) {
  const porId = new Map(badges.map((b) => [b.id, b]));
  const itens = new Map(BADGES.map((b) => {
    const ganha = Boolean(porId.get(b.id)?.conquistada);
    return [b.id, { ...b, ganha, data: porId.get(b.id)?.conquistada_em || null, progresso: ganha ? null : progressoDaConquista(b.id, contagens) }];
  }));
  const grupos = GRUPOS_BADGES.map((g) => {
    const lista = g.ids.map((id) => itens.get(id));
    return { id: g.id, titulo: g.titulo, itens: lista, ganhas: lista.filter((i) => i.ganha).length };
  });
  const perto = grupos.flatMap((g) => g.itens).filter((i) => i.progresso)
    .reduce((melhor, i) => (!melhor || i.progresso.tem / i.progresso.meta > melhor.progresso.tem / melhor.progresso.meta ? i : melhor), null);
  return { grupos, ganhas: grupos.reduce((s, g) => s + g.ganhas, 0), total: BADGES.length, perto };
}
