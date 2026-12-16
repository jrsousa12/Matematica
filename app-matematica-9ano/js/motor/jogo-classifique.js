// Regras puras do "Classifique" (Etapa 8, F8.7). Sem tela e sem banco.
// Uma partida tem 3 tabuleiros. Cada tabuleiro sorteia 6 itens de um conjunto e o aluno põe cada um na caixa certa.
// O tabuleiro conta como acerto com no máximo 2 colocações erradas.

import { embaralhar } from './missao.js';
import { itensLiberados } from './jogo-rodada.js';

export const TABULEIROS_POR_PARTIDA = 3;
export const ITENS_POR_TABULEIRO = 6;
export const ERROS_PERMITIDOS = 2;

export const conjuntosValidos = (conjuntos) => (conjuntos || []).filter((c) => Array.isArray(c.caixas) && c.caixas.length >= 2
  && Array.isArray(c.itens) && c.itens.length >= ITENS_POR_TABULEIRO);

// Sorteia os itens do tabuleiro repartindo por igual entre as caixas (o que sobrar vem de caixas ao acaso).
export function sortearItens(conjunto, n = ITENS_POR_TABULEIRO, rand = Math.random) {
  const grupos = conjunto.caixas.map((c) => embaralhar(conjunto.itens.filter((i) => i.caixa === c.id), rand));
  const escolhidos = [];
  const cota = Math.floor(n / grupos.length);
  grupos.forEach((g) => escolhidos.push(...g.splice(0, cota)));
  escolhidos.push(...embaralhar(grupos.flat(), rand).slice(0, n - escolhidos.length));
  return embaralhar(escolhidos, rand).map((it, k) => ({ id: `i${k}`, texto: it.texto, caixa: it.caixa }));
}

export const conferirColocacao = (item, caixaId) => Boolean(item) && item.caixa === caixaId;
export const aprovado = (erros) => erros <= ERROS_PERMITIDOS;

export function montarPartida(conjuntos, liberadas, n = TABULEIROS_POR_PARTIDA, rand = Math.random) {
  const abertos = itensLiberados(conjuntosValidos(conjuntos), liberadas);
  if (!abertos.length) return [];
  const ordem = [];
  while (ordem.length < n) ordem.push(...embaralhar(abertos, rand));
  return ordem.slice(0, n).map((c, k) => ({
    id: `${c.id}-${k + 1}`, conjunto: c.id, titulo: c.titulo, dica: c.dica, habilidade: c.habilidade,
    caixas: c.caixas, itens: sortearItens(c, ITENS_POR_TABULEIRO, rand)
  }));
}
