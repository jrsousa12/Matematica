// Marcas do progresso da missão no visual Arquipélago
// (ilhas pelo caminho, com o barquinho na atual). Usado na prática, na lição e no resultado. A Constelação usa estrelinhas feitas só com CSS (questao-ceu.css).
// Cores só por classe (css/questao-visuais.css); o SVG usa currentColor e as classes qv-*.

const MARCAS = {
  arquipelago: {
    certo: '<ellipse class="qv-areia" cx="10" cy="15" rx="8" ry="3"/><path class="qv-grama" d="M4 14.5Q10 6 16 14.5z"/><path class="qv-mastro" d="M10 12V4"/><path class="qv-bandeira" d="M10 4l5 1.6L10 7.4z"/>',
    feito: '<ellipse class="qv-areia" cx="10" cy="15" rx="8" ry="3"/><path class="qv-grama" d="M4 14.5Q10 6 16 14.5z"/>',
    errado: '<ellipse class="qv-rocha" cx="10" cy="15" rx="8" ry="3"/><path class="qv-rocha" d="M5 14.5l3-6 3 3 2-4 2 7z"/>',
    atual: '<path class="qv-casco" d="M3 13h14l-3 4H6z"/><path class="qv-vela" d="M10 12V3l6 8z"/>'
  }
};

export function marcaDoPonto(visual, classe) {
  const corpo = MARCAS[visual]?.[classe];
  return corpo ? `<svg viewBox="0 0 20 20" width="100%" height="100%" aria-hidden="true">${corpo}</svg>` : '';
}
