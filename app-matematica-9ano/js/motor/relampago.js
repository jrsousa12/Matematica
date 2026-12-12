// Treino relâmpago (F5.4): 60 segundos para acertar o máximo, com recorde guardado. Funções puras, sem banco.
// Só entram questões "rápidas": o campo opcional `rapida` da questão manda; sem ele, vale a regra abaixo
// (escolha ou verdadeiro/falso, enunciado curto, sem figura e sem ser difícil), para o aluno não precisar de caneta.

import { embaralhar, nivelDe } from './missao.js';

export const TEMPO_RELAMPAGO_S = 60;
export const MAX_ITENS_RELAMPAGO = 30;
export const MIN_QUESTOES_RELAMPAGO = 3;
const MAX_CARACTERES = 140;

const semTags = (t) => String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export function ehRapida(q) {
  if (q.ativa === false || q.uso === 'diagnostica') return false;
  if (typeof q.rapida === 'boolean') return q.rapida;
  if (!['multipla_escolha', 'verdadeiro_falso'].includes(q.tipo)) return false;
  if (q.dificuldade === 'dificil' || q.figura) return false;
  return semTags(q.enunciado).length <= MAX_CARACTERES;
}

// Sessão relâmpago: questões rápidas das habilidades abertas (ou só de uma), em ordem sorteada.
export function montarRelampago(estado, habilidade = null, rand = Math.random) {
  const abertas = new Set(estado.liberadas.map((l) => l.codigo));
  const pool = estado.questoes.filter((q) => abertas.has(q.habilidade) && (!habilidade || q.habilidade === habilidade) && ehRapida(q));
  if (pool.length < MIN_QUESTOES_RELAMPAGO) return null;
  const itens = embaralhar(pool, rand).slice(0, MAX_ITENS_RELAMPAGO)
    .map((q) => ({ questao_id: q.id, origem: 'treino', habilidade: q.habilidade, nivel: nivelDe(q) }));
  return { itens, habilidade_atual: itens[0].habilidade };
}

export const novoRecorde = (acertos, recorde) => acertos > 0 && acertos > (recorde?.acertos ?? 0);

// Estado do relógio guardado na sessão: { total_ms, restante_ms }.
export const novoRelogio = () => ({ total_ms: TEMPO_RELAMPAGO_S * 1000, restante_ms: TEMPO_RELAMPAGO_S * 1000 });
export const descontar = (restanteMs, passouMs) => Math.max(0, restanteMs - Math.max(0, passouMs));
export const segundosRestantes = (ms) => Math.ceil(ms / 1000);
