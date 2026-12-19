// Aparência do astronauta guardada neste aparelho (P4c): fica no localStorage como as outras preferências
// (js/db/preferencias.js), com a chave do ambiente, e não entra na exportação nem no backup.
import { chave } from '../util/ambiente.js';
import { normalizarAparencia } from '../motor/aparencia.js';

const CHAVE = chave('mat9_aparencia');

export function lerAparencia() {
  try { return normalizarAparencia(JSON.parse(localStorage.getItem(CHAVE) || 'null')); } catch { return normalizarAparencia(null); }
}

export function gravarAparencia(a) {
  const v = normalizarAparencia(a);
  try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch { /* vale só nesta visita */ }
  return v;
}
