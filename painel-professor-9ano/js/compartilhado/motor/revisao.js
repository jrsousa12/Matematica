// Revisão espaçada (Fase 3, parte 3c). Funções puras, sem banco.
// Erro volta em 1 dia. Acerto na revisão avança 1 -> 3 -> 7 -> 21 dias; acertar na de 21 dias encerra o item.
// Há dois tipos de item: "questao" (um erro) e "habilidade" (uma habilidade dominada, que só aparece na revisão).
// Formato do item (schema 2.0, seção 7): { tipo_item, item, habilidade, etapa, proxima, tentativas }.

import { somarDias } from '../util/datas.js';

export const ETAPAS = [1, 3, 7, 21];

function criar(tipo_item, item, habilidade, dia, tentativas) {
  return { tipo_item, item, habilidade, etapa: ETAPAS[0], proxima: somarDias(dia, ETAPAS[0]), tentativas };
}

export const novoErro = (questaoId, habilidade, dia) => criar('questao', questaoId, habilidade, dia, 0);
export const novaHabilidade = (habilidade, dia) => criar('habilidade', habilidade, habilidade, dia, 0);

// Resultado de uma revisão: acerto sobe uma etapa (ou encerra na última); erro volta para a etapa 1.
// Devolve { item (null quando encerrou), revisao21 (acerto na etapa de 21 dias) }.
export function resolverRevisao(item, correta, dia) {
  const tentativas = (item.tentativas || 0) + 1;
  if (!correta) return { item: { ...item, etapa: ETAPAS[0], proxima: somarDias(dia, ETAPAS[0]), tentativas }, revisao21: false };
  const i = ETAPAS.indexOf(item.etapa);
  if (i < 0 || i === ETAPAS.length - 1) return { item: null, revisao21: i === ETAPAS.length - 1 };
  const etapa = ETAPAS[i + 1];
  return { item: { ...item, etapa, proxima: somarDias(dia, etapa), tentativas }, revisao21: false };
}

// Itens que venceram até hoje, a mais atrasada primeiro (empate: etapa maior primeiro, depois pelo nome).
export function vencidas(fila, dia) {
  return fila.filter((f) => f.proxima <= dia)
    .sort((a, b) => a.proxima.localeCompare(b.proxima) || b.etapa - a.etapa || a.item.localeCompare(b.item));
}

// Aplica uma resposta à fila. fila: lista atual. ev: { questao_id, habilidade, correta, origem, item_revisao, dia }.
// "item_revisao" é a chave (item) que a missão estava revisando, ou null. Devolve { colocar, remover, revisao21 }.
export function processarResposta(fila, ev) {
  const colocar = [];
  const remover = [];
  let revisao21 = false;
  const porChave = new Map(fila.map((f) => [f.item, f]));

  if (ev.origem === 'revisao' && ev.item_revisao && porChave.has(ev.item_revisao)) {
    const r = resolverRevisao(porChave.get(ev.item_revisao), ev.correta, ev.dia);
    if (r.item) colocar.push(r.item); else remover.push(ev.item_revisao);
    revisao21 = r.revisao21 && porChave.get(ev.item_revisao).tipo_item === 'habilidade';
  }
  // Erro em questão que não é o item revisado: entra na fila (ou volta para a etapa 1 se já estava).
  if (!ev.correta && ev.item_revisao !== ev.questao_id) {
    const atual = porChave.get(ev.questao_id);
    const novo = novoErro(ev.questao_id, ev.habilidade, ev.dia);
    colocar.push(atual ? { ...novo, tentativas: (atual.tentativas || 0) + 1 } : novo);
  }
  return { colocar, remover, revisao21 };
}

// Junta o efeito de processarResposta numa lista de fila (usado nos testes e na missão em memória).
export function aplicarNaFila(fila, efeito) {
  const fora = new Set([...efeito.remover, ...efeito.colocar.map((c) => c.item)]);
  return fila.filter((f) => !fora.has(f.item)).concat(efeito.colocar);
}
