// Ícones SVG do Chefão (constelação guardiã) e do Troféu de cada bimestre (F5.6 e F7.8).

const GUARDIOES = {
  1: '<polygon points="32,8 52,24 44,50 20,50 12,24" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><circle cx="32" cy="30" r="6" fill="currentColor"/><path d="M32 8v16M52 24l-14 6M12 24l14 6" stroke="currentColor" stroke-width="2"/>',
  2: '<polygon points="32,8 54,32 32,56 10,32" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><path d="M22 32h20M32 22v20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  3: '<path d="M32 10l20 38H12Z" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><circle cx="32" cy="36" r="7" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  4: '<circle cx="32" cy="32" r="20" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.8"/><path d="M20 42l8-12 6 6 10-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
};

export function svgChefao(bimestre) {
  const corpo = GUARDIOES[bimestre] || GUARDIOES[1];
  return `<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">${corpo}</svg>`;
}

export function svgTrofeu(conquistado) {
  const op = conquistado ? '0.28' : '0.1';
  return `<svg class="trofeu-card__svg" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M20 14h24v14a12 12 0 0 1-24 0Z" fill="currentColor" opacity="${op}" stroke="currentColor" stroke-width="2.8"/>
    <path d="M20 18h-6a4 4 0 0 0 0 8h6M44 18h6a4 4 0 0 1 0 8h-6M32 40v10M22 50h20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`;
}
