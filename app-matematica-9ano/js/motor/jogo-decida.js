// Regras puras do "Decida rápido" (Etapa 8, F8.3): junta os modos liberados, sorteia a partida e confere a opção tocada.
// Cada item mostra a pergunta do seu modo (ex.: "Racional ou irracional?") e duas opções.

import { itensLiberados, sortearItens } from './jogo-rodada.js';

export const ITENS_POR_PARTIDA = 10;

// Junta os itens de todos os modos num só vetor, com a pergunta, as opções e a habilidade dentro de cada um.
export function itensDosModos(modos) {
  return (modos || []).flatMap((m) => (m.itens || []).map((it, i) => ({
    id: `${m.id}-${i + 1}`, modo: m.id, pergunta: m.pergunta, opcoes: m.opcoes, habilidade: m.habilidade,
    texto: it.texto, certa: it.certa, porque: it.porque
  })));
}

// Itens das habilidades já liberadas, sorteados. Lista vazia quando nada foi liberado ainda.
export function montarPartida(modos, liberadas, n = ITENS_POR_PARTIDA, rand = Math.random) {
  return sortearItens(itensLiberados(itensDosModos(modos), liberadas), n, rand);
}

export const conferirOpcao = (item, opcaoId) => opcaoId === item.certa;
