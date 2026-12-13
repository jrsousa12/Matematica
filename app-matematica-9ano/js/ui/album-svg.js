// Emblemas geométricos e matemáticos em SVG para o Álbum de figurinhas (F7.5).
// Cada figurinha tem desenho próprio (não repete as estrelas do céu), usando os tokens de cor do bimestre.

const FORMAS = [
  // 0: Círculo fracionado
  '<circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 12v20l17 10M32 32L15 42" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M32 12a20 20 0 0 1 17 30L32 32Z" fill="currentColor" opacity="0.22"/>',
  // 1: Triângulo retângulo com ângulo reto
  '<path d="M14 48V16l36 32Z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M14 40h8v8" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  // 2: Cubo isométrico
  '<path d="M32 10l18 10v22L32 52 14 42V20Z" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><path d="M14 20l18 10 18-10M32 30v22" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  // 3: Gráfico de barras
  '<path d="M12 48h40M14 14v34" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><rect x="19" y="32" width="7" height="16" rx="1.5" fill="currentColor" opacity="0.35"/><rect x="29" y="22" width="7" height="26" rx="1.5" fill="currentColor" opacity="0.65"/><rect x="39" y="16" width="7" height="32" rx="1.5" fill="currentColor"/>',
  // 4: Balança algébrica
  '<path d="M32 14v34M20 48h24M16 22h32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M16 22l-5 12h10ZM48 22l-5 12h10Z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="2"/>',
  // 5: Transferidor / ângulo
  '<path d="M14 44a18 18 0 0 1 36 0Z" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.8"/><path d="M32 44l14-14M32 44V26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  // 6: Parábola / plano cartesiano
  '<path d="M12 44h40M32 12v38" fill="none" stroke="currentColor" stroke-width="2" opacity="0.5"/><path d="M16 18q16 38 32 0" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  // 7: Reta numérica
  '<path d="M10 32h44M16 26v12M27 28v8M37 28v8M48 26v12" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="37" cy="32" r="4.5" fill="currentColor"/>',
  // 8: Hexágono regular inscrito
  '<circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 3"/><polygon points="32,12 49,22 49,42 32,52 15,42 15,22" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.8"/>',
  // 9: Cilindro
  '<ellipse cx="32" cy="18" rx="16" ry="6" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.6"/><path d="M16 18v26a16 6 0 0 0 32 0V18" fill="currentColor" opacity="0.12" stroke="currentColor" stroke-width="2.6"/>'
];

export function svgFigurinha(fig) {
  const corpo = FORMAS[fig.simbolo % FORMAS.length];
  return `<svg class="figurinha__svg" viewBox="0 0 64 64" aria-hidden="true">${corpo}</svg>`;
}
