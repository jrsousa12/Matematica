// Desenho do topo do Resultado nos visuais Caderno (nota a caneta vermelha, como na folha corrigida) e Arquipélago
// (ilha com uma bandeirinha por acerto e o barco chegando; baú aberto na prática perfeita). A Constelação não usa:
// lá o topo são as estrelinhas do progresso. Só decoração (aria-hidden): o número de acertos está no título.
// Cores e letra só por classe (css/resultado-visuais.css).

function nota(r) {
  const perfeita = r.total && r.acertos === r.total;
  return `<svg class="rv rv--caderno" viewBox="0 0 160 84" width="160" height="84" aria-hidden="true">
    <ellipse class="rv-circulo" cx="80" cy="42" rx="46" ry="30" transform="rotate(-6 80 42)"/>
    <text class="rv-nota" x="80" y="54" text-anchor="middle">${r.acertos}/${r.total}</text>
    <path class="rv-rabisco" d="M44 76q12-6 24 0t24 0 24 0"/>
    ${perfeita ? '<path class="rv-estrela" d="M136 14l3 7 7 .6-5.4 4.6 1.7 7-6.3-3.8-6.3 3.8 1.7-7L126 21.6l7-.6z"/>' : ''}
  </svg>`;
}

function ilha(r) {
  const n = Math.min(r.acertos, 10);
  const perfeita = r.total && r.acertos === r.total;
  // Bandeirinhas pelo morro, da esquerda para a direita (uma por acerto, até 10).
  const bandeiras = Array.from({ length: n }, (_, i) => {
    const x = 62 + (n === 1 ? 38 : (i * 76) / (n - 1));
    const y = 52 - Math.round(16 * Math.sin(((x - 52) / 96) * Math.PI));
    return `<path class="rv-mastro" d="M${x} ${y}v-12"/><path class="rv-bandeira" d="M${x} ${y - 12}l7 2.4-7 2.6z"/>`;
  }).join('');
  const bau = perfeita ? '<rect class="rv-bau" x="134" y="54" width="16" height="10" rx="2"/><path class="rv-bau-tampa" d="M134 54q8-8 16 0"/>' : '';
  return `<svg class="rv rv--ilha" viewBox="0 0 200 88" width="200" height="88" aria-hidden="true">
    <rect class="rv-mar" x="0" y="58" width="200" height="30" rx="10"/>
    <ellipse class="rv-areia" cx="100" cy="62" rx="60" ry="9"/>
    <path class="rv-grama" d="M50 60Q100 22 150 60z"/>
    ${bandeiras}${bau}
    <g class="rv-barco"><path class="rv-casco" d="M14 66h26l-5 8H19z"/><path class="rv-vela" d="M27 64V46l11 16z"/></g>
    <path class="rv-onda" d="M0 80q10-4 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0"/>
  </svg>`;
}

export function cabecalhoResultado(visual, r) {
  if (visual === 'caderno') return nota(r);
  if (visual === 'arquipelago') return ilha(r);
  return '';
}
