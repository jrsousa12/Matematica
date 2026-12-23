// Trilha adaptada (seção 8 do planejamento, aprovada em 23/12/2026): missão menor e mais fácil para o aluno com plano
// individual. Funções puras. O professor gera no painel o código "T-XXXX" e o aluno digita em Configurações; o app nunca
// mostra um rótulo. As 2 primeiras letras guardam ligar ou desligar mais um sorteio (para os códigos não saírem iguais);
// as 2 últimas são a conferência contra erro de digitação.

import { ALFABETO } from './liberacao.js';

export const TAMANHO_ADAPTADA = 5;
export const CURVA_ADAPTADA = [1, 1, 2, 1, 1];   // 4 fáceis e 1 média
export const POSICOES_REVISAO_ADAPTADA = [2];    // só 1 revisão, no lugar da média
export const MAX_SORTEIO = 511;

const par = (n) => ALFABETO[(n >> 5) & 31] + ALFABETO[n & 31];
const conferencia = (v) => (v * 613 + 397) % 1024;

export function criarCodigoTrilha(ligar, sorteio) {
  if (!Number.isInteger(sorteio) || sorteio < 0 || sorteio > MAX_SORTEIO) throw new RangeError('sorteio fora de 0 a 511');
  const v = sorteio * 2 + (ligar ? 1 : 0);
  return `T-${par(v)}${par(conferencia(v))}`;
}

// Lê o que o aluno digitou (aceita minúsculas, espaços e a falta do tracinho; o T é obrigatório).
// Devolve { valido, ligar, codigo }.
export function lerCodigoTrilha(texto) {
  const t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length !== 5 || t[0] !== 'T' || [...t.slice(1)].some((c) => !ALFABETO.includes(c))) return { valido: false };
  const valor = (a, b) => (ALFABETO.indexOf(a) << 5) | ALFABETO.indexOf(b);
  const v = valor(t[1], t[2]);
  if (valor(t[3], t[4]) !== conferencia(v)) return { valido: false };
  return { valido: true, ligar: v % 2 === 1, codigo: `T-${t.slice(1)}` };
}

// Estado do motor sem as questões difíceis (elas não entram na missão adaptada).
export const semDificeis = (estado) => ({ ...estado, questoes: estado.questoes.filter((q) => q.dificuldade !== 'dificil') });
