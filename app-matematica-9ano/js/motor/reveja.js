// "Reveja" (F4.1). Funções puras: a ligação é automática pela habilidade da questão (decisão provisória, ver REFERENCIA.md).

// Lições da habilidade da questão, na ordem do ID (as novas vêm como 9N1.5_l01, l02...).
export function licoesParaRever(licoes, questao) {
  if (!questao?.habilidade) return [];
  return licoes.filter((l) => l.habilidade === questao.habilidade).sort((a, b) => a.id.localeCompare(b.id));
}
