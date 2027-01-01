// Moldes de Geometria (1): triângulo (com cevianas), polígono, ângulo e retângulo.
// O desenho segue as medidas reais quando elas são dadas; o conferidor barra medidas impossíveis.
import { COR, linha, poligono, texto, passo, marcaAngulo, rotuloLado, rotuloVertice, centroide, encaixar, polar, retangulo as ret, num } from './pecas.js';
import { inteiro, numero, lista, opcao, juntar, grausDoTexto, NOME_POLIGONO } from './regras.js';

const LETRAS = ['A', 'B', 'C'];
const PRESETS = { equilatero: [[0, 0], [2, 0], [1, 1.732]], isosceles: [[0, 0], [2.2, 0], [1.1, 1.7]], escaleno: [[0, 0], [3, 0], [0.9, 1.8]],
  obtusangulo: [[0, 0], [2.4, 0], [-0.9, 1.2]] };
const RETO = [[[0, 0], [3, 0], [0, 2]], [[0, 0], [3, 0], [3, 2]], [[0, 0], [3, 0], [1.08, 1.44]]]; // ângulo reto em A, B ou C (C sobre o círculo de diâmetro AB)

// Coordenadas (y para cima). lados = [AB, BC, CA].
export function verticesTriangulo(d) {
  if (d.lados) {
    const [c, a, b] = d.lados, x = (c * c + b * b - a * a) / (2 * c);
    return [[0, 0], [c, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]];
  }
  if (d.reto) return RETO[LETRAS.indexOf(d.reto)];
  return PRESETS[d.forma ?? 'escaleno'];
}

const anguloEm = (P, i) => {
  const V = P[i], A = P[(i + 1) % 3], B = P[(i + 2) % 3];
  const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]);
  let g = Math.abs((a1 - a2) * 180 / Math.PI) % 360;
  return g > 180 ? 360 - g : g;
};

// Pé da ceviana que sai do vértice i (coordenadas já na tela).
function peCeviana(P, i, tipo) {
  const V = P[i], B = P[(i + 1) % 3], C = P[(i + 2) % 3], BC = [C[0] - B[0], C[1] - B[1]];
  if (tipo === 'mediana') return [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  if (tipo === 'bissetriz') {
    const t = Math.hypot(V[0] - B[0], V[1] - B[1]) / (Math.hypot(V[0] - B[0], V[1] - B[1]) + Math.hypot(V[0] - C[0], V[1] - C[1]));
    return [B[0] + t * BC[0], B[1] + t * BC[1]];
  }
  const t = ((V[0] - B[0]) * BC[0] + (V[1] - B[1]) * BC[1]) / (BC[0] ** 2 + BC[1] ** 2);
  return [B[0] + t * BC[0], B[1] + t * BC[1]];
}

const triangulo = {
  resumo: 'Triângulo com nomes dos vértices, medidas dos lados e dos ângulos, ângulo reto e cevianas (altura, mediana, bissetriz).',
  habilidades: ['9G1.5', '9G1.6', '9G2.3', '9G2.4'],
  campos: { lados: 'opcional: [AB, BC, CA] em números; o desenho fica em escala', forma: 'opcional sem "lados": equilatero, isosceles, escaleno, obtusangulo',
    reto: 'opcional: "A", "B" ou "C" (marca o ângulo reto)', nomes: 'opcional: ["A","B","C"]; [] esconde',
    rotulosLados: 'opcional: [AB, BC, CA], ex.: ["5 cm", null, "x"]', rotulosAngulos: 'opcional: [A, B, C], ex.: ["60°", "x", null]',
    cevianas: 'opcional: [{ "tipo": "altura" | "mediana" | "bissetriz", "vertice": "A" }]' },
  exemplo: { lados: [5, 4, 3], reto: 'C', rotulosLados: ['5 cm', '4 cm', '3 cm'] },
  conferir(d) {
    const e = juntar(lista(d, 'lados', 3, 3, true), opcao(d, 'forma', Object.keys(PRESETS)), opcao(d, 'reto', LETRAS),
      lista(d, 'rotulosLados', 3, 3, true), lista(d, 'rotulosAngulos', 3, 3, true), lista(d, 'cevianas', 0, 3, true));
    if (e.length) return e;
    if (!d.lados && !d.forma && !d.reto) return ['diga a forma: "lados", "forma" ou "reto"'];
    const erros = [];
    (d.cevianas ?? []).forEach((c, i) => { if (!['altura', 'mediana', 'bissetriz'].includes(c.tipo) || !LETRAS.includes(c.vertice)) erros.push(`ceviana ${i + 1}: use "tipo" altura, mediana ou bissetriz e "vertice" A, B ou C`); });
    const graus = (d.rotulosAngulos ?? []).map((t) => (t ? grausDoTexto(t) : null));
    if (d.lados) {
      const [c, a, b] = d.lados;
      if (d.lados.some((v) => typeof v !== 'number' || v <= 0)) return ['"lados" precisa de 3 números positivos'];
      if (a >= b + c || b >= a + c || c >= a + b) return [`não existe triângulo com lados ${d.lados.map((v) => num(v)).join(', ')} (cada lado precisa ser menor que a soma dos outros dois)`];
      const P = verticesTriangulo(d);
      if (d.reto && Math.abs(anguloEm(P, LETRAS.indexOf(d.reto)) - 90) > 0.5) erros.push(`com esses lados o ângulo ${d.reto} não é reto (mede ${num(anguloEm(P, LETRAS.indexOf(d.reto)), 1)}°)`);
      graus.forEach((g, i) => { if (g !== null && Math.abs(g - anguloEm(P, i)) > 1.5) erros.push(`o ângulo ${LETRAS[i]} está escrito ${num(g)}°, mas com esses lados mede ${num(anguloEm(P, i), 1)}°`); });
    } else if (graus.length === 3 && graus.every((g) => g !== null) && Math.abs(graus[0] + graus[1] + graus[2] - 180) > 0.01) {
      erros.push(`os ângulos escritos somam ${num(graus[0] + graus[1] + graus[2])}°, e não 180°`);
    }
    return erros;
  },
  descrever(d) {
    const n = d.nomes ?? LETRAS, tipo = d.reto ? 'retângulo' : d.forma && !d.lados ? d.forma.replace('equilatero', 'equilátero').replace('isosceles', 'isósceles').replace('obtusangulo', 'obtusângulo') : '';
    const ls = (d.rotulosLados ?? []).map((t, i) => (t ? `${n[i] ?? ''}${n[(i + 1) % 3] ?? ''} = ${t}` : null)).filter(Boolean);
    const as = (d.rotulosAngulos ?? []).map((t, i) => (t ? `ângulo ${n[i] ?? LETRAS[i]} = ${t}` : null)).filter(Boolean);
    return `Triângulo ${tipo} ${n.join('')}`.replace(/\s+/g, ' ').trim() + (d.reto ? `, com ângulo reto em ${n[LETRAS.indexOf(d.reto)] ?? d.reto}` : '')
      + ([...ls, ...as].length ? `; ${[...ls, ...as].join(', ')}` : '') + (d.cevianas?.length ? `; traçada(s): ${d.cevianas.map((c) => `${c.tipo} de ${c.vertice}`).join(', ')}` : '') + '.';
  },
  desenhar(d) {
    const W = 320, H = 230, { pts: P } = encaixar(verticesTriangulo(d), W, H, 40), G = centroide(P), n = d.nomes ?? LETRAS;
    let corpo = poligono(P, { preenche: COR.suave, largura: 2.4 });
    n.forEach((t, i) => { if (t) corpo += rotuloVertice(P[i], G, t, { dist: 16 }); });
    (d.rotulosLados ?? []).forEach((t, i) => { if (t) corpo += rotuloLado(P[i], P[(i + 1) % 3], G, t, { dist: 14 }); });
    P.forEach((V, i) => {
      const reto = d.reto === LETRAS[i], rot = d.rotulosAngulos?.[i];
      if (reto || rot) corpo += marcaAngulo(V, P[(i + 1) % 3], P[(i + 2) % 3], { reto, rotulo: reto ? null : rot, r: 24, distRotulo: 13 });
    });
    (d.cevianas ?? []).forEach((c, k) => {
      const i = LETRAS.indexOf(c.vertice), pe = peCeviana(P, i, c.tipo);
      let s = linha(P[i][0], P[i][1], pe[0], pe[1], { cor: COR.destaque, tracejado: true });
      if (c.tipo === 'altura') s += marcaAngulo(pe, P[i], P[(i + 1) % 3], { reto: true, r: 18 });
      corpo += passo(k, s);
    });
    return { larg: W, alt: H, corpo };
  },
};

const FATORES = [1, 0.78, 1.12, 0.86, 1.05, 0.8, 1.1, 0.9, 1, 0.84, 1.08, 0.92];
const poligono_ = {
  resumo: 'Polígono regular ou não regular (3 a 12 lados), com vértices, rótulos e diagonais a partir de um vértice.',
  habilidades: ['9G1.4', '9G2.3', '9M2.2'],
  campos: { lados: 'número de lados (3 a 12)', regular: 'opcional: false desenha um não regular', nomes: 'opcional: true põe letras nos vértices',
    rotulosLados: 'opcional: textos dos lados, na ordem', rotulosAngulos: 'opcional: textos dos ângulos internos', diagonais: 'opcional: true traça as diagonais do 1º vértice' },
  exemplo: { lados: 6, nomes: true, diagonais: true },
  conferir: (d) => juntar(inteiro(d, 'lados', 3, 12), lista(d, 'rotulosLados', 0, 12, true), lista(d, 'rotulosAngulos', 0, 12, true)),
  descrever: (d) => `${d.regular === false ? 'Polígono não regular' : 'Polígono regular'} de ${d.lados} lados (${NOME_POLIGONO[d.lados]})`
    + (d.diagonais ? `, com as ${d.lados - 3} diagonais que saem de um vértice` : '') + '.',
  desenhar(d) {
    const W = 300, H = 240, n = d.lados, cx = W / 2, cy = H / 2, R = 92, ini = 90 + (n % 2 ? 0 : 180 / n);
    const P = Array.from({ length: n }, (_, i) => polar(cx, cy, R * (d.regular === false ? FATORES[i] : 1), ini + (i * 360) / n));
    const G = [cx, cy];
    let corpo = poligono(P, { preenche: COR.suave, largura: 2.4 });
    if (d.diagonais) for (let k = 2; k < n - 1; k += 1) corpo += passo(k - 2, linha(P[0][0], P[0][1], P[k][0], P[k][1], { cor: COR.destaque, tracejado: true }));
    if (d.nomes) P.forEach((V, i) => { corpo += rotuloVertice(V, G, String.fromCharCode(65 + i), { dist: 16 }); });
    (d.rotulosLados ?? []).forEach((t, i) => { if (t) corpo += rotuloLado(P[i], P[(i + 1) % n], G, t); });
    (d.rotulosAngulos ?? []).forEach((t, i) => { if (t) corpo += marcaAngulo(P[i], P[(i + 1) % n], P[(i + n - 1) % n], { rotulo: t, r: 20 }); });
    return { larg: W, alt: H, corpo };
  },
};

const angulo = {
  resumo: 'Ângulo com vértice, dois lados (semirretas), arco e medida; ângulo reto ganha o quadradinho.',
  habilidades: ['9G1.5', '9G1.10', '9G2.3'],
  campos: { graus: 'medida usada no desenho (1 a 180)', rotulo: 'opcional: texto do arco (padrão: a medida, ex.: "50°"; use "x" para incógnita)',
    nomes: 'opcional: [ponto do 1º lado, vértice, ponto do 2º lado], ex.: ["A","O","B"]' },
  exemplo: { graus: 50, nomes: ['A', 'O', 'B'] },
  conferir: (d) => juntar(numero(d, 'graus', false, 1, 180), lista(d, 'nomes', 3, 3, true)),
  descrever: (d) => `Ângulo ${d.nomes ? d.nomes.join('') + ' ' : ''}de ${d.rotulo ?? num(d.graus) + '°'}.`,
  desenhar(d) {
    const W = 300, H = 170, V = [d.graus > 110 ? 150 : 70, 136], L = 150, A = polar(V[0], V[1], L, 0), B = polar(V[0], V[1], L * 0.9, d.graus);
    let corpo = linha(V[0], V[1], A[0], A[1], { largura: 2.4 }) + linha(V[0], V[1], B[0], B[1], { largura: 2.4 });
    corpo += passo(0, marcaAngulo(V, A, B, { reto: d.graus === 90, rotulo: d.graus === 90 ? null : d.rotulo ?? `${num(d.graus)}°`, r: 34, distRotulo: 16 }));
    if (d.nomes) {
      corpo += texto(A[0] - 4, A[1] + 20, d.nomes[0], { negrito: true }) + texto(V[0] - 4, V[1] + 20, d.nomes[1], { negrito: true });
      const [bx, by] = polar(V[0], V[1], L * 0.9 + 14, d.graus);
      corpo += texto(bx, by, d.nomes[2], { negrito: true, meio: true });
    }
    return { larg: W, alt: H, corpo };
  },
};

const retangulo = {
  resumo: 'Retângulo ou quadrado em escala, com medidas e malha opcional (contar quadradinhos de área).',
  habilidades: ['9M2.2', '9M2.3'],
  campos: { base: 'medida da base (número)', altura: 'medida da altura (número)', rotuloBase: 'opcional (ex.: "8 cm"; padrão: o número)',
    rotuloAltura: 'opcional', malha: 'opcional: true desenha a malha de 1 em 1 (medidas inteiras até 20)' },
  exemplo: { base: 6, altura: 4, rotuloBase: '6 m', rotuloAltura: '4 m', malha: true },
  conferir(d) {
    const e = juntar(numero(d, 'base', false, 1e-9), numero(d, 'altura', false, 1e-9));
    if (e.length || !d.malha) return e;
    return Number.isInteger(d.base) && Number.isInteger(d.altura) && d.base <= 20 && d.altura <= 20 ? [] : ['com "malha", base e altura precisam ser inteiros até 20'];
  },
  descrever: (d) => `${d.base === d.altura ? 'Quadrado' : 'Retângulo'} de base ${d.rotuloBase ?? num(d.base)} e altura ${d.rotuloAltura ?? num(d.altura)}`
    + (d.malha ? ', desenhado sobre malha quadriculada' : '') + '.',
  desenhar(d) {
    const W = 320, H = 220, { pts, escala } = encaixar([[0, 0], [d.base, d.altura]], W, H, 40), [x0, y1] = pts[0], [x1, y0] = pts[1];
    let corpo = ret(x0, y0, x1 - x0, y1 - y0, { preenche: COR.suave, largura: 0 });
    if (d.malha) {
      let m = '';
      for (let i = 1; i < d.base; i += 1) m += linha(x0 + i * escala, y0, x0 + i * escala, y1, { cor: COR.grade, largura: 1 });
      for (let j = 1; j < d.altura; j += 1) m += linha(x0, y0 + j * escala, x1, y0 + j * escala, { cor: COR.grade, largura: 1 });
      corpo += m;
    }
    corpo += ret(x0, y0, x1 - x0, y1 - y0, { largura: 2.4 });
    corpo += texto((x0 + x1) / 2, y1 + 20, d.rotuloBase ?? num(d.base), { tam: 13 }) + texto(x1 + 8, (y0 + y1) / 2 + 4, d.rotuloAltura ?? num(d.altura), { tam: 13, ancora: 'start' });
    return { larg: W, alt: H, corpo: corpo };
  },
};

export const MOLDES = { triangulo, poligono: poligono_, angulo, retangulo };
