// Aviso de erro numa questão: o aluno escolhe um motivo (sem texto escrito) e o professor vê no painel. Funções puras.
// Vai dentro do arquivo de exportação e do envio à nuvem, sem o nome. O painel usa uma cópia deste arquivo.

export const MOTIVOS = {
  gabarito: 'A resposta certa parece errada',
  enunciado: 'Não entendi o enunciado',
  figura: 'A figura está errada ou não aparece',
  escrita: 'Tem erro de escrita'
};
export const MAXIMO = 200; // por aluno; passou disso, saem os mais antigos

export const avisoValido = (a) => Boolean(a) && typeof a.questao_id === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(a.questao_id)
  && Object.hasOwn(MOTIVOS, a.motivo) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a.em) && typeof a.em === 'string';

// Um por questão (vale o primeiro), em ordem de data, só com os três campos.
export function normalizarAvisos(lista) {
  const por = new Map();
  for (const a of [lista ?? []].flat().filter(avisoValido).sort((x, y) => x.em.localeCompare(y.em))) {
    if (!por.has(a.questao_id)) por.set(a.questao_id, { questao_id: a.questao_id, motivo: a.motivo, em: a.em });
  }
  return [...por.values()].slice(-MAXIMO);
}

export const juntarAvisos = (a, b) => normalizarAvisos([...[a ?? []].flat(), ...[b ?? []].flat()]);
