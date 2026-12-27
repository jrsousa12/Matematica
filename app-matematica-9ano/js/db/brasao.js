// Peças do brasão escolhidas pelo aluno: ficam no aparelho, como a aparência do astronauta (não vão na exportação).
import { chaveDoAluno } from '../util/aluno-ativo.js';

const CHAVE = chaveDoAluno('mat9_brasao');

export function lerBrasao() {
  try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch { return null; }
}

export function gravarBrasao(escolha) {
  try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch { /* vale só nesta visita */ }
}
