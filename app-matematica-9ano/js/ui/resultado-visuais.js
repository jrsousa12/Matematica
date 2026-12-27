// Desenho do topo do Resultado no visual Arquipélago
// (ilha com uma bandeirinha por acerto e o barco chegando; baú aberto na prática perfeita). A Constelação não usa:
// lá o topo são as estrelinhas do progresso. Só decoração (aria-hidden): o número de acertos está no título.
// Cores e letra só por classe (css/resultado-visuais.css).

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
  if (visual === 'arquipelago') return ilha(r);
  return '';
}
