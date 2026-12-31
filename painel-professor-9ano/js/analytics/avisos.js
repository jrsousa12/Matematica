// Avisos de erro agrupados por questão, para o cartão da aba Turma. Função pura.
// base: a de lerBase() ({ aluno: { ra, nome }, avisos: [{ questao_id, motivo, em }] }); resolvidos: { questao_id: quando }.
// Um aviso mais novo que o "Resolvido" reabre a questão. Abertos primeiro, com mais alunos em cima.
export function agruparAvisos(base, resolvidos = {}) {
  const por = new Map();
  for (const { aluno, avisos } of base) {
    for (const a of avisos ?? []) {
      const g = por.get(a.questao_id) ?? { questao_id: a.questao_id, alunos: [], motivos: {}, ultimo: '' };
      g.alunos.push(aluno.nome);
      g.motivos[a.motivo] = (g.motivos[a.motivo] ?? 0) + 1;
      if (Date.parse(a.em) > (Date.parse(g.ultimo) || 0)) g.ultimo = a.em;
      por.set(a.questao_id, g);
    }
  }
  return [...por.values()]
    .map((g) => ({ ...g, alunos: g.alunos.sort((x, y) => x.localeCompare(y, 'pt-BR')),
      resolvido: Boolean(resolvidos[g.questao_id]) && Date.parse(resolvidos[g.questao_id]) >= Date.parse(g.ultimo) }))
    .sort((x, y) => x.resolvido - y.resolvido || y.alunos.length - x.alunos.length || x.questao_id.localeCompare(y.questao_id));
}
