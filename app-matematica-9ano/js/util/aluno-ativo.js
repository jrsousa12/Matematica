// Celular compartilhado: qual aluno está usando o app neste aparelho. Cada aluno tem um número de 1 a 4. O número 1 é o
// de sempre: usa o banco e as chaves que já existiam, sem sufixo, e por isso quem já usava o app não perde nada.
// O número é lido uma vez, ao abrir. Trocar de aluno grava o número novo e recarrega o app (js/db/alunos-aparelho.js).
import { chave, EM_TESTE } from './ambiente.js';

export const MAX_ALUNOS = 4; // decisão do professor (23/12/2026)
export const CHAVE_ATIVO = chave('mat9_aluno_ativo');

export function lerNumeroAtivo() {
  try {
    const n = Number(localStorage.getItem(CHAVE_ATIVO));
    return Number.isInteger(n) && n >= 1 && n <= MAX_ALUNOS ? n : 1;
  } catch {
    return 1;
  }
}

export const NUMERO_ATIVO = lerNumeroAtivo();

const sufixo = (n) => (n === 1 ? '' : `_a${n}`);

// Nome do banco (IndexedDB) de um aluno; o app de teste tem os seus.
export const nomeDoBanco = (n = NUMERO_ATIVO, teste = EM_TESTE) =>
  `app_matematica_9ano${teste ? '_teste' : ''}${sufixo(n)}`;

// Nome de uma preferência que é do aluno (letra, tema, aparência...). As que são do aparelho usam só chave().
export const chaveDoAluno = (nome, n = NUMERO_ATIVO, teste = EM_TESTE) => chave(nome, teste) + sufixo(n);
