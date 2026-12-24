// Aparência do astronauta guardada neste aparelho (P4c): fica no localStorage como as outras preferências
// (js/db/preferencias.js), uma por aluno do aparelho, e não entra na exportação nem no backup.
import { chaveDoAluno } from '../util/aluno-ativo.js';
import { normalizarAparencia } from '../motor/aparencia.js';

const CHAVE = chaveDoAluno('mat9_aparencia');

export function lerAparencia() {
  try { return normalizarAparencia(JSON.parse(localStorage.getItem(CHAVE) || 'null')); } catch { return normalizarAparencia(null); }
}

export function gravarAparencia(a) {
  const v = normalizarAparencia(a);
  try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch { /* vale só nesta visita */ }
  return v;
}
