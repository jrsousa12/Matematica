// Regras puras do "Qual é?" (Etapa 8, F8.6). Sem tela e sem banco.
// Cada item tem 3 pistas (da mais vaga à mais clara) e 4 opções. O aluno começa com 1 pista; cada opção errada
// mostra a pista seguinte. Acerta quem achar a resposta antes de acabarem as pistas.

import { embaralhar } from './missao.js';
import { itensLiberados, sortearItens } from './jogo-rodada.js';

export const ITENS_POR_PARTIDA = 8;
export const PISTAS_POR_ITEM = 3;

export const itemValido = (it) => Array.isArray(it?.pistas) && it.pistas.length === PISTAS_POR_ITEM
  && Array.isArray(it.opcoes) && it.opcoes.length === 4 && Boolean(it.porque);

// Dados: a primeira opção é a certa. Aqui as opções ganham id e são embaralhadas.
export function prepararItem(it, rand = Math.random) {
  const opcoes = embaralhar(it.opcoes.map((rotulo, k) => ({ id: `o${k}`, rotulo })), rand);
  return { id: it.id, habilidade: it.habilidade, pergunta: it.pergunta, pistas: it.pistas, porque: it.porque, opcoes, certa: 'o0' };
}

export function montarPartida(itens, liberadas, n = ITENS_POR_PARTIDA, rand = Math.random) {
  const validos = (itens || []).filter(itemValido);
  return sortearItens(itensLiberados(validos, liberadas), n, rand).map((it) => prepararItem(it, rand));
}

export const conferirOpcao = (item, opcaoId) => opcaoId === item.certa;

// Pistas visíveis depois de `erros` opções erradas (e de pedidos de "mais uma pista").
export const pistasVisiveis = (erros, pedidas = 0) => Math.min(PISTAS_POR_ITEM, 1 + erros + pedidas);
// Errou a opção quando todas as pistas já estavam à mostra: acabou o item.
export const acabouAsPistas = (visiveis) => visiveis >= PISTAS_POR_ITEM;
