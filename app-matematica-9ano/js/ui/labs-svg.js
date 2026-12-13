// Desenhos SVG dos Laboratórios Interativos (Etapa 9: F9.1, F9.5, F9.9, F9.10, F9.12).

export function svgPizza(num, den) {
  const cx = 60, cy = 60, r = 50;
  const fatias = [];
  for (let i = 0; i < den; i++) {
    const a1 = (i * 2 * Math.PI) / den - Math.PI / 2;
    const a2 = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const grande = (a2 - a1) > Math.PI ? 1 : 0;
    const fill = i < num ? 'var(--primaria)' : 'transparent';
    const op = i < num ? '0.28' : '0';
    fatias.push(`<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${grande} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" fill-opacity="${op}" stroke="currentColor" stroke-width="2"/>`);
  }
  return `<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">${fatias.join('')}</svg>`;
}

export function svgPlano(px = 2, py = 1) {
  const mapX = (x) => 90 + x * 16;
  const mapY = (y) => 90 - y * 16;
  const grade = [-4, -3, -2, -1, 1, 2, 3, 4].map((v) =>
    `<line x1="${mapX(v)}" y1="12" x2="${mapX(v)}" y2="168" stroke="currentColor" opacity="0.12"/>
     <line x1="12" y1="${mapY(v)}" x2="168" y2="${mapY(v)}" stroke="currentColor" opacity="0.12"/>`).join('');
  return `<svg viewBox="0 0 180 180" width="180" height="180" class="lab-svg-plano" aria-label="Plano cartesiano">
    ${grade}
    <line x1="12" y1="90" x2="168" y2="90" stroke="currentColor" stroke-width="1.8"/>
    <line x1="90" y1="12" x2="90" y2="168" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="${mapX(px)}" cy="${mapY(py)}" r="6" fill="var(--primaria)"/>
  </svg>`;
}

export function svgFuncao(a, b, c = 0) {
  const pts = [];
  for (let x = -4; x <= 4; x += 0.5) {
    const y = c * x * x + a * x + b;
    const sx = 90 + x * 18;
    const sy = 90 - y * 14;
    if (sy >= 4 && sy <= 176) pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }
  return `<svg viewBox="0 0 180 180" width="180" height="180" aria-label="Gráfico de função">
    <line x1="10" y1="90" x2="170" y2="90" stroke="currentColor" opacity="0.35" stroke-width="1.5"/>
    <line x1="90" y1="10" x2="90" y2="170" stroke="currentColor" opacity="0.35" stroke-width="1.5"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--primaria)" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

export function svgBarras(valores) {
  const max = Math.max(1, ...valores);
  return `<svg viewBox="0 0 180 110" width="180" height="110" aria-label="Gráfico de barras">
    <line x1="12" y1="95" x2="168" y2="95" stroke="currentColor" stroke-width="2"/>
    ${valores.map((v, i) => {
      const h = Math.round((v / max) * 72);
      return `<rect x="${22 + i * 36}" y="${95 - h}" width="24" height="${h}" rx="4" fill="var(--primaria)" opacity="0.8"/>`;
    }).join('')}
  </svg>`;
}

export function svgQuemE(tipo) {
  if (tipo === 'triangulo') return '<svg viewBox="0 0 100 80" width="100" height="80"><path d="M15 65 L50 15 L85 65" fill="none" stroke="var(--primaria)" stroke-width="4" stroke-linecap="round"/></svg>';
  if (tipo === 'parabola') return '<svg viewBox="0 0 100 80" width="100" height="80"><path d="M15 20 Q50 90 85 20" fill="none" stroke="var(--primaria)" stroke-width="4" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 100 80" width="100" height="80"><path d="M15 65 A35 35 0 0 1 85 65" fill="none" stroke="var(--primaria)" stroke-width="4" stroke-linecap="round"/></svg>';
}
