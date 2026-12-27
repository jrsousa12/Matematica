// Desafios dos laboratórios (L1, 27/12/2026): 3 por laboratório, 2 moedas cada um, só na primeira vez, sem XP (decisão do
// professor). O que já foi feito fica em "feitos.labs" como 'pizza-1', 'pizza-2'... Funções puras.

export const DESAFIOS_POR_LAB = 3;
export const MOEDAS_POR_DESAFIO = 2;

export const idDesafio = (lab, i) => `${lab}-${i + 1}`;

// [true, false, false]: quais dos 3 desafios do laboratório o aluno já fez
export const situacaoDesafios = (feitos, lab) =>
  Array.from({ length: DESAFIOS_POR_LAB }, (_, i) => (feitos?.labs ?? []).includes(idDesafio(lab, i)));

// Primeiro desafio que falta; DESAFIOS_POR_LAB quando todos foram feitos
export const proximoDesafio = (situacao) => { const i = situacao.indexOf(false); return i < 0 ? DESAFIOS_POR_LAB : i; };
