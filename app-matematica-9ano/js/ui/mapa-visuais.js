// Pontos do mapa nos visuais Caderno de campo (uma folha por habilidade) e Arquipélago (uma ilha por habilidade).
// Cada função devolve o miolo de um <g class="estrela ..."> (o toque e o cartão são os mesmos da Constelação,
// em ceu-mapa.js). Cores só por classe (css/mapa-visuais.css). Estados: apagada, contorno, brilhando, acesa, ouro.

const OURO = (x, y) => `<circle class="mv-selo" cx="${x}" cy="${y}" r="1.7"/><path class="mv-selo-risco" d="M${x - 0.7} ${y} l0.5 0.6 l0.9 -1.2"/>`;

// Folha de caderno: 6 x 8 unidades, com a pontinha dobrada. Acesa leva um "visto"; ouro leva um selo dourado.
function folha(p, estado) {
  const x = p.x - 3; const y = p.y - 4;
  const corpo = `<path class="mv-folha" d="M${x} ${y} h4.4 l1.6 1.6 v6.4 h-6 Z"/>`;
  const dobra = estado === 'apagada' ? '' : `<path class="mv-dobra" d="M${x + 4.4} ${y} v1.6 h1.6"/>`;
  const riscos = estado === 'apagada' || estado === 'contorno' ? ''
    : `<line class="mv-risco" x1="${x + 1}" y1="${y + 3}" x2="${x + 5}" y2="${y + 3}"/><line class="mv-risco" x1="${x + 1}" y1="${y + 4.6}" x2="${x + 4}" y2="${y + 4.6}"/>`;
  const visto = estado === 'acesa' || estado === 'ouro' ? `<path class="mv-visto" d="M${x + 1.4} ${y + 6.2} l1.2 1.2 l2.4 -2.6"/>` : '';
  const marca = estado === 'brilhando' ? `<rect class="mv-marca-texto" x="${x + 0.8}" y="${y + 2.2}" width="4.4" height="1.6" rx="0.4"/>` : '';
  return `${corpo}${dobra}${marca}${riscos}${visto}${estado === 'ouro' ? OURO(x + 6, y + 0.4) : ''}`;
}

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

export const FORMAS = { caderno: folha, arquipelago: ilha };
export const formaDoPonto = (visual, p, estado) => (FORMAS[visual] || (() => ''))(p, estado);
