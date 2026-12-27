// Quanto falta para cada conquista e qual está mais perto (seção Conquistas do Perfil). Funções puras.

import { BADGES, GRUPOS_BADGES } from './gamification.js';

const numero = (id) => Number(id.split('_')[1]);

// contagens: { streak, dominadas, sequencia }. null = conquista sem número para contar.
export function progressoDaConquista(id, { streak = 0, dominadas = 0, sequencia = 0 } = {}) {
  const conta = id.startsWith('streak_') ? [streak, 'dias'] : id.startsWith('dominadas_') ? [dominadas, 'habilidades']
    : id === 'sequencia_10' ? [sequencia, 'acertos'] : null;
  if (!conta) return null;
  const meta = numero(id);
  const tem = Math.min(conta[0], meta);
  return { tem, meta, unidade: conta[1], percentual: Math.round((tem / meta) * 100) };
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
