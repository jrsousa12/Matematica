// "Banco de questões" (F3.6): quantas questões diferentes da habilidade o aluno já acertou de primeira.
// Conta a PRIMEIRA resposta gravada de cada questão. Nova tentativa e "refazer só os erros" não mudam a conta.
// Não é o domínio (acerto nas últimas 10): aqui mede cobertura do banco. Função pura, sem banco de dados.

// questoes: lista da habilidade (ativas, fora da diagnóstica); respostas: todas as gravadas.
export function progressoBanco(questoes, respostas) {
  const ids = new Set(questoes.map((q) => q.id));
  const primeira = new Map();
  [...respostas].sort((a, b) => String(a.respondida_em).localeCompare(String(b.respondida_em))).forEach((r) => {
    if (ids.has(r.questao_id) && !primeira.has(r.questao_id)) primeira.set(r.questao_id, !!r.correta);
  });
  const total = ids.size;
  const acertadas = [...primeira.values()].filter(Boolean).length;
  return { total, acertadas, percentual: total ? Math.round((acertadas / total) * 100) : 0, completo: total > 0 && acertadas === total };
}
