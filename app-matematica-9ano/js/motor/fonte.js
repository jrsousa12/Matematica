// Fonte da questão (F10.9): texto simples para o aluno saber de onde ela veio. Função pura.
// Tipos do formato 2027: autoral, variacao (referencia = modelo), publica (referencia = prova de origem) e ia.

const BASE = {
  autoral: 'Questão escrita pelo professor.',
  ia: 'Escrita com ajuda de inteligência artificial e revisada pelo professor.'
};

export function textoFonte(q) {
  const f = q?.fonte;
  if (!f?.tipo) return null;
  const ref = String(f.referencia ?? '').trim();
  if (f.tipo === 'publica') return ref ? `Questão de prova pública: ${ref}.` : 'Questão de prova pública.';
  if (f.tipo === 'variacao') return ref ? `Variação de uma questão-modelo (${ref}).` : 'Variação de uma questão-modelo.';
  return BASE[f.tipo] ?? null;
}
