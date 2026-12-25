// Pontos do mapa no visual Arquipélago (uma ilha por habilidade).
// Cada função devolve o miolo de um <g class="estrela ..."> (o toque e o cartão são os mesmos da Constelação,
// em ceu-mapa.js). Cores só por classe (css/mapa-visuais.css). Estados: apagada, contorno, brilhando, acesa, ouro.

// Ilha: areia embaixo, morro de grama em cima. Fechada vira neblina tracejada; dominada ganha bandeira; ouro, o baú.
function ilha(p, estado) {
  const { x, y } = p;
  if (estado === 'apagada') return `<ellipse class="mv-neblina" cx="${x}" cy="${y + 1.5}" rx="4.6" ry="1.9"/>`;
  const areia = `<ellipse class="mv-areia" cx="${x}" cy="${y + 1.8}" rx="4.8" ry="1.8"/>`;
  if (estado === 'contorno') return areia;
  const morro = `<path class="mv-grama" d="M${x - 3.4} ${y + 1.6} Q${x} ${y - 3.4} ${x + 3.4} ${y + 1.6} Z"/>`;
  if (estado === 'brilhando') return `${areia}${morro}<path class="mv-palmeira" d="M${x + 1.6} ${y} q-0.2 -2 0.8 -3 M${x + 2.4} ${y - 3} q-1.6 -0.8 -2.2 0.4 M${x + 2.4} ${y - 3} q1.6 -0.8 2 0.4"/>`;
  const bandeira = `<line class="mv-mastro" x1="${x}" y1="${y + 0.4}" x2="${x}" y2="${y - 4.4}"/><path class="mv-bandeira" d="M${x} ${y - 4.4} l3.2 1 l-3.2 1.2 Z"/>`;
  const bau = estado === 'ouro' ? `<rect class="mv-bau" x="${x + 2}" y="${y + 0.4}" width="2.6" height="1.8" rx="0.4"/>` : '';
  return `${areia}${morro}${bandeira}${bau}`;
}

export const FORMAS = { arquipelago: ilha };
export const formaDoPonto = (visual, p, estado) => (FORMAS[visual] || (() => ''))(p, estado);
