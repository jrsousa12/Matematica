// Celular compartilhado: qual aluno está usando o app neste aparelho. Cada aluno tem um número de 1 a 4. O número 1 é o
// de sempre: usa o banco e as chaves que já existiam, sem sufixo, e por isso quem já usava o app não perde nada.
// O número é lido uma vez, ao abrir. Trocar de aluno grava o número novo e recarrega o app (js/db/alunos-aparelho.js).
import { chave, EM_TESTE, MODO_COMUM } from './ambiente.js';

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
export const nomeDoBanco = (n = NUMERO_ATIVO, teste = EM_TESTE, comum = MODO_COMUM) =>
  `app_matematica_9ano${teste ? `_teste${comum ? '_comum' : ''}` : ''}${sufixo(n)}`;

// Todas as preferências que são do aluno: "Sair deste celular" apaga estas (js/db/alunos-remover.js). Preferência nova
// criada com chaveDoAluno() entra aqui; tests/alunos-remover.test.mjs acusa a que faltar.
export const CHAVES_DO_ALUNO = ['mat9_letra', 'mat9_visual', 'mat9_aviso_visuais', 'mat9_stories_vistos', 'mat9_curiosidade_vista', 'mat9_aviso_passagem',
  'mat9_som', 'mat9_vibracao', 'mat9_animacoes', 'mat9_contraste', 'mat9_espacamento', 'mat9_ler_sozinho', 'mat9_tema',
  'mat9_ceu', 'mat9_aparencia', 'mat9_perfil_secoes', 'mat9_brasao'];

// Nome de uma preferência que é do aluno (letra, tema, aparência...). As que são do aparelho usam só chave().
export const chaveDoAluno = (nome, n = NUMERO_ATIVO, teste = EM_TESTE) => chave(nome, teste) + sufixo(n);
