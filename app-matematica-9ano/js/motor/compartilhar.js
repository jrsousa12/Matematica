// Texto curto do resultado para compartilhar (F7.3). Função pura. Só números: sem nome nem dados do aluno.

const NOME = { missao: 'na missão do dia', treino: 'num treino', desafio: 'no desafio diário' };

// Devolve o texto, ou null quando não vale compartilhar (provas, diagnóstica, nada respondido, simulado já feito).
export function textoResultado(r) {
  if (!r || r.jaFeito || !r.total || !NOME[r.tipo]) return null;
  if (r.relampago) {
    const n = r.relampago.acertos;
    return `Fiz ${n} ${n === 1 ? 'acerto' : 'acertos'} em 60 segundos no treino relâmpago de Matemática do 9º ano!${r.relampago.novoRecorde ? ' Recorde novo.' : ''}`;
  }
  const dias = r.tipo === 'missao' && r.streak >= 2 ? ` Já são ${r.streak} dias seguidos.` : '';
  return `Fiz ${r.acertos} de ${r.total} ${NOME[r.tipo]} de Matemática do 9º ano!${dias}`;
}
