// Peças de desenho das miniaturas (V2.1): caixas, bolas, sombras, moeda, parábola e fundos.
// Só cores de token (--ic-* e --mini-*), zero <filter>, zero cores fixas.

export const T = 'stroke="var(--ic-contorno)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
export const TF = 'stroke="var(--ic-contorno)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
export const cor = (c) => `fill="var(--ic-${c})"`;
export const caixa = (x, y, l, a, c, r = 6, extra = '') => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" ${cor(c)} ${T}${extra ? ' ' + extra : ''}/>`;
export const caixaSombra = (x, y, l, a, r = 6, dx = 0, dy = 3, op = 0.22) => `<rect x="${x + dx}" y="${y + dy}" width="${l}" height="${a}" rx="${r}" fill="var(--ic-contorno)" fill-opacity="${op}"/>`;
export const topoClaro = (x, y, l, a = 6, r = 3, op = 0.35) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" fill="var(--ic-branco)" fill-opacity="${op}"/>`;
export const bola = (x, y, r, c, st = T) => `<circle cx="${x}" cy="${y}" r="${r}" ${cor(c)} ${st}/>`;
export const forma = (d, c, st = T) => `<path d="${d}" ${cor(c)} ${st}/>`;
export const risco = (d, c = 'contorno', e = 2.5, op = 1) => `<path d="${d}" fill="none" stroke="var(--ic-${c})" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` stroke-opacity="${op}"` : ''}/>`;
export const traco = (d, e = 2.2, op = 1, dash = '') => `<path d="${d}" fill="none" stroke="var(--mini-traco)" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` stroke-opacity="${op}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
export const letra = (x, y, t, n = 16, c = 'var(--ic-contorno)') => `<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" fill="${c}">${t}</text>`;
export const sombraElipse = (cx, cy, rx, ry, op = 0.2) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="var(--ic-contorno)" fill-opacity="${op}"/>`;

export const estrela = (x, y, r, c = 'amarelo', st = TF) => {
  const p = [...Array(10)].map((_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r;
    return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  });
  return forma(`M${p.join('L')}Z`, c, st);
};

export const brilho4 = (x, y, r = 4, c = 'branco', op = 0.85) =>
  `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="var(--ic-${c})" fill-opacity="${op}"/>`;

export const fundoJogo = (constelacao = '') =>
  '<circle cx="136" cy="18" r="26" fill="var(--ic-roxo)" fill-opacity="0.18"/>'
  + '<circle cx="24" cy="76" r="28" fill="var(--ic-ciano)" fill-opacity="0.10"/>'
  + '<path d="M0 80Q80 68 160 80V90H0Z" fill="var(--ic-contorno)" fill-opacity="0.16"/>'
  + constelacao
  + '<circle cx="16" cy="14" r="1.4" fill="var(--ic-branco)" fill-opacity="0.65"/>'
  + '<circle cx="146" cy="20" r="1.5" fill="var(--ic-branco)" fill-opacity="0.6"/>'
  + '<circle cx="140" cy="72" r="1.1" fill="var(--ic-amarelo)" fill-opacity="0.65"/>'
  + '<circle cx="22" cy="22" r="1.0" fill="var(--ic-ciano)" fill-opacity="0.6"/>'
  + brilho4(150, 12, 3.2, 'amarelo', 0.75)
  + brilho4(12, 74, 2.6, 'branco', 0.55);

// Cantoneiras discretas de prancheta (sem faixa diagonal espelhada).
export const fundoLab = () => traco('M6 12V6H12M148 6H154V12M154 78V84H148M12 84H6V78', 1.4, 0.25);

export const moeda = (x, y, r, lado) => {
  const rim = bola(x, y + 1.5, r, 'moeda-2', 'stroke="var(--ic-contorno)" stroke-width="2"');
  const face = bola(x, y, r, 'moeda', 'stroke="var(--ic-contorno)" stroke-width="2"');
  const anel = `<circle cx="${x}" cy="${y}" r="${(r * 0.76).toFixed(1)}" fill="none" stroke="var(--ic-moeda-2)" stroke-width="1.2" stroke-opacity="0.6"/>`;
  const det = lado === 'cara'
    ? risco(`M${(x - r * 0.3).toFixed(1)} ${(y - r * 0.2).toFixed(1)}v.1M${(x + r * 0.3).toFixed(1)} ${(y - r * 0.2).toFixed(1)}v.1`, 'contorno', Math.max(1.8, r * 0.2))
      + risco(`M${(x - r * 0.38).toFixed(1)} ${(y + r * 0.18).toFixed(1)}q${(r * 0.38).toFixed(1)} ${(r * 0.42).toFixed(1)} ${(r * 0.76).toFixed(1)} 0`, 'contorno', Math.max(1.4, r * 0.12))
    : letra(x, y + r * 0.44, '1', (r * 1.25).toFixed(1));
  return rim + face + anel + det;
};

// Pedaço da parábola de vértice (80, vy), de x = 80 + a até x = 80 + b.
export const parabola = (a, b, vy = 72, k = 0.045) => {
  const y = (p) => (vy - k * p).toFixed(1);
  return `M${80 + a} ${y(a * a)}Q${80 + (a + b) / 2} ${y(a * b)} ${80 + b} ${y(b * b)}`;
};
