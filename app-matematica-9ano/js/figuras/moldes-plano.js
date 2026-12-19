// Moldes do plano: plano cartesiano (pontos, segmentos, polígonos, retas e parábolas) e malha quadriculada.
import { COR, SERIES, linha, poligono, caminho, texto, passo, seta, pontoMarcado, num, r2 } from './pecas.js';
import { lista, inteiro, juntar } from './regras.js';

export function textoFuncao(f) {
  const termos = f.c !== undefined && f.a ? [[f.a, 'x²'], [f.b ?? 0, 'x'], [f.c, '']] : [[f.a ?? 0, 'x'], [f.b ?? 0, '']];
  let s = '';
  termos.filter(([v]) => v !== 0).forEach(([v, x]) => {
    const coef = Math.abs(v) === 1 && x ? '' : num(Math.abs(v));
    s += (v < 0 ? (s ? ' − ' : '−') : s ? ' + ' : '') + coef + x;
  });
  return `y = ${s || '0'}`;
}
const valor = (f, x) => (f.c !== undefined && f.a ? f.a * x * x + (f.b ?? 0) * x + f.c : (f.a ?? 0) * x + (f.b ?? 0));

function conferirFaixa(d, c) {
  const v = d[c];
  if (!Array.isArray(v) || v.length !== 2 || !v.every(Number.isInteger)) return `"${c}" precisa ser [mínimo, máximo] com inteiros`;
  return v[1] - v[0] < 2 || v[1] - v[0] > 24 ? `"${c}": a faixa precisa ter de 2 a 24 unidades` : null;
}

const plano_cartesiano = {
  resumo: 'Plano cartesiano com eixos, malha, pontos com nome, segmentos, polígonos (transformações) e gráficos de retas e parábolas.',
  habilidades: ['9G2.8', '9G1.1', '9A1.5', '9A1.8', '9A2.5'],
  campos: { x: '[mínimo, máximo] do eixo x', y: '[mínimo, máximo] do eixo y', pontos: 'opcional: [{ "x": 2, "y": 3, "rotulo": "A" }]',
    segmentos: 'opcional: [["A","B"]] (pelos nomes dos pontos)', poligonos: 'opcional: [{ "pontos": [[1,1],[3,1],[2,3]], "rotulo": "F" }]',
    funcoes: 'opcional: reta { "a": 2, "b": 1 } (y = ax + b) ou parábola { "a": 1, "b": 0, "c": -4 }', grade: 'opcional: false esconde a malha',
    coordenadas: 'opcional: true escreve (x, y) ao lado de cada ponto' },
  exemplo: { x: [-4, 5], y: [-3, 5], pontos: [{ x: 1, y: 3, rotulo: 'A' }, { x: 4, y: -1, rotulo: 'B' }], segmentos: [['A', 'B']], funcoes: [{ a: 0.5, b: 1 }] },
  conferir(d) {
    const e = juntar(conferirFaixa(d, 'x'), conferirFaixa(d, 'y'), lista(d, 'pontos', 0, 12, true), lista(d, 'segmentos', 0, 12, true),
      lista(d, 'poligonos', 0, 4, true), lista(d, 'funcoes', 0, 3, true));
    if (e.length) return e;
    const dentro = (x, y) => x >= d.x[0] && x <= d.x[1] && y >= d.y[0] && y <= d.y[1], nomes = (d.pontos ?? []).map((p) => p.rotulo);
    return [
      ...(d.pontos ?? []).flatMap((p, i) => (dentro(p.x, p.y) ? [] : [`o ponto ${p.rotulo ?? i + 1} (${p.x}, ${p.y}) está fora do plano desenhado`])),
      ...(d.segmentos ?? []).flatMap((s) => (s.every((n) => nomes.includes(n)) ? [] : [`segmento ${s.join('')}: use nomes de pontos existentes`])),
      ...(d.poligonos ?? []).flatMap((p, i) => (Array.isArray(p.pontos) && p.pontos.length >= 3 && p.pontos.every(([x, y]) => dentro(x, y)) ? [] : [`polígono ${i + 1}: precisa de 3+ vértices dentro do plano`])),
      ...(d.funcoes ?? []).flatMap((f, i) => (typeof f.a === 'number' ? [] : [`função ${i + 1}: falta o número "a"`])),
    ];
  },
  calcular(d) {
    const p = Object.fromEntries((d.pontos ?? []).map((q) => [q.rotulo, q]));
    return (d.segmentos ?? []).map(([a, b]) => `${a}${b}: comprimento ${num(Math.hypot(p[b].x - p[a].x, p[b].y - p[a].y), 3)}, ponto médio (${num((p[a].x + p[b].x) / 2)}, ${num((p[a].y + p[b].y) / 2)})`);
  },
  descrever(d) {
    const partes = [];
    if (d.pontos?.length) partes.push('pontos ' + d.pontos.map((p) => `${p.rotulo ?? ''}(${num(p.x)}, ${num(p.y)})`).join(', '));
    if (d.segmentos?.length) partes.push('segmento(s) ' + d.segmentos.map((s) => s.join('')).join(', '));
    if (d.poligonos?.length) partes.push(d.poligonos.map((p) => `polígono ${p.rotulo ?? ''} de vértices ${p.pontos.map(([x, y]) => `(${num(x)}, ${num(y)})`).join(', ')}`).join('; '));
    if (d.funcoes?.length) partes.push('gráfico(s) de ' + d.funcoes.map(textoFuncao).join(' e '));
    return `Plano cartesiano com x de ${d.x[0]} a ${d.x[1]} e y de ${d.y[0]} a ${d.y[1]}` + (partes.length ? `: ${partes.join('; ')}.` : '.');
  },
  desenhar(d) {
    const [x0, x1] = d.x, [y0, y1] = d.y, u = Math.min(300 / (x1 - x0), 260 / (y1 - y0), 32), m = 22;
    const X = (x) => m + (x - x0) * u, Y = (y) => m + (y1 - y) * u, W = 2 * m + (x1 - x0) * u, H = 2 * m + (y1 - y0) * u;
    const ex = Math.min(Math.max(0, y0), y1), ey = Math.min(Math.max(0, x0), x1);
    let corpo = '';
    if (d.grade !== false) {
      for (let x = x0; x <= x1; x += 1) corpo += linha(X(x), Y(y0), X(x), Y(y1), { cor: COR.grade, largura: 1 });
      for (let y = y0; y <= y1; y += 1) corpo += linha(X(x0), Y(y), X(x1), Y(y), { cor: COR.grade, largura: 1 });
    }
    corpo += seta(X(x0) - 8, Y(ex), X(x1) + 14, Y(ex), { largura: 1.8 }) + seta(X(ey), Y(y0) + 8, X(ey), Y(y1) - 14, { largura: 1.8 });
    corpo += texto(X(x1) + 12, Y(ex) - 8, 'x', { tam: 13, negrito: true }) + texto(X(ey) + 10, Y(y1) - 6, 'y', { tam: 13, negrito: true });
    for (let x = x0; x <= x1; x += 1) if (x !== ey) corpo += texto(X(x), Y(ex) + 14, num(x), { tam: 10 });
    for (let y = y0; y <= y1; y += 1) if (y !== ex) corpo += texto(X(ey) - 6, Y(y) + 4, num(y), { tam: 10, ancora: 'end' });
    let k = 0;
    (d.poligonos ?? []).forEach((p, i) => {
      corpo += passo(k++, poligono(p.pontos.map(([x, y]) => [X(x), Y(y)]), { preenche: SERIES[i], cor: SERIES[i], largura: 2 }).replace('<polygon', '<polygon fill-opacity="0.3"')
        + (p.rotulo ? texto(X(p.pontos[0][0]) - 8, Y(p.pontos[0][1]) - 6, p.rotulo, { negrito: true, cor: SERIES[i] }) : ''));
    });
    (d.funcoes ?? []).forEach((f, i) => {
      let dd = '', fora = true;
      for (let s = 0; s <= 160; s += 1) {
        const x = x0 + ((x1 - x0) * s) / 160, y = valor(f, x);
        if (y < y0 - 0.5 || y > y1 + 0.5) { fora = true; continue; }
        dd += `${fora ? 'M' : 'L'}${r2(X(x))} ${r2(Y(Math.max(y0 - 0.5, Math.min(y1 + 0.5, y))))}`; fora = false;
      }
      corpo += passo(k++, caminho(dd, { cor: SERIES[(i + 1) % 6], largura: 2.6 }));
    });
    const P = Object.fromEntries((d.pontos ?? []).map((p) => [p.rotulo, p]));
    (d.segmentos ?? []).forEach(([a, b]) => { corpo += passo(k++, linha(X(P[a].x), Y(P[a].y), X(P[b].x), Y(P[b].y), { cor: COR.destaque, largura: 2.4 })); });
    (d.pontos ?? []).forEach((p) => {
      const rot = (p.rotulo ?? '') + (d.coordenadas ? ` (${num(p.x)}, ${num(p.y)})` : '');
      corpo += passo(k++, pontoMarcado(X(p.x), Y(p.y), { r: 4.5 }) + (rot ? texto(X(p.x) + 7, Y(p.y) - 7, rot, { tam: 12, negrito: true, ancora: 'start', cor: COR.destaque }) : ''), 0.4);
    });
    return { larg: W, alt: H, corpo };
  },
};

// Área pela fórmula do cadarço e perímetro pela soma dos lados (vértices na malha).
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0)) / 2;
const perimetro = (pts) => pts.reduce((s, [x, y], i) => s + Math.hypot(pts[(i + 1) % pts.length][0] - x, pts[(i + 1) % pts.length][1] - y), 0);

const fmtPasso = (v) => String(Number(v.toFixed(4))).replace('.', ',');
const malha_quadriculada = {
  resumo: 'Malha quadriculada com figuras (área, perímetro, ampliação, simetria), eixos numerados com escala e caminhos com seta (deslocamento em mapa).',
  habilidades: ['9M2.2', '9M2.3', '9G1.1', '9G2.1', '9G2.2'],
  campos: { colunas: 'quadradinhos na horizontal (2 a 24)', linhas: 'quadradinhos na vertical (2 a 20)',
    figuras: 'opcional: [{ "pontos": [[0,0],[4,0],[4,3]], "rotulo": "A" }] (vértices nos cruzamentos; (0,0) = canto de baixo à esquerda)',
    caminhos: 'opcional: [{ "pontos": [[0,0],[3,0],[3,2]] }] (seta no fim)',
    pontos: 'opcional: [{ "x": 1, "y": 2, "rotulo": "Escola" }]',
    eixos: 'opcional: true desenha eixos x e y com valores dos intervalos',
    passo: 'opcional: valor de cada quadradinho nos eixos (padrão 1)',
    unidade: 'opcional: unidade exibida nos eixos (ex.: "km", "m")' },
  exemplo: { colunas: 10, linhas: 6, figuras: [{ pontos: [[1, 1], [5, 1], [5, 3], [3, 3], [3, 5], [1, 5]], rotulo: 'F' }],
    caminhos: [{ pontos: [[6, 1], [9, 1], [9, 4]] }], pontos: [{ x: 9, y: 4, rotulo: 'Escola' }] },
  conferir(d) {
    const e = juntar(inteiro(d, 'colunas', 2, 24), inteiro(d, 'linhas', 2, 20), lista(d, 'figuras', 0, 4, true), lista(d, 'caminhos', 0, 3, true), lista(d, 'pontos', 0, 8, true));
    if (e.length) return e;
    if (d.passo !== undefined && (!(typeof d.passo === 'number' && d.passo > 0 && Number.isFinite(d.passo)))) return ['passo precisa ser um número positivo'];
    const ok = ([x, y]) => x >= 0 && x <= d.colunas && y >= 0 && y <= d.linhas;
    return [...(d.figuras ?? []).flatMap((f, i) => (f.pontos?.length >= 3 && f.pontos.every(ok) ? [] : [`figura ${i + 1}: 3+ vértices dentro da malha`])),
      ...(d.caminhos ?? []).flatMap((c, i) => (c.pontos?.length >= 2 && c.pontos.every(ok) ? [] : [`caminho ${i + 1}: 2+ pontos dentro da malha`])),
      ...(d.pontos ?? []).flatMap((p, i) => (ok([p.x, p.y]) ? [] : [`ponto ${i + 1} fora da malha`]))];
  },
  calcular: (d) => (d.figuras ?? []).map((f, i) => `figura ${f.rotulo ?? i + 1}: área ${num(area(f.pontos))} quadradinhos, perímetro ${num(perimetro(f.pontos), 3)} lados de quadradinho`),
  descrever: (d) => `Malha quadriculada de ${d.colunas} por ${d.linhas}`
    + (d.passo && d.passo !== 1 ? ` (escala ${fmtPasso(d.passo)}${d.unidade ? ' ' + d.unidade : ''} por quadradinho)` : '')
    + (d.figuras?.length ? `, com ${d.figuras.map((f) => `a figura ${f.rotulo ?? ''} de ${f.pontos.length} vértices`).join(' e ')}` : '')
    + (d.caminhos?.length ? `, com ${d.caminhos.length} caminho(s) marcado(s) com seta` : '') + (d.pontos?.length ? `; pontos: ${d.pontos.map((p) => p.rotulo).join(', ')}` : '') + '.',
  desenhar(d) {
    const mostrarEixos = d.eixos === true || (d.eixos !== false && (d.caminhos?.length || d.pontos?.length));
    const pEsc = d.passo ?? 1;
    const u = Math.min((mostrarEixos ? 280 : 300) / d.colunas, (mostrarEixos ? 200 : 240) / d.linhas, 36);
    const mEsq = mostrarEixos ? (pEsc !== 1 ? 42 : 30) : 12;
    const mDir = mostrarEixos ? 28 : 12;
    const mTop = mostrarEixos ? 26 : 12;
    const mBase = mostrarEixos ? 32 : 12;
    const X = (x) => mEsq + x * u, Y = (y) => mTop + (d.linhas - y) * u;
    const temRotulo = (d.pontos ?? []).some((p) => p.rotulo);
    const W = mEsq + d.colunas * u + mDir, H = mTop + d.linhas * u + mBase + (temRotulo ? 2 : 0);
    let corpo = '', k = 0;
    for (let x = 0; x <= d.colunas; x += 1) corpo += linha(X(x), Y(0), X(x), Y(d.linhas), { cor: COR.grade, largura: 1 });
    for (let y = 0; y <= d.linhas; y += 1) corpo += linha(X(0), Y(y), X(d.colunas), Y(y), { cor: COR.grade, largura: 1 });
    if (mostrarEixos) {
      const uni = d.unidade ? ` (${d.unidade})` : '';
      corpo += seta(X(0), Y(0), X(d.colunas) + 12, Y(0), { cor: COR.texto, largura: 1.6 });
      corpo += seta(X(0), Y(0), X(0), Y(d.linhas) - 12, { cor: COR.texto, largura: 1.6 });
      corpo += texto(X(d.colunas) + 14, Y(0) - 7, `x${uni}`, { tam: 10.5, negrito: true, ancora: 'end' });
      corpo += texto(X(0) + 8, Y(d.linhas) - 8, `y${uni}`, { tam: 10.5, negrito: true, ancora: 'start' });
      const passoX = d.colunas > 8 ? 2 : 1;
      for (let x = 0; x <= d.colunas; x += passoX) {
        corpo += linha(X(x), Y(0) - 3, X(x), Y(0) + 3, { cor: COR.texto, largura: 1.2 });
        if (x > 0 || passoX === 1) corpo += texto(X(x), Y(0) + 15, fmtPasso(x * pEsc), { tam: 10, ancora: 'middle' });
      }
      const passoY = d.linhas > 8 ? 2 : 1;
      for (let y = 1; y <= d.linhas; y += passoY) {
        corpo += linha(X(0) - 3, Y(y), X(0) + 3, Y(y), { cor: COR.texto, largura: 1.2 });
        corpo += texto(X(0) - 7, Y(y), fmtPasso(y * pEsc), { tam: 10, ancora: 'end', meio: true });
      }
    }
    (d.figuras ?? []).forEach((f, i) => {
      corpo += passo(k++, poligono(f.pontos.map(([x, y]) => [X(x), Y(y)]), { preenche: SERIES[i], cor: SERIES[i], largura: 2.4 }).replace('<polygon', '<polygon fill-opacity="0.35"')
        + (f.rotulo ? texto(...centro(f.pontos.map(([x, y]) => [X(x), Y(y)])), f.rotulo, { negrito: true, meio: true }) : ''));
    });
    (d.caminhos ?? []).forEach((c) => {
      const p = c.pontos.map(([x, y]) => [X(x), Y(y)]), ult = p.length - 1;
      corpo += passo(k++, (ult > 1 ? caminho('M' + p.slice(0, ult).map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L'), { cor: COR.alerta, largura: 3 }) : '')
        + seta(p[ult - 1][0], p[ult - 1][1], p[ult][0], p[ult][1], { cor: COR.alerta, largura: 3 }));
    });
    if (mostrarEixos) {
      (d.pontos ?? []).forEach((p) => {
        if (p.x > 0 && p.y > 0) {
          corpo += linha(X(p.x), Y(p.y), X(p.x), Y(0), { cor: COR.destaque, largura: 1.1, tracejado: true });
          corpo += linha(X(p.x), Y(p.y), X(0), Y(p.y), { cor: COR.destaque, largura: 1.1, tracejado: true });
        }
      });
    }
    (d.pontos ?? []).forEach((p) => {
      const rot = p.rotulo ? texto(X(p.x), Y(p.y) - 9, p.rotulo, { tam: 12, negrito: true }) : '';
      corpo += pontoMarcado(X(p.x), Y(p.y), { r: 5 }) + rot;
    });
    return { larg: W, alt: H, corpo };
  },
};
// Centro de massa da região (fica dentro de figuras em L, ao contrário da média dos vértices).
function centro(pts) {
  let a = 0, cx = 0, cy = 0;
  pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length], c = x * y2 - x2 * y; a += c; cx += (x + x2) * c; cy += (y + y2) * c; });
  return a ? [cx / (3 * a), cy / (3 * a)] : pts[0];
}

export const MOLDES = { plano_cartesiano, malha_quadriculada };
