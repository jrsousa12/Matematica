// Ícones SVG da barra inferior para os visuais Caderno de campo e Arquipélago (sem emojis).

const A = 'viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const ICONES_CADERNO = {
  inicio: `<svg ${A}><path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1Z"/></svg>`,
  mapa: `<svg ${A}><path d="M5 4h11a2 2 0 0 1 2 2v14l-5-3-5 3V6a2 2 0 0 0-3-2Z"/><path d="M8 8h6M8 12h4"/></svg>`,
  loja: `<svg ${A}><path d="M6 8h12l1 12H5Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>`,
  perfil: `<svg ${A}><circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/></svg>`
};

export const ICONES_ARQUIPELAGO = {
  inicio: `<svg ${A}><path d="M9 20l1-11h4l1 11Z"/><path d="M10 9l2-5 2 5"/><path d="M4 20h16"/><path d="M12 4v-1"/></svg>`,
  mapa: `<svg ${A}><polygon points="3,6 9,4 15,6 21,4 21,18 15,20 9,18 3,20"/><line x1="9" y1="4" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="20"/></svg>`,
  loja: `<svg ${A}><rect x="4" y="8" width="16" height="11" rx="2"/><path d="M4 12h16M10 12v3h4v-3"/><path d="M6 8a6 4 0 0 1 12 0"/></svg>`,
  perfil: `<svg ${A}><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>`
};
