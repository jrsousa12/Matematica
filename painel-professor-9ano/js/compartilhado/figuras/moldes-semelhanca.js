// Moldes de Geometria (3): teorema de Pitágoras (com opções de limpeza e altura), relações métricas e semelhança.
import { COR, poligono, linha, texto, passo, marcaAngulo, rotuloLado, rotuloVertice, centroide, encaixar, num } from './pecas.js';
import { numero, lista, juntar } from './regras.js';
import { verticesTriangulo, MOLDES as GEO } from './moldes-geometria.js';

const medida = (t) => { const m = String(t ?? '').trim().match(/^(\d+(?:,\d+)?)(\s*[a-zA-Z²]+)?$/); return m ? Number(m[1].replace(',', '.')) : null; };

const pitagoras = {
  resumo: 'Triângulo retângulo com um quadrado sobre cada lado (ou modo limpo sem quadrados) e altura relativa opcional.',
  habilidades: ['9G2.4', '9N1.6'],
  campos: {
    a: 'cateto horizontal (número)',
    b: 'cateto vertical (número)',
    hipotenusa: 'opcional: se for dada, o conferidor checa a conta',
    mostrar: 'opcional: "areas" (padrão: 9, 16, 25), "letras" (a², b², c²) ou "nada"',
    rotulosLados: 'opcional: [cateto a, cateto b, hipotenusa], ex.: ["3", "4", "x"]',
    semQuadrados: 'opcional: true desenha só o triângulo retângulo limpo (sem os quadrados nos lados)',
    altura: 'opcional: true desenha a altura tracejada relativa à hipotenusa',
    rotuloAltura: 'opcional: texto da altura quando altura=true, ex.: "h" ou "4,8"',
  },
  exemplo: { a: 3, b: 4, mostrar: 'areas' },
  conferir(d) {
    const e = juntar(numero(d, 'a', false, 1e-9), numero(d, 'b', false, 1e-9), numero(d, 'hipotenusa', true, 1e-9), lista(d, 'rotulosLados', 3, 3, true));
    if (e.length) return e;
    const c = Math.hypot(d.a, d.b);
    return d.hipotenusa !== undefined && Math.abs(d.hipotenusa - c) > 1e-6 ? [`a hipotenusa de catetos ${num(d.a)} e ${num(d.b)} mede ${num(c, 3)}, e não ${num(d.hipotenusa)}`] : [];
  },
  calcular(d) {
    const c = Math.hypot(d.a, d.b), h = (d.a * d.b) / c;
    return [{ nome: 'hipotenusa', valor: num(c, 3) }, { nome: 'area', valor: num((d.a * d.b) / 2, 3) }, { nome: 'altura', valor: num(h, 3) }];
  },
  descrever: (d) => {
    const base = `Triângulo retângulo de catetos ${num(d.a)} e ${num(d.b)} e hipotenusa ${num(Math.hypot(d.a, d.b), 2)}`;
    if (d.semQuadrados) return base + (d.altura ? ', com altura tracejada relativa à hipotenusa.' : '.');
    return base + ', com um quadrado construído sobre cada lado'
      + (d.mostrar === 'nada' ? '.' : `; as áreas dos quadrados são ${num(d.a ** 2)}, ${num(d.b ** 2)} e ${num(d.a ** 2 + d.b ** 2)}.`);
  },
  desenhar(d) {
    const { a, b } = d, c = Math.hypot(a, b), n = [b / c, a / c], semQ = Boolean(d.semQuadrados);
    const T = [[0, 0], [a, 0], [0, b]];
    const Qa = [[0, 0], [a, 0], [a, -a], [0, -a]], Qb = [[0, 0], [0, b], [-b, b], [-b, 0]];
    const Qc = [[a, 0], [0, b], [n[0] * c, b + n[1] * c], [a + n[0] * c, n[1] * c]];
    const W = semQ ? 300 : 320, H = semQ ? 220 : 320;
    const basePts = semQ ? T : [...T, ...Qa, ...Qb, ...Qc];
    const { pts } = encaixar(basePts, W, H, semQ ? 34 : 16);
    const t = pts.slice(0, 3), G = centroide(t), rl = d.rotulosLados ?? [num(a), num(b), num(c)];
    let corpo = poligono(t, { preenche: COR.suave, largura: 2.4 }) + marcaAngulo(t[0], t[1], t[2], { reto: true, r: 18 });
    if (semQ) {
      corpo += rotuloLado(t[0], t[1], G, rl[0], { dist: 14 }) + rotuloLado(t[0], t[2], G, rl[1], { dist: 14 });
    }
    corpo += rotuloLado(t[1], t[2], G, rl[2], { dist: semQ ? 14 : -14 });
    let idx = 1;
    let saida = passo(0, corpo);
    if (d.altura) {
      const k = (b * b) / (c * c);
      const P = [t[2][0] + k * (t[1][0] - t[2][0]), t[2][1] + k * (t[1][1] - t[2][1])];
      const mh = [(t[0][0] + P[0]) / 2, (t[0][1] + P[1]) / 2];
      const altTxt = d.rotuloAltura ?? 'h';
      saida += passo(idx++, linha(t[0][0], t[0][1], P[0], P[1], { cor: COR.destaque, largura: 2, tracejado: '5 4' })
        + marcaAngulo(P, t[0], t[1], { reto: true, r: 10 })
        + texto(mh[0] - 8, mh[1] - 4, altTxt, { tam: 12, negrito: true, cor: COR.destaque }));
    }
    if (!semQ) {
      const qa = pts.slice(3, 7), qb = pts.slice(7, 11), qc = pts.slice(11);
      const modo = d.mostrar ?? 'areas', area = (v, l) => (modo === 'areas' ? num(v) : modo === 'letras' ? l : '');
      [[qa, a * a, 'a²', 0], [qb, b * b, 'b²', 1], [qc, c * c, 'c²', 2]].forEach(([q, v, l, i]) => {
        const [cx, cy] = centroide(q);
        saida += passo(idx + i, poligono(q, { preenche: COR.preenche, cor: COR.traco, largura: 1.8 }) + (area(v, l) ? texto(cx, cy, area(v, l), { tam: 13, negrito: true, meio: true }) : ''));
      });
    }
    return { larg: W, alt: H, corpo: saida };
  },
};

const relacoes_metricas = {
  resumo: 'Triângulo retângulo com hipotenusa na base, altura tracejada h e projeções m e n (h² = m·n, b² = a·m, c² = a·n).',
  habilidades: ['9G2.4'],
  campos: {
    m: 'projeção esquerda sobre a hipotenusa (número positivo)',
    n: 'projeção direita sobre a hipotenusa (número positivo)',
    rotulos: 'opcional: [m, n, h, b, c, a] para exibir nos segmentos (ex.: ["9", "16", "h", "", "", "25"])',
  },
  exemplo: { m: 9, n: 16, rotulos: ['9', '16', 'h', 'b', 'c', '25'] },
  conferir(d) {
    return juntar(numero(d, 'm', false, 1e-9), numero(d, 'n', false, 1e-9), lista(d, 'rotulos', 6, 6, true));
  },
  calcular(d) {
    const a = d.m + d.n, h = Math.sqrt(d.m * d.n), b = Math.sqrt(a * d.m), c = Math.sqrt(a * d.n);
    return [
      { nome: 'hipotenusa (a)', valor: num(a, 3) },
      { nome: 'altura (h)', valor: num(h, 3) },
      { nome: 'cateto esquerdo (b)', valor: num(b, 3) },
      { nome: 'cateto direito (c)', valor: num(c, 3) },
      { nome: 'area', valor: num((a * h) / 2, 3) },
    ];
  },
  descrever: (d) => `Triângulo retângulo com hipotenusa de base ${num(d.m + d.n)}, dividida pela altura relativa em duas projeções de medidas ${num(d.m)} e ${num(d.n)}.`,
  desenhar(d) {
    const a = d.m + d.n, h = Math.sqrt(d.m * d.n);
    const B = [0, 0], C = [a, 0], A = [d.m, h], H = [d.m, 0];
    const W = 340, Hpx = 210, { pts } = encaixar([B, C, A, H], W, Hpx, 34);
    const [bP, cP, aP, hP] = pts, G = centroide([bP, cP, aP]);
    const rl = d.rotulos ?? [num(d.m), num(d.n), 'h', 'b', 'c', num(a)];
    let s = passo(0, poligono([bP, cP, aP], { preenche: COR.suave, largura: 2.3 })
      + marcaAngulo(aP, bP, cP, { reto: true, r: 14 })
      + rotuloVertice(aP, G, 'A', { dist: 14, tam: 12 })
      + rotuloVertice(bP, G, 'B', { dist: 14, tam: 12 })
      + rotuloVertice(cP, G, 'C', { dist: 14, tam: 12 }));
    s += passo(1, linha(aP[0], aP[1], hP[0], hP[1], { cor: COR.destaque, largura: 2, tracejado: '5 4' })
      + marcaAngulo(hP, aP, cP, { reto: true, r: 10 })
      + rotuloVertice(hP, aP, 'H', { dist: -14, tam: 11 }));
    if (rl[2]) s += passo(1, texto((aP[0] + hP[0]) / 2 + 11, (aP[1] + hP[1]) / 2, rl[2], { tam: 13, negrito: true, cor: COR.destaque }));
    if (rl[0]) s += passo(2, rotuloLado(bP, hP, G, rl[0], { dist: 15 }));
    if (rl[1]) s += passo(2, rotuloLado(hP, cP, G, rl[1], { dist: 15 }));
    if (rl[3]) s += passo(2, rotuloLado(bP, aP, G, rl[3], { dist: 14 }));
    if (rl[4]) s += passo(2, rotuloLado(aP, cP, G, rl[4], { dist: 14 }));
    if (rl[5]) s += passo(3, texto((bP[0] + cP[0]) / 2, bP[1] + 28, `a = ${rl[5]}`, { tam: 12, negrito: true, cor: COR.traco }));
    return { larg: W, alt: Hpx, corpo: s };
  },
};

const semelhantes = {
  resumo: 'Dois triângulos semelhantes lado a lado (o segundo ampliado ou reduzido pela razão), com medidas correspondentes.',
  habilidades: ['9G1.7', '9G2.5', '9A2.1'],
  campos: { lados: '[AB, BC, CA] do primeiro triângulo (números, dão a forma)', razao: 'quanto o segundo é maior (ex.: 2) ou menor (ex.: 0.5)',
    nomes1: 'opcional: ["A","B","C"]', nomes2: 'opcional: ["D","E","F"]', rotulos1: 'opcional: textos dos lados do 1º', rotulos2: 'opcional: textos dos lados do 2º',
    rotulosAngulos: 'opcional: textos dos ângulos (iguais nos dois)' },
  exemplo: { lados: [4, 3, 2.5], razao: 1.5, rotulos1: ['4', '3', null], rotulos2: ['6', 'x', null] },
  conferir(d) {
    const e = juntar(lista(d, 'lados', 3, 3), numero(d, 'razao', false, 0.2, 5), lista(d, 'rotulos1', 3, 3, true), lista(d, 'rotulos2', 3, 3, true));
    if (e.length) return e;
    const g = GEO.triangulo.conferir({ lados: d.lados });
    if (g.length) return g;
    return [0, 1, 2].flatMap((i) => {
      const m1 = medida(d.rotulos1?.[i]), m2 = medida(d.rotulos2?.[i]);
      return m1 !== null && m2 !== null && Math.abs(m2 / m1 - d.razao) > 1e-6 ? [`lado ${i + 1}: ${d.rotulos1[i]} para ${d.rotulos2[i]} não está na razão ${num(d.razao)}`] : [];
    });
  },
  descrever: (d) => `Dois triângulos semelhantes, ${(d.nomes1 ?? ['A', 'B', 'C']).join('')} e ${(d.nomes2 ?? ['D', 'E', 'F']).join('')}; o segundo tem os lados ${num(d.razao)} vez(es) os do primeiro`
    + (d.rotulos1 ? `. Medidas: ${d.rotulos1.map((t, i) => (t || d.rotulos2?.[i] ? `${t ?? '?'} corresponde a ${d.rotulos2?.[i] ?? '?'}` : null)).filter(Boolean).join('; ')}` : '') + '.',
  desenhar(d) {
    const T1 = verticesTriangulo({ lados: d.lados }), xs = T1.map((p) => p[0]), gap = 0.8 * Math.max(...d.lados);
    const desloc = Math.max(...xs) + gap - Math.min(...xs) * d.razao, T2 = T1.map(([x, y]) => [x * d.razao + desloc, y * d.razao]);
    const W = 340, H = 220, { pts } = encaixar([...T1, ...T2], W, H, 34), t1 = pts.slice(0, 3), t2 = pts.slice(3);
    const n1 = d.nomes1 ?? ['A', 'B', 'C'], n2 = d.nomes2 ?? ['D', 'E', 'F'];
    let corpo = '';
    [[t1, n1, d.rotulos1], [t2, n2, d.rotulos2]].forEach(([t, nomes, rot], k) => {
      const G = centroide(t);
      let s = poligono(t, { preenche: k ? COR.preenche : COR.suave, largura: 2.2 });
      nomes.forEach((nm, i) => { s += rotuloVertice(t[i], G, nm, { dist: 14, tam: 13 }); });
      (rot ?? []).forEach((r, i) => { if (r) s += rotuloLado(t[i], t[(i + 1) % 3], G, r, { dist: 12 }); });
      (d.rotulosAngulos ?? []).forEach((r, i) => { if (r) s += marcaAngulo(t[i], t[(i + 1) % 3], t[(i + 2) % 3], { rotulo: r, r: 16, distRotulo: 11, tam: 11 }); });
      corpo += passo(k, s);
    });
    return { larg: W, alt: H, corpo };
  },
};

export const MOLDES = { pitagoras, relacoes_metricas, semelhantes };
