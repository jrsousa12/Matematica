// Quadro da turma por medalha (P5e). Só conta quantos alunos têm cada uma: não ordena nem compara alunos.
// Funções puras. item = item de lerBase() (com item.badges do aluno).

export const COLUNAS_MEDALHAS = [
  { id: 'constancia7', titulo: 'Constância 7+', ids: ['streak_7', 'streak_14', 'streak_30', 'streak_60'] },
  { id: 'constancia30', titulo: 'Constância 30+', ids: ['streak_30', 'streak_60'] },
  { id: 'virou_o_jogo', titulo: 'Virou o jogo', ids: ['virou_o_jogo'] },
  { id: 'caderno_limpo', titulo: 'Caderno limpo', ids: ['caderno_limpo'] }
];

// { total, colunas: [{ id, titulo, alunos }] }; "alunos" = quantos têm pelo menos uma das medalhas da coluna.
export function contarMedalhas(itens) {
  const colunas = COLUNAS_MEDALHAS.map((c) => ({ id: c.id, titulo: c.titulo, alunos: 0 }));
  for (const item of itens) {
    const tem = new Set((item.badges || []).filter((b) => b.conquistada).map((b) => b.id));
    COLUNAS_MEDALHAS.forEach((c, i) => { if (c.ids.some((id) => tem.has(id))) colunas[i].alunos += 1; });
  }
  return { total: itens.length, colunas };
}
