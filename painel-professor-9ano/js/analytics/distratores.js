// Distratores na tela do painel (Fase 5, parte 5f). Função pura sobre a contagem do
// ferramentas/analise-distratores.mjs (cópia idêntica em js/compartilhado/), com as mesmas regras do analisar-questoes.mjs.

import { contarDistratores } from '../compartilhado/analise-distratores.js';

export const MIN_RESPOSTAS = 10;
const pct = (v, n) => (n ? Math.round((100 * v) / n) : 0);

// Questões com aviso: errada escolhida tanto quanto a certa ou mais (forte), ou alternativa que nunca sai.
// Junta as respostas e os resumos de todos os alunos. Ordem: as fortes primeiro, depois pelo id.
export function questoesComAviso(itens, questoes, min = MIN_RESPOSTAS) {
  const respostas = itens.flatMap((i) => i.respostas);
  const resumos = itens.flatMap((i) => i.resumo_respostas ?? []);
  const info = new Map(questoes.map((q) => [q.id, q]));
  return contarDistratores(respostas, resumos, questoes, min)
    .filter((l) => l.n >= min && (l.forte || l.nunca.length))
    .map((l) => ({
      ...l, habilidade: info.get(l.id).habilidade, enunciado: info.get(l.id).enunciado,
      pctCerta: pct(l.certas, l.n), pctErrada: l.maisEscolhido ? pct(l.maisEscolhido.vezes, l.n) : null
    }))
    .sort((a, b) => Number(b.forte) - Number(a.forte) || a.id.localeCompare(b.id));
}
