// Ícones dos stories (linhas simples em SVG, sem emojis). Herdam a cor do texto; o tamanho vem da classe.
const CAMINHOS = {
  raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  escudo: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>',
  trofeu: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
  prancheta: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
  envio: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  lampada: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  grafico: '<path d="M4 20h16M7 20v-6M12 20V6M17 20v-9"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  lapis: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  celular: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  estrela: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>'
};

export const iconeStory = (nome, classe) => `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${CAMINHOS[nome] || CAMINHOS.estrela}</svg>`;
