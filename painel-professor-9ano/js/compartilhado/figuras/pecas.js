// Motor de figuras: peças básicas (kit). Geram SVG em texto puro, sem DOM: funcionam no celular e no Node.
// Os moldes (moldes-*.js) montam as figuras com estas peças. Peça útil em 2+ moldes vem para cá.
// Cores por variável CSS (com valor padrão): seguem o modo escuro e o alto contraste do app.

export const COR = {
  traco: 'currentColor',
  destaque: 'var(--fig-destaque, #2a52be)',
  preenche: 'var(--fig-preenche, #9db4f0)',
  suave: 'var(--fig-suave, #e3e9fb)',
  grade: 'var(--fig-grade, #c9d1e3)',
  fundo: 'var(--fig-fundo, #ffffff)',
  alerta: 'var(--fig-alerta, #c2410c)',
};
export const SERIES = [1, 2, 3, 4, 5, 6].map((i) => `var(--fig-s${i}, ${['#2a52be', '#c2410c', '#1e7a46', '#6b3fc4', '#8a6a00', '#0e7490'][i - 1]})`);

export const r2 = (v) => Math.round(v * 100) / 100;
export const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Número em pt-BR: vírgula decimal, ponto de milhar e sinal de menos tipográfico.
export function num(v, casas = 2) {
  const t = Number(v).toLocaleString('pt-BR', { maximumFractionDigits: casas });
  return t.replace('-', '−');
}

// Largura estimada de um texto (a mesma estimativa é usada pelo conferidor de figuras).
export const largura = (texto, tam = 14) => String(texto).length * tam * 0.58;

const atr = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => ` ${k}="${typeof v === 'number' ? r2(v) : v}"`).join('');

// o: { tam, ancora ('middle'|'start'|'end'), cor, negrito, meio (centra na vertical), classe }
export function texto(x, y, t, o = {}) {
  return `<text${atr({ x, y, 'font-size': o.tam ?? 14, 'text-anchor': o.ancora ?? 'middle',
    fill: o.cor ?? COR.traco, 'font-weight': o.negrito ? 700 : undefined,
    'dominant-baseline': o.meio ? 'central' : undefined, class: o.classe })}>${esc(t)}</text>`;
}

const tracoAtr = (o, padrao = {}) => ({ stroke: o.cor ?? padrao.cor ?? COR.traco, 'stroke-width': o.largura ?? padrao.largura ?? 2,
  'stroke-dasharray': o.tracejado ? '6 4' : undefined, 'stroke-linecap': 'round', class: o.classe });

export const linha = (x1, y1, x2, y2, o = {}) => `<line${atr({ x1, y1, x2, y2, ...tracoAtr(o) })}/>`;
export const circulo = (cx, cy, r, o = {}) => `<circle${atr({ cx, cy, r, fill: o.preenche ?? 'none', ...tracoAtr(o, { largura: o.preenche && !o.cor ? 0 : 2 }) })}/>`;
export const caminho = (d, o = {}) => `<path${atr({ d, fill: o.preenche ?? 'none', 'stroke-linejoin': 'round', ...tracoAtr(o) })}/>`;
export const retangulo = (x, y, w, h, o = {}) => `<rect${atr({ x, y, width: w, height: h, rx: o.raio, fill: o.preenche ?? 'none', ...tracoAtr(o) })}/>`;
export const poligono = (pts, o = {}) => `<polygon${atr({ points: pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' '),
  fill: o.preenche ?? 'none', 'stroke-linejoin': 'round', ...tracoAtr(o) })}/>`;
export const pontoMarcado = (x, y, o = {}) => circulo(x, y, o.r ?? 4, { preenche: o.cor ?? COR.destaque });

// Seta de (x1,y1) até (x2,y2) com ponta triangular.
export function seta(x1, y1, x2, y2, o = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = o.ponta ?? 9, cor = o.cor ?? COR.traco;
  const b1 = [x2 - p * Math.cos(a - 0.45), y2 - p * Math.sin(a - 0.45)], b2 = [x2 - p * Math.cos(a + 0.45), y2 - p * Math.sin(a + 0.45)];
  const fim = [x2 - p * 0.7 * Math.cos(a), y2 - p * 0.7 * Math.sin(a)];
  return linha(x1, y1, fim[0], fim[1], { ...o, cor }) + poligono([[x2, y2], b1, b2], { preenche: cor, cor, largura: 1 });
}

// Ponto a partir do centro, com ângulo em graus no sentido da matemática (0 = direita, anti-horário).
export const polar = (cx, cy, r, graus) => [cx + r * Math.cos((graus * Math.PI) / 180), cy - r * Math.sin((graus * Math.PI) / 180)];

// Setor circular (pizza). Ângulos em graus da matemática; vai de g0 a g1 no sentido horário (como relógio).
export function setor(cx, cy, r, g0, g1, o = {}) {
  if (Math.abs(g0 - g1) >= 359.999) return circulo(cx, cy, r, o);
  const [x0, y0] = polar(cx, cy, r, g0), [x1, y1] = polar(cx, cy, r, g1), grande = Math.abs(g0 - g1) > 180 ? 1 : 0;
  return caminho(`M${r2(cx)} ${r2(cy)}L${r2(x0)} ${r2(y0)}A${r} ${r} 0 ${grande} 1 ${r2(x1)} ${r2(y1)}Z`, o);
}

// Marca de ângulo em V entre os raios V→P1 e V→P2 (o menor dos dois). Reto = quadradinho. Rótulo na bissetriz.
export function marcaAngulo(V, P1, P2, o = {}) {
  const r = o.r ?? 22, a1 = Math.atan2(P1[1] - V[1], P1[0] - V[0]);
  let dif = Math.atan2(P2[1] - V[1], P2[0] - V[0]) - a1;
  while (dif <= -Math.PI) dif += 2 * Math.PI;
  while (dif > Math.PI) dif -= 2 * Math.PI;
  if (Math.abs(Math.abs(dif) - Math.PI) < 1e-9) dif = -Math.PI; // ângulo raso: arco por cima
  const em = (a, raio) => [V[0] + raio * Math.cos(a), V[1] + raio * Math.sin(a)], cor = o.cor ?? COR.destaque;
  let s;
  if (o.reto) {
    const q = r * 0.55, u = em(a1, q), w = em(a1 + dif, q), c = [u[0] + w[0] - V[0], u[1] + w[1] - V[1]];
    s = caminho(`M${r2(u[0])} ${r2(u[1])}L${r2(c[0])} ${r2(c[1])}L${r2(w[0])} ${r2(w[1])}`, { cor, largura: 1.6 });
  } else {
    const [x0, y0] = em(a1, r), [x1, y1] = em(a1 + dif, r);
    s = caminho(`M${r2(x0)} ${r2(y0)}A${r} ${r} 0 0 ${dif > 0 ? 1 : 0} ${r2(x1)} ${r2(y1)}`, { cor, largura: 1.8 });
  }
  if (o.rotulo) {
    const [lx, ly] = em(a1 + dif / 2, r + (o.distRotulo ?? 14));
    s += texto(lx, ly, o.rotulo, { tam: o.tam ?? 13, meio: true, cor });
  }
  return s;
}

// Rótulo no meio do segmento P1P2, empurrado para longe do ponto "centro" (fica do lado de fora da figura).
export function rotuloLado(P1, P2, centro, t, o = {}) {
  const m = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1;
  let n = [-dy / L, dx / L];
  if ((m[0] + n[0] - centro[0]) ** 2 + (m[1] + n[1] - centro[1]) ** 2 < (m[0] - centro[0]) ** 2 + (m[1] - centro[1]) ** 2) n = [-n[0], -n[1]];
  const d = o.dist ?? 14;
  return texto(m[0] + n[0] * d, m[1] + n[1] * d, t, { tam: o.tam ?? 13, meio: true, cor: o.cor });
}

// Rótulo de vértice, empurrado para fora a partir do centro da figura.
export function rotuloVertice(V, centro, t, o = {}) {
  const dx = V[0] - centro[0], dy = V[1] - centro[1], L = Math.hypot(dx, dy) || 1, d = o.dist ?? 14;
  return texto(V[0] + (dx / L) * d, V[1] + (dy / L) * d, t, { tam: o.tam ?? 14, meio: true, negrito: true, cor: o.cor });
}

export const centroide = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

// Encaixa pontos (coordenadas da matemática, y para cima) numa caixa W x H com margem, mantendo a proporção.
export function encaixar(pts, W, H, margem = 36) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const esc_ = Math.min((W - 2 * margem) / (maxX - minX || 1), (H - 2 * margem) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * esc_) / 2, oy = (H - (maxY - minY) * esc_) / 2;
  return { pts: pts.map(([x, y]) => [ox + (x - minX) * esc_, H - oy - (y - minY) * esc_]), escala: esc_ };
}

// Quebra um texto em linhas de até n caracteres (sem cortar palavras).
export function quebrar(t, n = 44) {
  const linhas = [];
  String(t).split(/\s+/).forEach((p) => {
    const ult = linhas[linhas.length - 1];
    if (ult !== undefined && (ult + ' ' + p).length <= n) linhas[linhas.length - 1] = ult + ' ' + p;
    else linhas.push(p);
  });
  return linhas;
}

// Elemento que aparece em sequência quando a figura é animada (passo 0, 1, 2...). Parada, aparece direto.
export const passo = (i, conteudo, intervalo = 0.7) => `<g class="fg-passo" style="animation-delay:${r2(i * intervalo)}s">${conteudo}</g>`;

const ESTILO_ANIMADO = '<style>.fg-animado .fg-passo{animation:fg-surge .5s ease-out both}'
  + '@keyframes fg-surge{from{opacity:0}to{opacity:1}}'
  + '@media (prefers-reduced-motion:reduce){.fg-animado .fg-passo{animation:none}}</style>';

// Envelope final: viewBox, descrição acessível (leitura em voz alta) e estilo da animação, se houver.
export function svg(W, H, corpo, o = {}) {
  const d = esc(o.descricao ?? '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(W)} ${r2(H)}" width="100%" style="max-width:${r2(W * 1.4)}px"`
    + ` role="img" aria-label="${d}" class="fg${o.animado ? ' fg-animado' : ''}" font-family="inherit">`
    + `<title>${d}</title>${o.animado ? ESTILO_ANIMADO : ''}${corpo}</svg>`;
}
