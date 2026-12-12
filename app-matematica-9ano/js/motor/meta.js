// Meta de treino (F5.3), regras puras: o aluno escolhe quantas questões de treino livre quer fazer por dia, além da missão do dia.
// A missão (8 questões) continua sendo a meta principal; esta é uma "meta extra", guardada em config "meta_treino".

export const METAS_TREINO = [5, 10, 15];

// Questões de treino respondidas no dia (treino livre, caderno de erros, relâmpago e refazer; não a missão nem as provas).
export const feitasNoDia = (respostas, dia) =>
  respostas.filter((r) => r.origem === 'treino' && String(r.respondida_em).slice(0, 10) === dia).length;

export function progressoMeta(meta, feitas) {
  if (!METAS_TREINO.includes(meta)) return { meta: null, feitas, percentual: 0, batida: false };
  return { meta, feitas, percentual: Math.min(100, Math.round((feitas / meta) * 100)), batida: feitas >= meta };
}
