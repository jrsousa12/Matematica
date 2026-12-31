// Molde de planificações: cubo (qualquer arranjo de 6 quadrados, com conferência se fecha um cubo),
// prisma triangular, pirâmide quadrangular, cilindro e cone.
import { COR, poligono, retangulo, circulo, setor, passo } from './pecas.js';
import { opcao, lista, juntar } from './regras.js';

const TIPOS = ['cubo', 'prisma_triangular', 'piramide_quadrada', 'cilindro', 'cone'];
const CRUZ = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];

// "Rola" um dado sobre os quadrados: é planificação de cubo se cada quadrado cair numa face diferente.
export function fechaCubo(celulas) {
  const chave = ([x, y]) => `${x},${y}`, mapa = new Map(celulas.map((c) => [chave(c), c]));
  if (mapa.size !== 6) return false;
  const faces = new Map([[chave(celulas[0]), { b: 0, t: 1, n: 2, s: 3, l: 4, o: 5 }]]), fila = [celulas[0]];
  const rolar = { '1,0': (e) => ({ ...e, b: e.l, l: e.t, t: e.o, o: e.b }), '-1,0': (e) => ({ ...e, b: e.o, o: e.t, t: e.l, l: e.b }),
    '0,-1': (e) => ({ ...e, b: e.n, n: e.t, t: e.s, s: e.b }), '0,1': (e) => ({ ...e, b: e.s, s: e.t, t: e.n, n: e.b }) };
  while (fila.length) {
    const [x, y] = fila.shift(), e = faces.get(chave([x, y]));
    Object.entries(rolar).forEach(([dir, f]) => {
      const [dx, dy] = dir.split(',').map(Number), viz = [x + dx, y + dy];
      if (mapa.has(chave(viz)) && !faces.has(chave(viz))) { faces.set(chave(viz), f(e)); fila.push(viz); }
    });
  }
  return faces.size === 6 && new Set([...faces.values()].map((e) => e.b)).size === 6;
}

const planificacao = {
  resumo: 'Planificação de sólidos: cubo (qualquer arranjo de 6 quadrados), prisma triangular, pirâmide quadrangular, cilindro e cone.',
  habilidades: ['9G1.3', '9M2.3'],
  campos: { tipo: TIPOS.join(', '), celulas: 'só para cubo, opcional: 6 posições [coluna, linha] dos quadrados (padrão: a cruz)' },
  exemplo: { tipo: 'cubo', celulas: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]] },
  conferir(d) {
    const e = juntar(opcao(d, 'tipo', TIPOS, false), lista(d, 'celulas', 6, 6, true));
    if (e.length || !d.celulas) return e;
    return d.celulas.every((c) => Array.isArray(c) && c.length === 2 && c.every((v) => Number.isInteger(v) && v >= 0 && v <= 5))
      ? [] : ['"celulas": cada posição é [coluna, linha] com inteiros de 0 a 5'];
  },
  calcular: (d) => (d.tipo === 'cubo' ? [`fecha um cubo: ${fechaCubo(d.celulas ?? CRUZ) ? 'sim' : 'NÃO'}`] : []),
  descrever: (d) => ({ cubo: 'Planificação formada por 6 quadrados iguais', prisma_triangular: 'Planificação com 3 retângulos lado a lado e 2 triângulos',
    piramide_quadrada: 'Planificação com um quadrado no centro e 4 triângulos, um em cada lado', cilindro: 'Planificação com um retângulo e 2 círculos',
    cone: 'Planificação com um setor circular e um círculo' })[d.tipo] + '.',
  desenhar(d) {
    const partes = [];
    if (d.tipo === 'cubo') {
      const cel = d.celulas ?? CRUZ, s = 52, mx = Math.max(...cel.map((c) => c[0])), my = Math.max(...cel.map((c) => c[1]));
      cel.forEach(([x, y]) => partes.push(retangulo(10 + x * s, 10 + y * s, s, s, { preenche: COR.suave, largura: 2 })));
      return fim(partes, 20 + (mx + 1) * s, 20 + (my + 1) * s);
    }
    if (d.tipo === 'prisma_triangular') {
      const w = 70, h = 100, x0 = 20, y0 = 72, ht = w * 0.866;
      [0, 1, 2].forEach((i) => partes.push(retangulo(x0 + i * w, y0, w, h, { preenche: COR.suave, largura: 2 })));
      partes.push(poligono([[x0 + w, y0], [x0 + 2 * w, y0], [x0 + 1.5 * w, y0 - ht]], { preenche: COR.preenche, largura: 2 }));
      partes.push(poligono([[x0 + w, y0 + h], [x0 + 2 * w, y0 + h], [x0 + 1.5 * w, y0 + h + ht]], { preenche: COR.preenche, largura: 2 }));
      return fim(partes, 2 * x0 + 3 * w, y0 + h + ht + 10);
    }
    if (d.tipo === 'piramide_quadrada') {
      const s = 80, t = 66, x = 20 + t, y = 10 + t;
      partes.push(retangulo(x, y, s, s, { preenche: COR.preenche, largura: 2 }));
      [[[x, y], [x + s, y], [x + s / 2, y - t]], [[x + s, y], [x + s, y + s], [x + s + t, y + s / 2]],
        [[x, y + s], [x + s, y + s], [x + s / 2, y + s + t]], [[x, y], [x, y + s], [x - t, y + s / 2]]]
        .forEach((tri) => partes.push(poligono(tri, { preenche: COR.suave, largura: 2 })));
      return fim(partes, 2 * x + s - 20 + 20, 2 * y + s - 10 + 10);
    }
    if (d.tipo === 'cilindro') {
      const r = 28, w = 2 * Math.PI * r, h = 90, x = 20, y = 2 * r + 12;
      partes.push(retangulo(x, y, w, h, { preenche: COR.suave, largura: 2 }), circulo(x + w / 2, y - r, r, { preenche: COR.preenche, cor: COR.traco }),
        circulo(x + w / 2, y + h + r, r, { preenche: COR.preenche, cor: COR.traco }));
      return fim(partes, 2 * x + w, y + h + 2 * r + 12);
    }
    const g = 110, r = 36, ang = (360 * r) / g, cx = 150, cy = 16;
    partes.push(setor(cx, cy, g, 270 + ang / 2, 270 - ang / 2, { preenche: COR.suave, largura: 2 }), circulo(cx, cy + g + r, r, { preenche: COR.preenche, cor: COR.traco }));
    return fim(partes, 300, cy + g + 2 * r + 12);
  },
};
const fim = (partes, larg, alt) => ({ larg, alt, corpo: partes.map((p, i) => passo(i, p, 0.4)).join('') });

export const MOLDES = { planificacao };
