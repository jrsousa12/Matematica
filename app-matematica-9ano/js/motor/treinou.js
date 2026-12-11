// "O que você treinou hoje" e "Para revisar" (V6.3b): funções puras sobre os itens da sessão concluída.
import { somarDias } from '../util/datas.js';

// Acertos por habilidade, na ordem em que apareceram na sessão.
export function treinouHoje(itens) {
  const mapa = new Map();
  for (const i of itens) {
    const x = mapa.get(i.habilidade) || { habilidade: i.habilidade, acertos: 0, total: 0 };
    x.total += 1;
    if (i.correta) x.acertos += 1;
    mapa.set(i.habilidade, x);
  }
  return [...mapa.values()];
}

// Erros viram itens da revisão para amanhã (etapa 1), menos na diagnóstica (regra da Fase 3).
export function paraRevisar(itens, tipo, dia) {
  if (tipo === 'diagnostica') return null;
  const quantidade = itens.filter((i) => !i.correta).length;
  return quantidade ? { quantidade, quando: somarDias(dia, 1) } : null;
}

// Resumo do plano da missão para a tela "antes da missão": total, quantas são revisão e as habilidades em ordem.
export function resumoDoPlano(plano) {
  return {
    total: plano.length,
    revisao: plano.filter((i) => i.origem === 'revisao').length,
    habilidades: [...new Set(plano.map((i) => i.habilidade))]
  };
}
