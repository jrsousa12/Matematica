// F6.7: gerador de questões rápidas com números sorteados para treino livre (sem afetar provas/missões).

export function gerarQuestaoSorteada(habilidade = '9N1.5') {
  const a = 2 + Math.floor(Math.random() * 14);
  const b = 2 + Math.floor(Math.random() * 9);
  const prod = a * b;
  return {
    id: `sort_${Date.now()}`,
    habilidade,
    tipo: 'numerica',
    dificuldade: 'facil',
    enunciado: `Calcule rapidamente: ${a} × ${b}.`,
    resposta: String(prod),
    explicacao_acerto: `Correto! ${a} × ${b} = ${prod}.`,
    explicacao_erro: `Multiplique ${a} por ${b} para obter ${prod}.`
  };
}
