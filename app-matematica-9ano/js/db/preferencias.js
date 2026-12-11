// Preferências do aparelho (não do aluno): ficam no localStorage, não entram na exportação nem no backup.
// Hoje: tamanho da letra ('normal', 'grande' ou 'maior'), escolhido no Perfil (js/ui/ajustes.js).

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
