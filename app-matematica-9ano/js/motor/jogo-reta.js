// Regras puras do "Ordenar na reta" (Etapa 8, F8.8). Sem tela e sem banco.
// Cada item tem 5 números e uma ordem (crescente ou decrescente). O aluno toca nos números um a um, na ordem pedida:
// o número certo vai para a reta, o errado conta um erro. O item vale acerto com no máximo 2 erros.

import { embaralhar } from './missao.js';
import { itensLiberados, sortearItens } from './jogo-rodada.js';

export const ITENS_POR_PARTIDA = 5;
export const NUMEROS_POR_ITEM = 5;
export const ERROS_PERMITIDOS = 2;

export const itemValido = (it) => (it?.ordem === 'crescente' || it?.ordem === 'decrescente') && Boolean(it.dica)
  && Array.isArray(it.valores) && it.valores.length === NUMEROS_POR_ITEM
  && it.valores.every((x) => x && typeof x.t === 'string' && Number.isFinite(x.v))
  && new Set(it.valores.map((x) => x.v)).size === NUMEROS_POR_ITEM;

// Ids dos números na ordem certa (do primeiro ao último toque).
export const ordemCerta = (valores, ordem) => [...valores].sort((a, b) => (ordem === 'crescente' ? a.v - b.v : b.v - a.v)).map((x) => x.id);

export function prepararItem(it, rand = Math.random) {
  const valores = it.valores.map((x, k) => ({ id: `n${k}`, texto: x.t, v: x.v }));
  const certa = ordemCerta(valores, it.ordem);
  let banco = embaralhar(valores, rand);
  // Nunca começa já na ordem certa.
  if (banco.every((x, k) => x.id === certa[k])) banco = [...banco.slice(1), banco[0]];
  return { id: it.id, habilidade: it.habilidade, ordem: it.ordem, dica: it.dica, banco, certa };
}

export function montarPartida(itens, liberadas, n = ITENS_POR_PARTIDA, rand = Math.random) {
  const validos = (itens || []).filter(itemValido);
  return sortearItens(itensLiberados(validos, liberadas), n, rand).map((it) => prepararItem(it, rand));
}

// `colocados` é quantos números já estão na reta; o próximo toque certo é o da posição `colocados`.
export const conferirToque = (item, colocados, numeroId) => item.certa[colocados] === numeroId;
export const aprovado = (erros) => erros <= ERROS_PERMITIDOS;
