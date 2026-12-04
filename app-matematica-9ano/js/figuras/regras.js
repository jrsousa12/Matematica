// Motor de figuras: ajudantes para conferir os dados de um molde. Cada função devolve a mensagem de erro
// (texto em português) ou null. Os moldes juntam as mensagens numa lista; lista vazia = dados corretos.

export function inteiro(d, campo, min, max, opcional = false) {
  const v = d[campo];
  if (v === undefined) return opcional ? null : `falta o campo "${campo}"`;
  if (!Number.isInteger(v)) return `"${campo}" precisa ser um número inteiro (veio ${JSON.stringify(v)})`;
  if (v < min || v > max) return `"${campo}" precisa estar entre ${min} e ${max} (veio ${v})`;
  return null;
}

export function numero(d, campo, opcional = false, min = -Infinity, max = Infinity) {
  const v = d[campo];
  if (v === undefined) return opcional ? null : `falta o campo "${campo}"`;
  if (typeof v !== 'number' || !Number.isFinite(v)) return `"${campo}" precisa ser um número (veio ${JSON.stringify(v)})`;
  if (v < min || v > max) return `"${campo}" precisa estar entre ${min} e ${max} (veio ${v})`;
  return null;
}

export function lista(d, campo, min, max, opcional = false) {
  const v = d[campo];
  if (v === undefined) return opcional ? null : `falta o campo "${campo}"`;
  if (!Array.isArray(v)) return `"${campo}" precisa ser uma lista [...]`;
  if (v.length < min || v.length > max) return `"${campo}" precisa ter de ${min} a ${max} itens (veio ${v.length})`;
  return null;
}

export function texto(d, campo, maxCar, opcional = true) {
  const v = d[campo];
  if (v === undefined) return opcional ? null : `falta o campo "${campo}"`;
  if (typeof v !== 'string') return `"${campo}" precisa ser um texto`;
  if (v.length > maxCar) return `"${campo}" passa de ${maxCar} caracteres`;
  return null;
}

export function opcao(d, campo, opcoes, opcional = true) {
  const v = d[campo];
  if (v === undefined) return opcional ? null : `falta o campo "${campo}"`;
  return opcoes.includes(v) ? null : `"${campo}" precisa ser um destes: ${opcoes.join(', ')} (veio ${JSON.stringify(v)})`;
}

// Junta as mensagens não nulas; para no primeiro bloco com erro se "parar" for verdadeiro.
export const juntar = (...msgs) => msgs.flat().filter(Boolean);

// Medida escrita em graus ("60°", "37,5°") vira número; outro texto devolve null.
export function grausDoTexto(t) {
  const m = String(t).trim().match(/^(\d+(?:,\d+)?)\s*°$/);
  return m ? Number(m[1].replace(',', '.')) : null;
}

// Nome do polígono pelo número de lados.
export const NOME_POLIGONO = { 3: 'triângulo', 4: 'quadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono',
  8: 'octógono', 9: 'eneágono', 10: 'decágono', 11: 'undecágono', 12: 'dodecágono' };
export const ADJ_BASE = { 3: 'triangular', 4: 'quadrangular', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal' };

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
