// Moldes de Geometria (3): teorema de Pitágoras com quadrados nos lados e triângulos semelhantes.
import { COR, poligono, texto, passo, marcaAngulo, rotuloLado, rotuloVertice, centroide, encaixar, num } from './pecas.js';
import { numero, lista, juntar } from './regras.js';
import { verticesTriangulo, MOLDES as GEO } from './moldes-geometria.js';

const medida = (t) => { const m = String(t ?? '').trim().match(/^(\d+(?:,\d+)?)(\s*[a-zA-Z²]+)?$/); return m ? Number(m[1].replace(',', '.')) : null; };

const pitagoras = {
  resumo: 'Triângulo retângulo com um quadrado sobre cada lado e as áreas (a² + b² = c²); animado, os quadrados surgem um a um.',
  habilidades: ['9G2.4', '9N1.6'],
  campos: { a: 'cateto horizontal (número)', b: 'cateto vertical (número)', hipotenusa: 'opcional: se for dada, o conferidor checa a conta',
    mostrar: 'opcional: "areas" (padrão: 9, 16, 25), "letras" (a², b², c²) ou "nada"', rotulosLados: 'opcional: [cateto a, cateto b, hipotenusa], ex.: ["3", "4", "x"]' },
  exemplo: { a: 3, b: 4, mostrar: 'areas' },
  conferir(d) {
    const e = juntar(numero(d, 'a', false, 1e-9), numero(d, 'b', false, 1e-9), numero(d, 'hipotenusa', true, 1e-9), lista(d, 'rotulosLados', 3, 3, true));
    if (e.length) return e;
    const c = Math.hypot(d.a, d.b);
    return d.hipotenusa !== undefined && Math.abs(d.hipotenusa - c) > 1e-6 ? [`a hipotenusa de catetos ${num(d.a)} e ${num(d.b)} mede ${num(c, 3)}, e não ${num(d.hipotenusa)}`] : [];
  },
  descrever: (d) => `Triângulo retângulo de catetos ${num(d.a)} e ${num(d.b)} e hipotenusa ${num(Math.hypot(d.a, d.b), 2)}, com um quadrado construído sobre cada lado`
    + (d.mostrar === 'nada' ? '.' : `; as áreas dos quadrados são ${num(d.a ** 2)}, ${num(d.b ** 2)} e ${num(d.a ** 2 + d.b ** 2)}.`),
  desenhar(d) {
    const { a, b } = d, c = Math.hypot(a, b), n = [b / c, a / c];
    const T = [[0, 0], [a, 0], [0, b]], Qa = [[0, 0], [a, 0], [a, -a], [0, -a]], Qb = [[0, 0], [0, b], [-b, b], [-b, 0]];
    const Qc = [[a, 0], [0, b], [n[0] * c, b + n[1] * c], [a + n[0] * c, n[1] * c]];
    const W = 320, H = 320, { pts } = encaixar([...T, ...Qa, ...Qb, ...Qc], W, H, 16), t = pts.slice(0, 3), qa = pts.slice(3, 7), qb = pts.slice(7, 11), qc = pts.slice(11);
    const modo = d.mostrar ?? 'areas', area = (v, l) => (modo === 'areas' ? num(v) : modo === 'letras' ? l : '');
    const rl = d.rotulosLados ?? [num(a), num(b), num(c)], G = centroide(t);
    let corpo = passo(0, poligono(t, { preenche: COR.suave, largura: 2.4 }) + marcaAngulo(t[0], t[1], t[2], { reto: true, r: 20 })
      + rotuloLado(t[1], t[2], G, rl[2], { dist: -14 }));
    [[qa, a * a, 'a²', 0], [qb, b * b, 'b²', 1], [qc, c * c, 'c²', 2]].forEach(([q, v, l, i]) => {
      const [cx, cy] = centroide(q);
      corpo += passo(i + 1, poligono(q, { preenche: i === 2 ? COR.preenche : COR.suave, largura: 2 }) + texto(cx, cy, area(v, l), { tam: 15, negrito: true, meio: true })
        + (i < 2 ? rotuloLado(t[0], t[i + 1], [cx, cy], rl[i], { dist: 12 }) : ''));
    });
    return { larg: W, alt: H, corpo };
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

export const MOLDES = { pitagoras, semelhantes };
