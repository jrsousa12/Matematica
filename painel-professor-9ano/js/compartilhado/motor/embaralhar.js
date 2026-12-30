// Embaralha com semente (a mesma questão aparece sempre na mesma ordem) para os tipos novos da Etapa 6:
// ordenar (nunca começa na ordem certa) e ligar pares (a coluna da direita vem fora de ordem). Funções puras.

function sementeDe(texto) {
  let h = 2166136261;
  for (const c of String(texto)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function sorteador(semente) {
  let a = semente || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sorteio repetível a partir de um texto: a mesma semente dá sempre os mesmos números (contas do dia).
export const sorteioDe = (texto) => sorteador(sementeDe(texto));

export function embaralhar(lista, semente) {
  const r = [...lista];
  const prox = sorteioDe(semente);
  for (let i = r.length - 1; i > 0; i -= 1) {
    const j = Math.floor(prox() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const igual = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// Ordem em que os itens aparecem: embaralhada e diferente da certa (com 2 ou mais itens).
export function ordemInicial(q) {
  const certa = q.correta ?? [];
  let r = embaralhar(q.itens ?? certa, q.id);
  if (r.length > 1 && igual(r, certa)) r = [...r.slice(1), r[0]];
  return r;
}

// Colunas de "ligar pares": esquerda na ordem gravada, direita embaralhada (sem repetir o alinhamento certo).
export function colunasPares(q) {
  const esquerda = q.esquerda ?? q.correta.map((p) => p[0]);
  const certaDireita = q.correta.map((p) => p[1]);
  let direita = embaralhar(q.direita ?? certaDireita, q.id);
  if (direita.length > 1 && igual(direita, esquerda.map((e) => q.correta.find((p) => p[0] === e)?.[1]))) {
    direita = [...direita.slice(1), direita[0]];
  }
  return { esquerda, direita };
}
