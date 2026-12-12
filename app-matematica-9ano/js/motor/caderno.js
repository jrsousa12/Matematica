// Caderno de erros (F3.1). Funções puras, sem banco: leem a fila de revisão espaçada que já existe
// (item do tipo "questao") e montam a lista por habilidade e a sessão "Treinar meus erros".
// A regra de saída é a da revisão espaçada (acerto aos 21 dias encerra o item); este módulo não a altera.

import { nivelDe, embaralhar } from './missao.js';

export const MAX_TREINO_ERROS = 8;

// Erros ainda na fila, com a questão e a habilidade, agrupados por habilidade (na ordem do ano).
// Devolve [{ habilidade, titulo, bimestre, erros: [{ questao, etapa, proxima, tentativas }] }].
export function listarErros(estado) {
  const questoes = new Map(estado.questoes.map((q) => [q.id, q]));
  const habs = new Map(estado.habilidades.map((h) => [h.codigo, h]));
  const grupos = new Map();
  for (const f of estado.fila) {
    if (f.tipo_item !== 'questao') continue;
    const questao = questoes.get(f.item);
    if (!questao || questao.ativa === false) continue;
    const g = grupos.get(f.habilidade) ?? { habilidade: f.habilidade, titulo: habs.get(f.habilidade)?.titulo ?? f.habilidade,
      bimestre: habs.get(f.habilidade)?.bimestre ?? 0, erros: [] };
    g.erros.push({ questao, etapa: f.etapa, proxima: f.proxima, tentativas: f.tentativas || 0 });
    grupos.set(f.habilidade, g);
  }
  const ordem = [...habs.keys()];
  return [...grupos.values()]
    .map((g) => ({ ...g, erros: g.erros.sort((a, b) => a.proxima.localeCompare(b.proxima) || a.questao.id.localeCompare(b.questao.id)) }))
    .sort((a, b) => ordem.indexOf(a.habilidade) - ordem.indexOf(b.habilidade));
}

export const totalErros = (grupos) => grupos.reduce((n, g) => n + g.erros.length, 0);

// "Treinar meus erros": até 8 das questões erradas, as mais atrasadas primeiro (empate sorteado).
// Origem "treino": acertar aqui não adianta a revisão espaçada; errar de novo volta o item para o dia seguinte.
export function montarTreinoErros(estado, rand = Math.random, quantas = MAX_TREINO_ERROS) {
  const todos = listarErros(estado).flatMap((g) => g.erros);
  if (!todos.length) return null;
  const sorteados = embaralhar(todos, rand).sort((a, b) => a.proxima.localeCompare(b.proxima));
  const itens = sorteados.slice(0, quantas).map((e) => ({
    questao_id: e.questao.id, origem: 'treino', habilidade: e.questao.habilidade, nivel: nivelDe(e.questao)
  }));
  return { itens, habilidade_atual: itens[0].habilidade };
}
