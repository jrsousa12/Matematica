// Preferências do aparelho (não do aluno): ficam no localStorage, não entram na exportação nem no backup.
// Tamanho da letra ('normal', 'grande' ou 'maior'), escolhido no Perfil (js/ui/ajustes.js).

const CHAVE_LETRA = 'mat9_letra';
export const TAMANHOS_LETRA = ['normal', 'grande', 'maior'];

export function lerLetra() {
  try {
    const v = localStorage.getItem(CHAVE_LETRA);
    return TAMANHOS_LETRA.includes(v) ? v : 'normal';
  } catch (e) {
    return 'normal';
  }
}

export function gravarLetra(valor) {
  const v = TAMANHOS_LETRA.includes(valor) ? valor : 'normal';
  try { localStorage.setItem(CHAVE_LETRA, v); } catch (e) { /* navegador sem armazenamento: vale só nesta visita */ }
  return v;
}

// Visual do app (V6): 'ceu' (Constelação). 'caderno' e 'ilhas' entram na Etapa 2 (materiais/plano-visual-v6-escolha.md).
const CHAVE_VISUAL = 'mat9_visual';
export const VISUAL_PADRAO = 'ceu';

export function lerVisual(disponiveis = [VISUAL_PADRAO]) {
  try {
    const v = localStorage.getItem(CHAVE_VISUAL);
    return disponiveis.includes(v) ? v : VISUAL_PADRAO;
  } catch (e) {
    return VISUAL_PADRAO;
  }
}

export function gravarVisual(valor, disponiveis = [VISUAL_PADRAO]) {
  const v = disponiveis.includes(valor) ? valor : VISUAL_PADRAO;
  try { localStorage.setItem(CHAVE_VISUAL, v); } catch (e) { /* vale só nesta visita */ }
  return v;
}
