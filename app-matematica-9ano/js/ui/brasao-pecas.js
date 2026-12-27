// Peças comuns do desenho do brasão V4: amarelo, traço escuro, as estrelas e a gema.

export const AM = '#ffd23f';
export const K = '#080b26';

export function estrelaFacetada(x, y, r, corClara = '#fff3a6', corEscura = '#d69000', p = 5, k = 0.44) {
  let out = `<g style="transform-origin:${x}px ${y}px">`;
  const pts = [];
  for (let i = 0; i < p * 2; i++) {
    const a = (Math.PI * i) / p - Math.PI / 2;
    const q = i % 2 ? r * k : r;
    pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]);
  }
  for (let i = 0; i < p * 2; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % (p * 2)];
    out += `<polygon points="${x.toFixed(1)},${y.toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${i % 2 === 0 ? corClara : corEscura}"/>`;
  }
  const poly = pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  out += `<polygon points="${poly}" fill="none" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;
  out += `<circle cx="${x}" cy="${y}" r="${(r * 0.14).toFixed(1)}" fill="#fff" opacity=".78"/></g>`;
  return out;
}

export function estrelaSimples(x, y, r, f = AM, p = 5, k = 0.45, cls = '') {
  const d = [...Array(p * 2)].map((_, i) => {
    const a = (Math.PI * i) / p - Math.PI / 2;
    const q = i % 2 ? r * k : r;
    return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  }).join('L');
  return `<path${cls ? ` class="${cls}"` : ''} style="transform-origin:${x}px ${y}px" d="M${d}Z" fill="${f}" stroke="${K}" stroke-width="2.1" stroke-linejoin="round"/>`;
}

export function gemaFacetada(x, y, rx, ry, cor, corClara, corEscura) {
  return `<g>
    <polygon points="${x},${y - ry} ${x + rx},${y} ${x},${y + ry} ${x - rx},${y}" fill="${cor}" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="${x},${y - ry} ${x + rx * 0.52},${y} ${x - rx * 0.52},${y}" fill="${corClara}" opacity=".9"/>
    <polygon points="${x - rx},${y} ${x - rx * 0.52},${y} ${x},${y + ry}" fill="${corEscura}" opacity=".8"/>
    <polygon points="${x},${y - ry * 0.5} ${x + rx * 0.34},${y} ${x},${y + ry * 0.5} ${x - rx * 0.34},${y}" fill="#fff" opacity=".28"/>
    <polygon points="${x},${y - ry * 0.5} ${x + rx * 0.34},${y} ${x},${y + ry * 0.5} ${x - rx * 0.34},${y}" fill="none" stroke="#fff" stroke-width=".85" opacity=".72"/>
  </g>`;
}
