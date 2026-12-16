// Molde dos jogos rápidos (Etapa 8, F8.0). Regras puras, sem banco e sem tela.
// Uma rodada é uma lista de itens, um por vez: o jogo diz se o aluno acertou, a rodada conta e avança.
// Recompensa (decisão do professor, 16/12/2026): 5 moedas por partida terminada, no máximo 3 partidas pagas
// por dia, sem XP; recorde por jogo. Jogos não mexem no domínio, na revisão espaçada nem no caderno de erros.

import { embaralhar } from './missao.js';

export const MOEDAS_POR_PARTIDA = 5;
export const PARTIDAS_PAGAS_POR_DIA = 3;

export function novaRodada(itens) {
  if (!Array.isArray(itens) || !itens.length) throw new Error('Rodada sem itens');
  return { itens, indice: 0, acertos: 0, erros: 0, seguidos: 0, melhor_seguidos: 0, respondido: false, fim: false };
}

export const itemAtual = (r) => (r.fim ? null : r.itens[r.indice]);

// Marca a resposta do item atual (uma vez só por item).
export function responder(r, correta) {
  if (r.fim || r.respondido) return r;
  const seguidos = correta ? r.seguidos + 1 : 0;
  return {
    ...r, respondido: true, seguidos,
    acertos: r.acertos + (correta ? 1 : 0),
    erros: r.erros + (correta ? 0 : 1),
    melhor_seguidos: Math.max(r.melhor_seguidos, seguidos)
  };
}

// Vai para o próximo item; depois do último, a rodada termina.
export function avancar(r) {
  if (r.fim || !r.respondido) return r;
  const indice = r.indice + 1;
  return { ...r, indice, respondido: false, fim: indice >= r.itens.length };
}

// Para jogos com relógio: o tempo acabou, a partida conta como terminada.
export const encerrar = (r) => ({ ...r, fim: true });

export const pontosDaRodada = (r) => r.acertos;

// Só entram itens de habilidades já liberadas; item sem habilidade vale para todos.
export function itensLiberados(lista, liberadas) {
  const abertas = new Set(liberadas.map((l) => (typeof l === 'string' ? l : l.codigo)));
  return lista.filter((it) => {
    const habs = it.habilidades ?? (it.habilidade ? [it.habilidade] : []);
    return !habs.length || habs.some((h) => abertas.has(h));
  });
}

export const sortearItens = (lista, n, rand = Math.random) => embaralhar(lista, rand).slice(0, n);

// Config "jogos": { dia, pagas, recordes: { jogo: { pontos, total, quando } }, partidas: { jogo: n } }.
export function normalizarJogos(cfg) {
  return {
    dia: cfg?.dia ?? null,
    pagas: Number.isInteger(cfg?.pagas) ? cfg.pagas : 0,
    recordes: { ...(cfg?.recordes || {}) },
    partidas: { ...(cfg?.partidas || {}) }
  };
}

export const pagasHoje = (cfg, dia) => {
  const j = normalizarJogos(cfg);
  return j.dia === dia ? j.pagas : 0;
};

export const partidasPagasRestantes = (cfg, dia) => Math.max(0, PARTIDAS_PAGAS_POR_DIA - pagasHoje(cfg, dia));

// Fecha uma partida terminada: { jogos, moedas, recorde, recordeAnterior }.
export function fecharPartida(cfg, { jogo, pontos, total, dia, quando }) {
  const j = normalizarJogos(cfg);
  const pagas = pagasHoje(j, dia);
  const moedas = pagas < PARTIDAS_PAGAS_POR_DIA ? MOEDAS_POR_PARTIDA : 0;
  const recordeAnterior = j.recordes[jogo]?.pontos ?? 0;
  const recorde = pontos > 0 && pontos > recordeAnterior;
  const recordes = recorde ? { ...j.recordes, [jogo]: { pontos, total, quando } } : j.recordes;
  const partidas = { ...j.partidas, [jogo]: (j.partidas[jogo] || 0) + 1 };
  return { moedas, recorde, recordeAnterior, jogos: { dia, pagas: pagas + (moedas ? 1 : 0), recordes, partidas } };
}
