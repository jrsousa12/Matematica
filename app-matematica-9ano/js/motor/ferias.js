// Férias e feriados (seção 8 do planejamento): em que pausa o dia cai e a missão de férias. Funções puras.
// As pausas vêm do calendario.json: [{ de, ate, nome }]; a sequência não conta nesses dias (streak.js).

import { somarDias } from '../util/datas.js';
import { emPausa } from './streak.js';
import { indice, embaralhar, nivelDe, tamanhoDaMissao } from './missao.js';
import { semDificeis } from './trilha-adaptada.js';

// Pausa de hoje: { nome, volta } (volta = primeiro dia em que a sequência conta de novo) ou null.
export function pausaDe(dia, pausas = []) {
  if (!emPausa(dia, pausas)) return null;
  const atual = pausas.find((p) => emPausa(dia, [p]));
  let volta = somarDias(dia, 1);
  while (emPausa(volta, pausas)) volta = somarDias(volta, 1);
  return { nome: atual.nome || 'Pausa', volta };
}

// 8 questões do que o aluno já viu (as erradas na última vez primeiro); se faltar, completa com as abertas.
// Na trilha adaptada, 5 questões e nenhuma difícil.
export function montarFerias(estado, rand = Math.random) {
  const ix = indice(estado.adaptada ? semDificeis(estado) : estado);
  const abertas = new Set(ix.ordem);
  const nota = (q) => { const h = ix.hist.get(q.id); return h ? (h.correta ? 1 : 0) : 2; };
  const lista = embaralhar(ix.questoes.filter((q) => abertas.has(q.habilidade)), rand)
    .sort((a, b) => nota(a) - nota(b)).slice(0, tamanhoDaMissao(estado));
  if (!lista.length) return null;
  const itens = lista.map((q) => ({ questao_id: q.id, origem: 'treino', habilidade: q.habilidade, nivel: nivelDe(q) }));
  return { itens, habilidade_atual: itens[0].habilidade };
}
