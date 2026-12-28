// Tira de um arquivo .js os textos que o aluno pode ler: varre aspas e crases, pulando comentários e expressões
// regulares. Trecho variável de uma frase vira […]; quando ele escolhe entre textos, vira [um | outro].

const ANTES_DE_REGEX = /(^|[(=:[!&|?{},;+*-]|\breturn|=>)\s*$/;

function pularAte(c, i, fim) {
  const j = c.indexOf(fim, i);
  return j < 0 ? c.length : j + fim.length;
}

function pularRegex(c, i) {
  let classe = false;
  for (i += 1; i < c.length && c[i] !== '\n'; i += 1) {
    if (c[i] === '\\') i += 1;
    else if (c[i] === '[') classe = true;
    else if (c[i] === ']') classe = false;
    else if (c[i] === '/' && !classe) return i + 1;
  }
  return i;
}

// Lê código a partir de i até o fim (ou até a chave que fecha um ${...}). Devolve os textos achados e onde parou.
function varrer(c, i, dentroDeChaves) {
  const textos = [];
  let abertas = 0;
  while (i < c.length) {
    const ch = c[i];
    if (ch === '/' && c[i + 1] === '/') i = pularAte(c, i, '\n');
    else if (ch === '/' && c[i + 1] === '*') i = pularAte(c, i, '*/');
    else if (ch === '/' && ANTES_DE_REGEX.test(c.slice(Math.max(0, i - 12), i))) i = pularRegex(c, i);
    else if (ch === "'" || ch === '"' || ch === '`') {
      const t = lerTexto(c, i);
      textos.push(t, ...t.soltos);
      i = t.fim;
    } else {
      if (ch === '{') abertas += 1;
      else if (ch === '}') {
        if (dentroDeChaves && abertas === 0) return { textos, fim: i + 1 };
        abertas -= 1;
      }
      i += 1;
    }
  }
  return { textos, fim: i };
}

// Um texto entre aspas ou crases. "soltos" = textos de dentro de ${} que têm HTML e por isso entram à parte.
function lerTexto(c, inicio) {
  const aspas = c[inicio];
  const soltos = [];
  let valor = '';
  let i = inicio + 1;
  while (i < c.length && c[i] !== aspas) {
    if (c[i] === '\\') {
      valor += c[i + 1] === 'n' ? ' ' : c[i + 1];
      i += 2;
    } else if (aspas === '`' && c[i] === '$' && c[i + 1] === '{') {
      const dentro = varrer(c, i + 2, true);
      const opcoes = [];
      for (const t of dentro.textos) {
        if (t.valor.includes('<')) soltos.push(t);
        // Palavra solta ('maior') também é opção; chave e comparação (=== 'x') não aparecem na tela.
        else if (ehOpcao(t.valor.trim(), c.slice(0, t.inicio))) opcoes.push(t.valor.trim());
      }
      valor += opcoes.length ? `[${opcoes.join(' | ')}]` : '[…]';
      i = dentro.fim;
    } else {
      valor += c[i];
      i += 1;
    }
  }
  return { valor, inicio, fim: i + 1, soltos };
}

// Palavra solta em minúscula só conta quando é escolhida por ? : || ou && (senão é chave: estado['de']).
const ehOpcao = (t, antes) => !/[!=]==\s*$/.test(antes)
  && (/^\p{Ll}{2,}[.,!?]?$/u.test(t) ? /(\?|:|\|\||&&)\s*$/.test(antes) : ehTexto(t));

// Frase ou rótulo, e não classe, seletor, caminho, cor ou desenho.
function ehTexto(t) {
  const limpo = t.replace(/\[[^\]]*\]/g, ' ').trim();
  if (!/\p{L}{2}/u.test(limpo)) return false;
  if (/^[.#/]|var\(--|^M[\d\s.-]|px\b|\.js$|=>|^[\w-]+\[/.test(limpo)) return false;
  const palavras = limpo.split(/\s+/);
  if (palavras.some((p) => /[a-z]--[a-z]|__/.test(p))) return false;
  if (palavras.every((p) => /^[a-z0-9]+(-[a-z0-9]+)+$/.test(p))) return false;
  if (palavras.length === 1) return /^\p{Lu}\p{Ll}+[.!?:]?$/u.test(limpo);
  return /\p{L}{2,}[.,:;!?%)]*\s+\S*\p{L}/u.test(limpo) || /\s\p{L}{2,}/u.test(limpo);
}

const ATRIBUTOS = /(?:aria-label|title|placeholder|alt)="([^"]*)"/g;

// De um texto com HTML, ficam os rótulos dos atributos e o que aparece entre as marcas.
function partes(valor) {
  if (!/<[a-z/]/i.test(valor)) return [valor];
  const rotulos = [...valor.matchAll(ATRIBUTOS)].map((m) => m[1]);
  return [...rotulos, ...valor.split(/<\/?[a-z](?:[^<>"]|"[^"]*")*>?/i)];
}

export function textosDoCodigo(codigo) {
  const { textos } = varrer(codigo, 0, false);
  const linhaDe = (i) => codigo.slice(0, i).split('\n').length;
  return textos.sort((a, b) => a.inicio - b.inicio)
    .flatMap((t) => partes(t.valor).map((p) => ({ linha: linhaDe(t.inicio), texto: p.replace(/\s+/g, ' ').trim() })))
    .filter((t) => ehTexto(t.texto));
}
