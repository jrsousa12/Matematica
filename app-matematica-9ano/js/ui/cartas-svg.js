// Desenhos das cartas colecionáveis (F7.6): uma cena por pessoa, ligada ao que ela fez (sem rosto, decisão do professor).
// Os desenhos ficam em icons/cartas/ (campo `imagem` de js/data/cartas.json); aqui só o "?" da carta bloqueada.

const T = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const BLOQUEADA = `<rect x="14" y="12" width="36" height="40" rx="7" fill="currentColor" opacity="0.2"/><rect x="14" y="12" width="36" height="40" rx="7" ${T}/>
  <text x="32" y="41" font-size="22" text-anchor="middle" fill="currentColor" font-weight="700">?</text>`;

const escAttr = (s) => String(s).replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' }[c]));

export function desenhoCarta(carta, ganha, tamanho = 56) {
  if (ganha && carta.imagem) {
    return `<img src="${escAttr(carta.imagem)}" alt="" width="${tamanho}" height="${tamanho}" class="carta__imagem">`;
  }
  return `<svg viewBox="0 0 64 64" width="${tamanho}" height="${tamanho}" aria-hidden="true">${BLOQUEADA}</svg>`;
}
