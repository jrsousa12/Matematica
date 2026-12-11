// Domínio por habilidade (funções puras, sem banco). Recebem os itens de lerBase().
// Faixas iguais às do app (planejamento-2027.md): abaixo de 50% nas últimas 10, reforço; de 50% a 79%, prática;
// 80% ou mais com 20 respondidas, dominada.

export const SITUACOES = {
  reforco: ['Reforço', 'vermelho'],
  pratica: ['Prática', 'amarelo'],
  dominada: ['Dominada', 'verde']
};

const ordemDoAno = (a, b) => a.bimestre - b.bimestre || a.ordem - b.ordem;

// Percentual de acerto nas últimas 10 questões da habilidade (null sem dados).
export function percentualUltimas(d) {
  if (!d?.ultimas?.length) return null;
  return Math.round((100 * d.ultimas.filter((u) => u.correta).length) / d.ultimas.length);
}

// { '9N1.5': { percentual, situacao, total, acertos_total, medalha } } de um aluno.
export function dominioDoAluno(dominioHabilidade) {
  return Object.fromEntries(dominioHabilidade.map((d) => [d.habilidade, {
    percentual: percentualUltimas(d), situacao: d.situacao, total: d.total, acertos_total: d.acertos_total, medalha: d.medalha ?? null
  }]));
}

// Habilidades com domínio do aluno, na ordem do ano: [{ codigo, titulo, percentual, situacao, total, ... }].
export function listaDoAluno(item, habilidades) {
  const dom = dominioDoAluno(item.dominio_habilidade);
  const conhecidas = [...habilidades].sort(ordemDoAno).filter((h) => dom[h.codigo]);
  const estranhas = Object.keys(dom).filter((c) => !habilidades.some((h) => h.codigo === c)).map((codigo) => ({ codigo, titulo: '' }));
  return [...conhecidas, ...estranhas].map((h) => ({ codigo: h.codigo, titulo: h.titulo, ...dom[h.codigo] }));
}

// Acertos e total de cada habilidade somando respostas e resumos de bimestres encerrados.
function contagemPorHabilidade(itens) {
  const conta = new Map();
  const somar = (hab, total, acertos) => {
    const c = conta.get(hab) ?? { total: 0, acertos: 0 };
    conta.set(hab, { total: c.total + total, acertos: c.acertos + acertos });
  };
  for (const i of itens) {
    for (const r of i.respostas) somar(r.habilidade, 1, r.correta ? 1 : 0);
    for (const r of i.resumo_respostas ?? []) somar(r.habilidade, r.vezes, r.acertos);
  }
  return conta;
}

// Tabela turma x habilidade. abertas: Set de códigos liberados pelo professor (ou null).
// Entra toda habilidade aberta ou com dado de algum aluno, na ordem do ano.
export function resumoPorHabilidade(itens, habilidades, abertas = null) {
  const conta = contagemPorHabilidade(itens);
  const comDominio = new Set(itens.flatMap((i) => i.dominio_habilidade.map((d) => d.habilidade)));
  const entra = (c) => abertas?.has(c) || comDominio.has(c) || conta.has(c);
  const lista = [...habilidades].sort(ordemDoAno).filter((h) => entra(h.codigo));
  for (const c of comDominio) if (!habilidades.some((h) => h.codigo === c)) lista.push({ codigo: c, titulo: '', bimestre: null });
  return lista.map((h) => {
    const porAluno = itens.map((i) => {
      const d = i.dominio_habilidade.find((x) => x.habilidade === h.codigo);
      return { ra: i.aluno.ra, nome: i.aluno.nome, situacao: d?.situacao ?? null, percentual: percentualUltimas(d), total: d?.total ?? 0 };
    }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const quantos = (s) => porAluno.filter((a) => a.situacao === s).length;
    const c = conta.get(h.codigo) ?? { total: 0, acertos: 0 };
    return {
      codigo: h.codigo, titulo: h.titulo, bimestre: h.bimestre, aberta: abertas?.has(h.codigo) ?? null,
      reforco: quantos('reforco'), pratica: quantos('pratica'), dominada: quantos('dominada'),
      semDados: porAluno.filter((a) => !a.situacao).length,
      respostas: c.total, acerto: c.total ? Math.round((100 * c.acertos) / c.total) : null, porAluno
    };
  });
}
