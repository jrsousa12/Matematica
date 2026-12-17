// Pistas de comportamento (F12.4, 17/12/2026): respostas rápidas demais, sinal possível de chute.
// Usa só o tempo que o app já manda (tempo_seg); nenhum dado novo. É pista, não prova:
// só o professor vê, e o texto sempre sugere conversar com o aluno. Funções puras.

export const LIMITE_SEG = 4;        // resposta em até 4 s conta como "muito rápida"
export const MINIMO_RESPOSTAS = 10; // abaixo disso não dá pista
export const MINIMO_CHUTES = 5;     // rápidas e erradas
export const PROPORCAO_CHUTES = 0.2; // 20% das respostas

// respostas: lista do item (schema 2.x). Devolve { total, rapidas, chutes, pista }.
export function pistaRapidas(respostas = []) {
  const comTempo = respostas.filter((r) => Number.isFinite(r?.tempo_seg));
  const rapidas = comTempo.filter((r) => r.tempo_seg <= LIMITE_SEG);
  const chutes = rapidas.filter((r) => r.correta === false).length;
  const total = comTempo.length;
  const pista = total >= MINIMO_RESPOSTAS && chutes >= MINIMO_CHUTES && chutes / total >= PROPORCAO_CHUTES;
  return { total, rapidas: rapidas.length, chutes, pista };
}

// Alunos da lista com pista, em ordem de mais chutes: [{ nome, chutes }].
export function alunosComPista(itens = []) {
  return itens
    .map((item) => ({ nome: item.aluno?.nome ?? '-', ...pistaRapidas(item.respostas) }))
    .filter((a) => a.pista)
    .sort((a, b) => b.chutes - a.chutes || a.nome.localeCompare(b.nome, 'pt-BR'))
    .map(({ nome, chutes }) => ({ nome, chutes }));
}
