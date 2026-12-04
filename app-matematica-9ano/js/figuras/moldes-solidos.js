// Moldes de sólidos: prisma, pirâmide, cubo, paralelepípedo, cilindro, cone e esfera em perspectiva,
// com arestas escondidas tracejadas. O conferidor calcula vértices, faces e arestas (relação de Euler).
import { COR, linha, poligono, caminho, circulo, texto, passo, r2 } from './pecas.js';
import { inteiro, opcao, juntar, ADJ_BASE } from './regras.js';

const TIPOS = ['prisma', 'piramide', 'cubo', 'paralelepipedo', 'cilindro', 'cone', 'esfera'];
const NOME = { prisma: 'Prisma', piramide: 'Pirâmide', cubo: 'Cubo', paralelepipedo: 'Paralelepípedo', cilindro: 'Cilindro', cone: 'Cone', esfera: 'Esfera' };

export function contagem(d) {
  const n = d.tipo === 'cubo' || d.tipo === 'paralelepipedo' ? 4 : d.lados;
  if (d.tipo === 'piramide') return { vertices: n + 1, faces: n + 1, arestas: 2 * n };
  if (['prisma', 'cubo', 'paralelepipedo'].includes(d.tipo)) return { vertices: 2 * n, faces: n + 2, arestas: 3 * n };
  return null; // corpos redondos não têm vértices, faces e arestas no sentido dos poliedros
}

const elipse = (cx, cy, rx, ry, metade, o = {}) => caminho(metade === 'frente' ? `M${r2(cx - rx)} ${r2(cy)}A${rx} ${ry} 0 0 0 ${r2(cx + rx)} ${r2(cy)}`
  : metade === 'tras' ? `M${r2(cx - rx)} ${r2(cy)}A${rx} ${ry} 0 0 1 ${r2(cx + rx)} ${r2(cy)}`
    : `M${r2(cx - rx)} ${r2(cy)}A${rx} ${ry} 0 1 0 ${r2(cx + rx)} ${r2(cy)}A${rx} ${ry} 0 1 0 ${r2(cx - rx)} ${r2(cy)}`, o);

// Prisma ou pirâmide de base regular, vista de cima e de lado (base achatada).
function poliedro(d) {
  const n = d.lados, cx = 150, R = 92, k = 0.32, yb = 196, yt = 54, ang = (i) => 0.35 + (2 * Math.PI * i) / n;
  const B = Array.from({ length: n }, (_, i) => [cx + R * Math.cos(ang(i)), yb + R * k * Math.sin(ang(i))]);
  const atras = (t) => Math.sin(t) < -1e-6, xs = B.map((p) => p[0]), extremos = [xs.indexOf(Math.min(...xs)), xs.indexOf(Math.max(...xs))];
  let s = '';
  B.forEach((p, i) => {
    const q = B[(i + 1) % n], meio = ang(i) + Math.PI / n;
    s += linha(p[0], p[1], q[0], q[1], { tracejado: atras(meio), largura: atras(meio) ? 1.5 : 2.2 });
  });
  const escondido = (i) => atras(ang(i)) && !extremos.includes(i);
  if (d.tipo === 'piramide') {
    B.forEach((p, i) => { s += linha(p[0], p[1], cx, yt, { tracejado: escondido(i), largura: escondido(i) ? 1.5 : 2.2 }); });
  } else {
    const T = B.map(([x, y]) => [x, y - (yb - yt - R * k)]);
    s = poligono(T, { preenche: COR.suave, largura: 2.2 }) + s;
    B.forEach((p, i) => { s += linha(p[0], p[1], T[i][0], T[i][1], { tracejado: escondido(i), largura: escondido(i) ? 1.5 : 2.2 }); });
  }
  if (d.rotulos?.altura) s += texto(cx + R + 10, (yb + yt) / 2, d.rotulos.altura, { tam: 13, ancora: 'start' });
  return s;
}

function caixa(d) {
  const w = d.tipo === 'cubo' ? 120 : 170, h = d.tipo === 'cubo' ? 120 : 96, p = d.tipo === 'cubo' ? 60 : 70, dx = p * 0.7, dy = -p * 0.55, x = 30, y = 70;
  const F = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], T = F.map(([a, b]) => [a + dx, b + dy]);
  let s = poligono(F, { preenche: COR.suave, largura: 2.2 }) + poligono([F[0], T[0], T[1], F[1]], { largura: 2.2 }) + poligono([F[1], T[1], T[2], F[2]], { largura: 2.2 });
  s += linha(T[3][0], T[3][1], T[0][0], T[0][1], { tracejado: true, largura: 1.5 }) + linha(T[3][0], T[3][1], T[2][0], T[2][1], { tracejado: true, largura: 1.5 })
    + linha(T[3][0], T[3][1], F[3][0], F[3][1], { tracejado: true, largura: 1.5 });
  const r = d.rotulos ?? {};
  if (r.comprimento ?? r.aresta) s += texto(x + w / 2, y + h + 20, r.comprimento ?? r.aresta, { tam: 13 });
  if (r.altura) s += texto(x - 8, y + h / 2 + 4, r.altura, { tam: 13, ancora: 'end' });
  if (r.largura) s += texto(x + w + dx / 2 + 8, y + h + dy / 2 + 6, r.largura, { tam: 13, ancora: 'start' });
  return s;
}

function redondo(d) {
  const cx = 150, rx = 80, ry = 22, r = d.rotulos ?? {};
  let s = '';
  if (d.tipo === 'esfera') {
    s = circulo(cx, 130, rx + 10, { preenche: COR.suave, cor: COR.traco, largura: 2.2 })
      + elipse(cx, 130, rx + 10, ry, 'frente', { largura: 1.6 }) + elipse(cx, 130, rx + 10, ry, 'tras', { tracejado: true, largura: 1.3 });
    if (r.raio) s += linha(cx, 130, cx + rx + 10, 130, { cor: COR.destaque }) + texto(cx + (rx + 10) / 2, 122, r.raio, { tam: 13 });
    return s;
  }
  const yb = 200, yt = 50;
  if (d.tipo === 'cilindro') {
    s += `<rect x="${cx - rx}" y="${yt}" width="${2 * rx}" height="${yb - yt}" fill="${COR.suave}" stroke="none"/>` + elipse(cx, yt, rx, ry, 'inteira', { preenche: COR.suave, largura: 2.2 });
    s += linha(cx - rx, yt, cx - rx, yb, { largura: 2.2 }) + linha(cx + rx, yt, cx + rx, yb, { largura: 2.2 });
  } else {
    s += poligono([[cx - rx, yb], [cx, yt - 10], [cx + rx, yb]], { preenche: COR.suave, largura: 0 }) + linha(cx - rx, yb, cx, yt - 10, { largura: 2.2 }) + linha(cx + rx, yb, cx, yt - 10, { largura: 2.2 });
  }
  s += elipse(cx, yb, rx, ry, 'frente', { largura: 2.2 }) + elipse(cx, yb, rx, ry, 'tras', { tracejado: true, largura: 1.5 });
  if (r.raio) s += linha(cx, yb, cx + rx, yb, { cor: COR.destaque }) + texto(cx + rx / 2, yb - 6, r.raio, { tam: 13 });
  if (r.altura) s += linha(cx, yb, cx, d.tipo === 'cone' ? yt - 10 : yt, { cor: COR.destaque, tracejado: true, largura: 1.5 }) + texto(cx + 6, (yb + yt) / 2, r.altura, { tam: 13, ancora: 'start' });
  return s;
}

const solido = {
  resumo: 'Sólido em perspectiva (prisma, pirâmide, cubo, paralelepípedo, cilindro, cone, esfera), arestas escondidas tracejadas e medidas.',
  habilidades: ['9G1.2', '9G1.3', '9M2.4'],
  campos: { tipo: TIPOS.join(', '), lados: 'para prisma e pirâmide: lados da base (3 a 8)',
    rotulos: 'opcional: { "altura": "10 cm", "raio": "3 cm", "aresta": "4 cm", "comprimento": "..", "largura": ".." }' },
  exemplo: { tipo: 'prisma', lados: 5, rotulos: { altura: 'h' } },
  conferir(d) {
    const e = juntar(opcao(d, 'tipo', TIPOS, false));
    if (e.length) return e;
    return ['prisma', 'piramide'].includes(d.tipo) ? juntar(inteiro(d, 'lados', 3, 8)) : [];
  },
  calcular(d) {
    const c = contagem(d);
    return c ? [`vértices ${c.vertices}, faces ${c.faces}, arestas ${c.arestas} (V + F − A = ${c.vertices + c.faces - c.arestas})`] : [];
  },
  descrever: (d) => `${NOME[d.tipo]}${['prisma', 'piramide'].includes(d.tipo) ? ` de base ${ADJ_BASE[d.lados]}` : ''}`
    + (d.rotulos ? `; medidas indicadas: ${Object.entries(d.rotulos).map(([k, v]) => `${k} ${v}`).join(', ')}` : '') + '.',
  desenhar(d) {
    const corpo = ['prisma', 'piramide'].includes(d.tipo) ? poliedro(d) : ['cubo', 'paralelepipedo'].includes(d.tipo) ? caixa(d) : redondo(d);
    return { larg: 300, alt: 240, corpo: passo(0, corpo) };
  },
};

export const MOLDES = { solido };
