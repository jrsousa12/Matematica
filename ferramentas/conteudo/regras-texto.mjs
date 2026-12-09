// Regras de texto da especificação (seção 2.2), comuns ao conteúdo antigo e ao formato 2027:
// sem emoji, só as tags HTML permitidas e nada de imagem ou link externo.
// problemasDeTexto(texto) devolve a lista de problemas (vazia = texto em ordem).
const EMOJI = /\p{Extended_Pictographic}/u;
const TAGS_OK = new Set(['sup', 'sub', 'span', 'b', 'strong', 'em', 'i']);

export const palavras = (t) => String(t).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

export function problemasDeTexto(texto) {
  const t = String(texto), p = [];
  if (EMOJI.test(t)) p.push('tem emoji');
  const ruins = [...t.matchAll(/<\/?\s*([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()).filter((x) => !TAGS_OK.has(x));
  if (ruins.length) p.push(`HTML fora do padrão (${[...new Set(ruins)].join(', ')})`);
  if (/<img|src=|http/i.test(t)) p.push('imagem ou link externo');
  return p;
}

// Texto simples para as fichas de revisão: frações viram (a/b), potência vira ^, as outras tags somem.
export const textoSimples = (t) => String(t)
  .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1/$2)')
  .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<[^>]+>/g, '');
