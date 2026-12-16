// Regras puras do "Jogo da memória" (Etapa 8, F8.1). Sem tela e sem banco.
// Uma partida tem 3 tabuleiros de 4 pares (8 cartas). Cada par junta duas faces diferentes
// (ex.: "2³" e "8"). O tabuleiro conta como acerto se o aluno errar no máximo 4 vezes (1 erro por par).

import { embaralhar } from './missao.js';
import { itensLiberados } from './jogo-rodada.js';

export const TABULEIROS_POR_PARTIDA = 3;
export const PARES_POR_TABULEIRO = 4;

// Os conjuntos do arquivo viram uma lista de conjuntos já com a habilidade; só ficam os com pares suficientes.
export const conjuntosValidos = (conjuntos) => (conjuntos || []).filter((c) => Array.isArray(c.pares) && c.pares.length >= PARES_POR_TABULEIRO);

// Monta as cartas de um tabuleiro: cada par vira duas cartas (lado 'a' e 'b'), embaralhadas.
export function montarCartas(pares, rand = Math.random) {
  return embaralhar(pares.flatMap((p, i) => [
    { id: `${i}a`, par: i, lado: 'a', texto: p[0] },
    { id: `${i}b`, par: i, lado: 'b', texto: p[1] }
  ]), rand);
}

export const formamPar = (c1, c2) => Boolean(c1 && c2 && c1.id !== c2.id && c1.par === c2.par);

export const aprovado = (erros, pares = PARES_POR_TABULEIRO) => erros <= pares;

// Sorteia os tabuleiros da partida só com conjuntos de habilidades liberadas; repete o conjunto só se faltar.
export function montarPartida(conjuntos, liberadas, n = TABULEIROS_POR_PARTIDA, rand = Math.random) {
  const abertos = itensLiberados(conjuntosValidos(conjuntos), liberadas);
  if (!abertos.length) return [];
  const ordem = [];
  while (ordem.length < n) ordem.push(...embaralhar(abertos, rand));
  return ordem.slice(0, n).map((c, k) => ({
    id: `${c.id}-${k + 1}`, conjunto: c.id, titulo: c.titulo, dica: c.dica, habilidade: c.habilidade,
    cartas: montarCartas(embaralhar(c.pares, rand).slice(0, PARES_POR_TABULEIRO), rand)
  }));
}
