// Ilustrações SVG exclusivas dos visuais Caderno de campo e Arquipélago (Etapa 2 do V6).

export function rabiscoCadernoSvg() {
  return `<svg class="caderno-rabisco" viewBox="0 0 76 44" width="68" height="38" aria-hidden="true">
    <text x="6" y="16" font-size="12" fill="currentColor" font-family="serif" font-style="italic">2</text>
    <line x1="4" y1="21" x2="17" y2="21" stroke="currentColor" stroke-width="1.6"/>
    <text x="6" y="34" font-size="12" fill="currentColor" font-family="serif" font-style="italic">3</text>
    <text x="24" y="25" font-size="13" fill="currentColor">=</text>
    <text x="41" y="16" font-size="12" fill="currentColor" font-family="serif" font-style="italic">6</text>
    <line x1="39" y1="21" x2="52" y2="21" stroke="currentColor" stroke-width="1.6"/>
    <text x="41" y="34" font-size="12" fill="currentColor" font-family="serif" font-style="italic">9</text>
  </svg>`;
}

export function ilhaTopoSvg(bimestre = 1, nomeBim = 'Números') {
  const prox1 = bimestre < 4 ? bimestre + 1 : 1;
  const prox2 = prox1 < 4 ? prox1 + 1 : 2;
  return `<div class="ilha-topo" aria-label="Ilha ${bimestre}: ${nomeBim}">
    <svg viewBox="0 0 360 156" role="img" aria-hidden="true">
      <rect width="360" height="106" fill="var(--arq-ceu)"/>
      <rect y="106" width="360" height="50" fill="var(--arq-mar-1)"/>
      <!-- Sol (claro) e Lua + estrelas (escuro) -->
      <circle class="ilha-sol" cx="305" cy="34" r="16" fill="#fde047"/>
      <g class="ilha-lua">
        <circle cx="305" cy="34" r="15" fill="#fef08a"/>
        <circle cx="312" cy="30" r="13" fill="var(--arq-ceu)"/>
        <circle cx="145" cy="22" r="1.6" fill="#ffffff" opacity="0.8"/>
        <circle cx="220" cy="18" r="1.4" fill="#ffffff" opacity="0.7"/>
        <circle cx="268" cy="40" r="1.8" fill="#ffffff" opacity="0.75"/>
      </g>
      <!-- Nuvem -->
      <path class="ilha-nuvem" d="M55 34a10 10 0 0 1 18-4 8 8 0 0 1 12 7H52a7 7 0 0 1 3-3Z" fill="#ffffff" opacity="0.85"/>
      <!-- Próximas ilhas na neblina -->
      <path d="M22 72 Q52 46 84 72 Z" fill="#ffffff" fill-opacity="0.28" stroke="var(--arq-contorno)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="53" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${prox1}</text>
      <path d="M276 76 Q308 50 340 76 Z" fill="#ffffff" fill-opacity="0.28" stroke="var(--arq-contorno)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="308" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${prox2}</text>
      <path d="M84 72 L145 96 M276 76 L215 96" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 4" opacity="0.65"/>
      <!-- Ilha atual (areia + grama + palmeira + barco + bandeira) -->
      <path d="M88 118 Q180 96 272 118 Q180 132 88 118 Z" fill="var(--arq-areia)" stroke="var(--arq-contorno)" stroke-width="2.5"/>
      <path d="M104 114 Q180 56 256 114 Z" fill="var(--arq-grama)" stroke="var(--arq-contorno)" stroke-width="2.5"/>
      <path d="M140 94 Q180 76 222 96" fill="none" stroke="#166534" stroke-width="2" stroke-linecap="round"/>
      <!-- Palmeira -->
      <path d="M236 106 Q234 90 242 82" fill="none" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M242 82 Q230 76 224 84 M242 82 Q254 76 258 84 M242 82 Q242 70 236 70" fill="none" stroke="#166534" stroke-width="2.8" stroke-linecap="round"/>
      <!-- Barquinho -->
      <path d="M98 112 h24 l-4 8 h-16 Z" fill="#b45309" stroke="var(--arq-contorno)" stroke-width="2"/>
      <path d="M110 112 V96 l10 12 Z" fill="#fef3c7" stroke="var(--arq-contorno)" stroke-width="1.8"/>
      <!-- Bandeira da missão -->
      <g class="ilha-bandeira">
        <line x1="180" y1="92" x2="180" y2="54" stroke="var(--arq-contorno)" stroke-width="3" stroke-linecap="round"/>
        <polygon points="180,55 208,63 180,72" fill="var(--arq-bandeira)" stroke="var(--arq-contorno)" stroke-width="2"/>
        <text x="190" y="67" font-size="10" font-weight="700" fill="#ffffff">${bimestre}</text>
      </g>
      <!-- Ondas -->
      <path class="ilha-ondas" d="M-20 136 Q10 130 40 136 T100 136 T160 136 T220 136 T280 136 T340 136 T400 136" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.4"/>
      <text x="16" y="149" font-size="11" font-weight="700" fill="#ffffff">Ilha ${bimestre} · ${nomeBim}</text>
      <text x="344" y="149" text-anchor="end" font-size="10" fill="#e0f2fe">${prox1} e ${prox2} na neblina</text>
    </svg>
  </div>`;
}

export function previaVisualSvg(id) {
  if (id === 'caderno') {
    return `<svg viewBox="0 0 180 96" width="100%" aria-hidden="true">
      <rect width="180" height="96" rx="10" fill="#fdfaf0" stroke="#1e1b18" stroke-width="2.5"/>
      <line x1="22" y1="0" x2="22" y2="96" stroke="#ef4444" stroke-width="1.5"/>
      <circle cx="10" cy="20" r="3" fill="#1e1b18"/><circle cx="10" cy="48" r="3" fill="#1e1b18"/><circle cx="10" cy="76" r="3" fill="#1e1b18"/>
      <rect x="36" y="16" width="128" height="62" rx="8" fill="#ffffff" stroke="#1e1b18" stroke-width="2.5"/>
      <rect x="82" y="11" width="36" height="9" fill="#fde047" opacity="0.8"/>
      <rect x="48" y="30" width="84" height="10" rx="3" fill="#fde047"/>
      <rect x="48" y="49" width="104" height="18" rx="6" fill="#ffd23f" stroke="#1e1b18" stroke-width="2"/>
    </svg>`;
  }
  if (id === 'arquipelago') {
    return `<svg viewBox="0 0 180 96" width="100%" aria-hidden="true">
      <rect width="180" height="96" rx="10" fill="#0270b0" stroke="#2b2118" stroke-width="2.5"/>
      <rect width="180" height="44" rx="10" fill="#0377b8"/>
      <circle cx="150" cy="18" r="8" fill="#fde047"/>
      <path d="M46 48 Q90 22 134 48 Z" fill="#22c55e" stroke="#2b2118" stroke-width="2"/>
      <line x1="90" y1="36" x2="90" y2="18" stroke="#2b2118" stroke-width="2"/>
      <polygon points="90,18 106,23 90,28" fill="#ef4444" stroke="#2b2118" stroke-width="1.5"/>
      <rect x="28" y="54" width="124" height="32" rx="9" fill="#fef9eb" stroke="#2b2118" stroke-width="2"/>
      <rect x="42" y="64" width="96" height="14" rx="6" fill="#fb923c" stroke="#2b2118" stroke-width="1.8"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 180 96" width="100%" aria-hidden="true">
    <rect width="180" height="96" rx="10" fill="#1b1160" stroke="#0a0e33" stroke-width="2.5"/>
    <circle cx="30" cy="22" r="2" fill="#ffffff"/><circle cx="145" cy="18" r="2.5" fill="#5ef0ff"/><circle cx="110" cy="30" r="1.5" fill="#ffffff"/>
    <rect x="24" y="40" width="132" height="44" rx="10" fill="#ffffff"/>
    <rect x="38" y="50" width="76" height="8" rx="3" fill="#1fb8e8"/>
    <rect x="38" y="64" width="104" height="12" rx="6" fill="#ffd23f"/>
  </svg>`;
}
