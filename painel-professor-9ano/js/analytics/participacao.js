// Nota de participação (seção 8 do planejamento): conta missões feitas no período, nunca acertos.
// Função pura. opcoes: { de, ate, meta, valor }; datas vazias = sem limite.

export const PARTICIPACAO_PADRAO = { de: '', ate: '', meta: 30, valor: 1 };

export function participacao(base, opcoes = {}) {
  const { de, ate, meta, valor } = { ...PARTICIPACAO_PADRAO, ...opcoes };
  const alvo = Math.max(1, Math.round(Number(meta)) || 1);
  const maximo = Math.max(0, Number(valor) || 0);
  const noPeriodo = (s) => { const d = String(s.data).slice(0, 10); return (!de || d >= de) && (!ate || d <= ate); };
  return base.map((i) => {
    const missoes = i.sessoes.filter((s) => s.tipo === 'missao' && noPeriodo(s)).length;
    return { ra: i.aluno.ra, nome: i.aluno.nome, missoes, nota: Math.round(maximo * Math.min(1, missoes / alvo) * 10) / 10 };
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
