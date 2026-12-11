// Mini-simulado da semana (Fase 4, parte 4a). Funções puras, sem banco.
// 10 questões das habilidades liberadas, repartidas entre elas, em ordem fácil → difícil,
// preferindo as nunca vistas. Uma vez por semana (segunda a domingo, fuso local).
// estado: o mesmo da missão { questoes, habilidades, liberadas, dominio, respostas, ... }.

import { indice, melhor, nivelDe, resultadoDiagnostica } from './missao.js';
import { semanaIso } from '../util/datas.js';

export const TAMANHO_MINI = 10;

// Dificuldades-alvo para k questões de uma habilidade, espalhadas de fácil (1) a difícil (3).
export function alvos(k) {
  if (k <= 0) return [];
  if (k === 1) return [2];
  return Array.from({ length: k }, (_, i) => 1 + Math.round((2 * i) / (k - 1)));
}

// Quantas questões cada habilidade recebe: partes iguais; a sobra vai para as primeiras da lista.
// Com mais habilidades que questões, entram as primeiras `total`.
export function repartir(habilidades, total = TAMANHO_MINI) {
  const usadas = habilidades.slice(0, total);
  if (!usadas.length) return [];
  const base = Math.floor(total / usadas.length);
  const sobra = total % usadas.length;
  return usadas.map((codigo, i) => ({ codigo, quantas: base + (i < sobra ? 1 : 0) }));
}

// Ordem das habilidades no mini: as não dominadas primeiro (na ordem do ano), depois as dominadas.
function ordemMini(ix) {
  const dominada = (c) => ix.dominio.get(c)?.situacao === 'dominada';
  return [...ix.ordem.filter((c) => !dominada(c)), ...ix.ordem.filter(dominada)];
}

// Monta o mini-simulado: { itens: [{ questao_id, origem: 'simulado', habilidade, nivel }], habilidades }.
// Se uma habilidade não tiver questões suficientes, as vagas passam para as próximas.
export function montarMiniSimulado(estado, rand = Math.random, total = TAMANHO_MINI) {
  const ix = indice(estado);
  const ordem = ordemMini(ix);
  if (!ordem.length) return null;
  const usadas = new Set();
  const porHab = new Map(ordem.map((c) => [c, ix.questoes.filter((q) => q.habilidade === c)]));
  const disponiveis = (c) => porHab.get(c).filter((q) => !usadas.has(q.id)).length;

  // Cotas: reparte e, se faltar questão numa habilidade, passa a vaga adiante.
  const cotas = new Map(repartir(ordem, total).map((x) => [x.codigo, x.quantas]));
  let faltando = 0;
  for (const [c, n] of cotas) {
    const tem = porHab.get(c).length;
    if (tem < n) { faltando += n - tem; cotas.set(c, tem); }
  }
  for (const c of ordem) {
    if (!faltando) break;
    const livre = porHab.get(c).length - (cotas.get(c) ?? 0);
    const extra = Math.min(livre, faltando);
    if (extra > 0) { cotas.set(c, (cotas.get(c) ?? 0) + extra); faltando -= extra; }
  }

  // Escolhe em rodadas (uma de cada habilidade por vez), para misturar as habilidades.
  const metas = new Map([...cotas].map(([c, n]) => [c, alvos(n)]));
  const itens = [];
  for (let r = 0; itens.length < total; r++) {
    let algum = false;
    for (const c of ordem) {
      const alvo = metas.get(c)?.[r];
      if (alvo === undefined || !disponiveis(c)) continue;
      const q = melhor(porHab.get(c).filter((x) => !usadas.has(x.id)), alvo, ix.hist, rand);
      if (!q) continue;
      usadas.add(q.id);
      itens.push({ questao_id: q.id, origem: 'simulado', habilidade: c, nivel: nivelDe(q) });
      algum = true;
    }
    if (!algum) break;
  }
  if (!itens.length) return null;
  // Fácil → difícil; no empate, mantém a mistura das rodadas.
  const ordenados = itens.map((x, i) => ({ x, i })).sort((a, b) => a.x.nivel - b.x.nivel || a.i - b.i).map((o) => o.x);
  return { itens: ordenados, habilidades: [...new Set(ordenados.map((i) => i.habilidade))] };
}

// Semana do mini-simulado (ex.: "2027-W07"), de segunda a domingo.
export const semanaDoMini = (dia) => semanaIso(dia);

// Pode fazer o mini nesta semana? `semanasFeitas`: lista das semanas em que o aluno já concluiu um mini.
export function miniDisponivel(semanasFeitas, dia) {
  return !(semanasFeitas ?? []).includes(semanaIso(dia));
}

// Resumo de um simulado para a tela de resultado: por habilidade e as erradas (com a resposta do aluno).
// itens: [{ questao_id, habilidade, correta, resposta }].
export function resumoSimulado(itens) { // acertos por habilidade: o mesmo cálculo da diagnóstica
  return {
    porHabilidade: resultadoDiagnostica(itens),
    erradas: itens.filter((i) => !i.correta).map((i) => ({ questao_id: i.questao_id, resposta: i.resposta ?? null }))
  };
}
