// Molde de Probabilidade: sorteio com urna (bolas coloridas), roleta, dado e moeda. Prévia aprovada em 21/12/2026
// (materiais/pranchas-sorteio/previa-sorteio.html): cores com nome fixas nos dois temas (a bola vermelha é vermelha),
// contorno em currentColor (a branca aparece no claro, a preta no escuro), textura própria no azul, verde e amarelo
// (quem não distingue as cores) e legenda com o nome. A figura não traz o espaço amostral pronto (seria dar a resposta).
import { COR, linha, circulo, retangulo, caminho, setor, texto, polar, largura, passo } from './pecas.js';
import { inteiro, lista, opcao, juntar, plural } from './regras.js';

export const CORES = { vermelha: '#d93a2b', azul: '#2f63d6', verde: '#24944a', amarela: '#f3c21b', branca: '#ffffff', preta: '#26262b',
  roxa: '#7c4dcc', laranja: '#ef7d1a', cinza: '#c9ced9' };
const TEXTURA = { azul: 'listras', verde: 'bolinhas', amarela: 'xadrez', roxa: 'bolinhas' };
const PLURAL = { vermelha: 'vermelhas', azul: 'azuis', verde: 'verdes', amarela: 'amarelas', branca: 'brancas', preta: 'pretas', roxa: 'roxas', laranja: 'laranja', cinza: 'cinza' };
const OBJETOS = ['urna', 'roleta', 'dado', 'moeda'];
const TINTA_FIXA = '#1d2440';   // pontos do dado e números da roleta: sempre sobre fundo claro

// Id das texturas tirado dos dados: duas figuras iguais na mesma tela repetem o mesmo desenho, sem conflito.
const idDe = (d) => `fgs${[...JSON.stringify(d)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)}`;
const defs = (id) => `<defs><pattern id="${id}listras" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">`
  + `<rect width="2.6" height="6" fill="#fff" fill-opacity=".6"/></pattern>`
  + `<pattern id="${id}bolinhas" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#fff" fill-opacity=".7"/></pattern>`
  + `<pattern id="${id}xadrez" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#000" fill-opacity=".28"/>`
  + `<rect x="3" y="3" width="3" height="3" fill="#000" fill-opacity=".28"/></pattern></defs>`;
const textura = (id, c) => (TEXTURA[c] ? `url(#${id}${TEXTURA[c]})` : null);

function bola(id, x, y, r, c) {
  const t = textura(id, c);
  return circulo(x, y, r, { preenche: CORES[c], cor: COR.traco, largura: 1.6 }) + (t ? circulo(x, y, r - 1, { preenche: t, largura: 0 }) : '')
    + `<circle cx="${x - r * 0.35}" cy="${y - r * 0.38}" r="${r * 0.22}" fill="#fff" fill-opacity=".55"/>`;
}

// Legenda centrada (quebra em mais linhas se não couber). Devolve { svg, alt }.
function legenda(id, cores, y, W) {
  const w = cores.map((c) => largura(c, 14) + 26), linhas = [[]];
  let acc = 0;
  cores.forEach((c, i) => { if (acc + w[i] > W - 16 && linhas.at(-1).length) { linhas.push([]); acc = 0; } linhas.at(-1).push(i); acc += w[i] + 14; });
  let s = '';
  linhas.forEach((L, j) => {
    let x = (W - L.reduce((a, i) => a + w[i] + 14, -14)) / 2;
    L.forEach((i) => { s += bola(id, x + 9, y + j * 24, 8, cores[i]) + texto(x + 23, y + j * 24 + 5, cores[i], { tam: 14, ancora: 'start' }); x += w[i] + 14; });
  });
  return { svg: s, alt: linhas.length * 24 };
}

// Ordem misturada, mas sempre a mesma para os mesmos dados (a figura não muda de uma vez para outra).
function misturar(d) {
  const a = d.bolas.flatMap((b) => Array(b.quantidade).fill(b.cor));
  let s = 7;
  for (let i = a.length - 1; i > 0; i -= 1) { s = (s * 9301 + 49297) % 233280; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function urna(d, id) {
  const a = misturar(d), n = a.length, col = Math.min(6, Math.ceil(Math.sqrt(n * 1.7))), lin = Math.ceil(n / col), r = 14, p = 31;
  const cores = d.bolas.map((b) => b.cor), larg = col * p, W = Math.max(280, larg + 90), cx = W / 2, topo = 20, base = topo + lin * p + 40;
  let s = caminho(`M${cx - larg / 2 - 22} ${topo}L${cx - larg / 2 - 22} ${base - 18}Q${cx - larg / 2 - 22} ${base} ${cx - larg / 2} ${base}`
    + `L${cx + larg / 2} ${base}Q${cx + larg / 2 + 22} ${base} ${cx + larg / 2 + 22} ${base - 18}L${cx + larg / 2 + 22} ${topo}`, { preenche: COR.suave, largura: 2.4 });
  s += linha(cx - larg / 2 - 32, topo, cx + larg / 2 + 32, topo, { largura: 3 });
  a.forEach((c, i) => {
    const L = Math.floor(i / col), k = i % col, naLinha = L === lin - 1 ? n - L * col : col;
    s += passo(i, bola(id, cx - (naLinha * p) / 2 + p / 2 + k * p, base - 22 - L * p, r, c), 0.08);
  });
  const leg = legenda(id, cores, base + 26, W);
  return { larg: W, alt: base + 16 + leg.alt, corpo: s + leg.svg };
}

function roleta(d, id) {
  const W = 280, cx = 140, cy = 128, R = 96, n = d.setores.length, g = 360 / n;
  let s = '';
  d.setores.forEach((c, i) => {
    const g0 = 90 - i * g, t = textura(id, c);
    s += setor(cx, cy, R, g0, g0 - g, { preenche: CORES[c], cor: COR.traco, largura: 1.6 }) + (t ? setor(cx, cy, R, g0, g0 - g, { preenche: t, largura: 0 }) : '');
    if (d.numeros) { const [x, y] = polar(cx, cy, R * 0.68, g0 - g / 2); s += `<text x="${x}" y="${y + 5}" font-size="14" font-weight="700" text-anchor="middle" fill="${TINTA_FIXA}" stroke="#fff" stroke-width="3" paint-order="stroke">${i + 1}</text>`; }
  });
  s += circulo(cx, cy, R, { largura: 2.6 }) + circulo(cx, cy, 9, { preenche: COR.traco });
  s += caminho(`M${cx - 11} ${cy - R - 26}L${cx + 11} ${cy - R - 26}L${cx} ${cy - R + 6}Z`, { preenche: '#ffd23f', largura: 2 });
  const leg = legenda(id, [...new Set(d.setores)].filter((c) => c !== 'cinza'), cy + R + 30, W);
  return { larg: W, alt: cy + R + (leg.alt ? 18 + leg.alt : 12), corpo: s + leg.svg };
}

const PONTOS = { 1: [[0.5, 0.5]], 2: [[0.27, 0.27], [0.73, 0.73]], 3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]], 4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]], 6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]] };
const face = (x, y, l, v) => retangulo(x, y, l, l, { raio: l * 0.18, preenche: '#fff', largura: 2.2 })
  + PONTOS[v].map(([a, b]) => circulo(x + a * l, y + b * l, l * 0.085, { preenche: TINTA_FIXA, largura: 0 })).join('');

// Dado: as seis faces lado a lado (com dois dados, uma fileira para cada); nunca a tabela de resultados.
function dado(d) {
  const q = d.quantidade ?? 1, topo = q > 1 ? 22 : 8;
  let s = '';
  for (let k = 0; k < q; k += 1) {
    const y = topo + k * 88;
    if (q > 1) s += texto(145, y - 6, `dado ${k + 1}`, { tam: 13, negrito: true });
    for (let v = 1; v <= 6; v += 1) s += face(8 + (v - 1) * 46, y, 38, v) + texto(27 + (v - 1) * 46, y + 56, String(v), { tam: 13 });
  }
  return { larg: 290, alt: topo + q * 88 - 18, corpo: s };
}

// Moeda: as duas faces de cada uma (cara com um perfil, coroa com o valor).
function moeda(d) {
  const q = d.quantidade ?? 1, topo = q > 1 ? 30 : 10;
  let s = '';
  for (let i = 0; i < q; i += 1) {
    const cx = 65 + i * 130, cy = topo + 26;
    s += circulo(cx - 26, cy, 24, { preenche: '#e0b54a', largura: 2 }) + circulo(cx - 26, cy, 19, { cor: '#8a6a1a', largura: 1.2 })
      + circulo(cx - 26, cy - 7, 6.5, { preenche: '#8a6a1a', largura: 0 }) + caminho(`M${cx - 37} ${cy + 14}q11 -15 22 0`, { preenche: '#8a6a1a', largura: 0 });
    s += circulo(cx + 26, cy, 24, { preenche: '#cfd5df', largura: 2 }) + circulo(cx + 26, cy, 19, { cor: '#6b7385', largura: 1.2 })
      + texto(cx + 26, cy + 3, '1', { tam: 16, negrito: true, cor: '#3a4252' }) + texto(cx + 26, cy + 15, 'REAL', { tam: 8, cor: '#3a4252' });
    s += texto(cx - 26, cy + 44, 'cara', { tam: 13 }) + texto(cx + 26, cy + 44, 'coroa', { tam: 13 });
    if (q > 1) s += texto(cx, topo - 14, `moeda ${i + 1}`, { tam: 13, negrito: true });
  }
  return { larg: q * 130, alt: topo + 78, corpo: s };
}

function conferir(d) {
  const e = juntar(opcao(d, 'objeto', OBJETOS, false), opcao(d, 'recipiente', ['urna', 'caixa', 'saco', 'sacola']), inteiro(d, 'quantidade', 1, 3, true));
  if (e.length) return e;
  const corValida = (c) => Object.hasOwn(CORES, c) && (c !== 'cinza' || d.objeto === 'roleta');
  if (d.objeto === 'urna') {
    const l = lista(d, 'bolas', 1, 6);
    if (l) return [l];
    const ruins = d.bolas.filter((b) => !b || !corValida(b.cor) || !Number.isInteger(b.quantidade) || b.quantidade < 1);
    if (ruins.length) return [`cada bola precisa de { "cor": uma de ${Object.keys(CORES).filter((c) => c !== 'cinza').join(', ')}, "quantidade": inteiro de 1 em diante }`];
    if (new Set(d.bolas.map((b) => b.cor)).size !== d.bolas.length) return ['cada cor aparece uma vez só em "bolas" (some as quantidades)'];
    const n = d.bolas.reduce((a, b) => a + b.quantidade, 0);
    return n > 20 ? [`no máximo 20 bolas na figura (veio ${n}); com mais, os números ficam no texto`] : [];
  }
  if (d.objeto === 'roleta') {
    const l = lista(d, 'setores', 2, 12);
    if (l) return [l];
    return d.setores.every(corValida) ? [] : [`cada setor precisa de uma cor: ${Object.keys(CORES).join(', ')}`];
  }
  if (d.objeto === 'dado' && (d.quantidade ?? 1) > 2) return ['no máximo 2 dados'];
  return [];
}

const contar = (arr) => arr.reduce((o, c) => ({ ...o, [c]: (o[c] ?? 0) + 1 }), {});
const sorteio = {
  resumo: 'Sorteio para probabilidade: urna com bolas coloridas, roleta de partes iguais, as faces de um dado ou as faces de uma moeda.',
  habilidades: ['9E2.4'],
  campos: { objeto: 'urna, roleta, dado ou moeda', bolas: 'urna: lista de { cor, quantidade } (até 20 bolas)', recipiente: 'urna: opcional, urna, caixa, saco ou sacola (só no texto falado)',
    setores: 'roleta: lista de cores, uma por parte igual (2 a 12; "cinza" = parte sem cor citada)', numeros: 'roleta: opcional, true numera as partes de 1 em diante',
    quantidade: 'dado (1 ou 2) ou moeda (1 a 3): opcional, padrão 1' },
  exemplo: { objeto: 'urna', bolas: [{ cor: 'vermelha', quantidade: 3 }, { cor: 'azul', quantidade: 2 }, { cor: 'branca', quantidade: 5 }] },
  conferir,
  descrever(d) {
    if (d.objeto === 'urna') return `${{ caixa: 'Caixa', saco: 'Saco', sacola: 'Sacola' }[d.recipiente] ?? 'Urna'} com bolas do mesmo tamanho: ${d.bolas.map((b) => plural(b.quantidade, b.cor, PLURAL[b.cor])).join(', ')}.`;
    if (d.objeto === 'roleta') {
      const c = contar(d.setores);
      return `Roleta com ${d.setores.length} partes iguais e uma seta em cima: ${Object.entries(c).map(([k, v]) => (k === 'cinza' ? plural(v, 'parte cinza', 'partes cinza') : `${v} ${v === 1 ? k : PLURAL[k]}`)).join(', ')}`
        + `${d.numeros ? `, numeradas de 1 a ${d.setores.length}` : ''}.`;
    }
    if (d.objeto === 'dado') return (d.quantidade ?? 1) > 1 ? 'Dois dados comuns, cada um com as faces de 1 a 6.' : 'As seis faces de um dado comum, de 1 a 6.';
    return (d.quantidade ?? 1) > 1 ? `${d.quantidade === 2 ? 'Duas' : 'Três'} moedas, cada uma com as faces cara e coroa.` : 'Uma moeda com as faces cara e coroa.';
  },
  desenhar(d) {
    const id = idDe(d);
    if (d.objeto === 'urna' || d.objeto === 'roleta') { const r = (d.objeto === 'urna' ? urna : roleta)(d, id); return { ...r, corpo: defs(id) + r.corpo }; }
    return d.objeto === 'dado' ? dado(d) : moeda(d);
  },
  calcular(d) {
    if (d.objeto === 'urna') { const n = d.bolas.reduce((a, b) => a + b.quantidade, 0); return [`total de bolas: ${n}`, ...d.bolas.map((b) => `${PLURAL[b.cor]}: ${b.quantidade} de ${n}`)]; }
    if (d.objeto === 'roleta') return Object.entries(contar(d.setores)).map(([k, v]) => `${k}: ${v} de ${d.setores.length} partes`);
    return [];
  },
};

export const MOLDES = { sorteio };
