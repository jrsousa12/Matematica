// Tradutor de texto da tela para fala (F2.1, "Ouvir o texto"): transforma o HTML simples do conteúdo (frac, sup, sub,
// [[destaque]]) e os símbolos de matemática em palavras, e divide o texto em frases para a voz do aparelho.
// A fração vira "7 sobre 12" de propósito: ler "sete doze avos" entregaria a resposta das questões de leitura de fração.
// Puro (sem navegador): testado com node --test em tests/motor-fala.test.mjs.

const POTENCIA = { 2: 'ao quadrado', 3: 'ao cubo' };

const SIMBOLOS = [
  [/×|·/g, ' vezes '],
  [/÷/g, ' dividido por '],
  [/∛\s*/g, ' raiz cúbica de '],
  [/√\s*/g, ' raiz quadrada de '],
  [/≠/g, ' diferente de '],
  [/≤/g, ' menor ou igual a '],
  [/≥/g, ' maior ou igual a '],
  [/≈/g, ' aproximadamente '],
  [/=/g, ' igual a '],
  [/</g, ' menor que '],
  [/>/g, ' maior que '],
  [/(\d)\s*°\s*C\b/g, '$1 graus Celsius'],
  [/°/g, ' graus '],
  [/_{2,}/g, ' lacuna '],
  [/[[\]{}]/g, ' ']
];

const ENTIDADES = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'" };

// HTML do conteúdo -> texto falado.
export function textoParaFala(html) {
  let t = String(html ?? '');
  t = t.replace(/<span class="frac">\s*<span>(.*?)<\/span>\s*<span>(.*?)<\/span>\s*<\/span>/g, ' $1 sobre $2 ');
  t = t.replace(/<sup>\s*(.*?)\s*<\/sup>/g, (_, e) => ` ${POTENCIA[e] || `elevado a ${e}`} `);
  t = t.replace(/<sub>(.*?)<\/sub>/g, ' $1 ');
  t = t.replace(/<br\s*\/?>/g, '. ');
  t = t.replace(/<[^>]+>/g, ' ');
  t = t.replace(/&[a-z#0-9]+;/g, (e) => ENTIDADES[e] ?? ' ');
  t = t.replace(/\[\[|\]\]/g, '');
  // sinal de menos: "−3" e "- 3" no começo ou depois de espaço/parêntese viram "menos"
  t = t.replace(/[−–]/g, ' menos ');
  t = t.replace(/(^|[\s(])-(?=\s*\d)/g, '$1 menos ');
  t = t.replace(/(\d)\s*\/\s*(\d)/g, '$1 sobre $2');
  t = t.replace(/(\d)\s*%/g, '$1 por cento');
  t = t.replace(/(\d)\s*\+\s*(?=[\d(a-z])/gi, '$1 mais ');
  t = t.replace(/\+/g, ' mais ');
  for (const [re, fala] of SIMBOLOS) t = t.replace(re, fala);
  return t.replace(/\s+([.,;:!?)])/g, '$1').replace(/\(\s+/g, '(').replace(/\s{2,}/g, ' ').trim();
}

// Divide em frases (a voz de alguns celulares para no meio de textos longos). Não corta "3,5" nem "1.200".
export function dividirFrases(texto, maximo = 220) {
  const partes = String(texto ?? '').split(/(?<=[.!?:;])\s+(?=\S)/).map((s) => s.trim()).filter(Boolean);
  const frases = [];
  for (const p of partes) {
    if (p.length <= maximo) { frases.push(p); continue; }
    let resto = p;
    while (resto.length > maximo) {
      const corte = resto.lastIndexOf(', ', maximo);
      const i = corte > 40 ? corte + 1 : resto.lastIndexOf(' ', maximo);
      frases.push(resto.slice(0, i > 0 ? i : maximo).trim());
      resto = resto.slice(i > 0 ? i : maximo).trim();
    }
    if (resto) frases.push(resto);
  }
  return frases;
}

// Nota para escolher a voz mais natural: português do Brasil primeiro; vozes "naturais" ou de rede antes das locais.
export function notaDaVoz(voz) {
  const lang = String(voz?.lang || '').toLowerCase().replace('_', '-');
  const nome = String(voz?.name || '');
  if (!lang.startsWith('pt')) return -1;
  let nota = lang === 'pt-br' ? 10 : 5;
  if (/natural|neural|online|premium|enhanced|aprimorad/i.test(nome)) nota += 4;
  if (/google/i.test(nome)) nota += 3;
  if (voz.localService === false) nota += 1;
  return nota;
}

// Escolhe a voz guardada (pelo nome) ou a de maior nota; null quando o aparelho não tem voz em português.
export function escolherVoz(vozes, guardada = '') {
  const lista = Array.from(vozes || []);
  const salva = guardada && lista.find((v) => v.name === guardada && notaDaVoz(v) >= 0);
  if (salva) return salva;
  let melhor = null;
  for (const v of lista) if (notaDaVoz(v) >= 0 && (!melhor || notaDaVoz(v) > notaDaVoz(melhor))) melhor = v;
  return melhor;
}
