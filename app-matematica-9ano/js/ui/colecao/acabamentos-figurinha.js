// Fundo, moldura e cores de cada acabamento das figurinhas (Vibrante, Vitral e Metálico).
// Motor V4 do professor, aprovado em 25/12/2026: o desenho é um só e o acabamento troca as cores.

const UNIDADES = {
  N: {
    nome: "Números",
    bg: ["#60a8ff", "#2a62e0", "#142d85"],
    rim: ["#b8e4ff", "#3b82f6", "#1d4ed8"],
    halo: "#a5d8ff",
    padrao:
      '<g fill="#fff" fill-opacity=".16">' +
      '<circle cx="14" cy="14" r="1.4"/><circle cx="82" cy="14" r="1.4"/>' +
      '<circle cx="14" cy="82" r="1.4"/><circle cx="82" cy="82" r="1.4"/></g>',
  },
  A: {
    nome: "Álgebra",
    bg: ["#b794ff", "#6b3fe0", "#2f1b7a"],
    rim: ["#e4d4ff", "#8b5cf6", "#5b21b6"],
    halo: "#d8b4fe",
    padrao:
      '<path d="M13 11V17M10 14H16M83 79V85M80 82H86" ' +
      'stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/>',
  },
  G: {
    nome: "Geometria",
    bg: ["#5de0b6", "#188a76", "#0b3945"],
    rim: ["#b6fce6", "#2dd4bf", "#0f766e"],
    halo: "#99f6e4",
    padrao:
      '<path d="M6 32H90M6 64H90M32 6V90M64 6V90" ' +
      'stroke="#fff" stroke-opacity=".09" stroke-width="1"/>',
  },
  M: {
    nome: "Grandezas e Medidas",
    bg: ["#ffd072", "#df871d", "#8c4a06"],
    rim: ["#ffe9b0", "#f59e0b", "#b45309"],
    halo: "#fde68a",
    padrao:
      '<path d="M16 6V11M26 6V9M36 6V11M46 6V9M56 6V11M66 6V9M76 6V11" ' +
      'stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>',
  },
  E: {
    nome: "Probabilidade e Estatística",
    bg: ["#67e8f9", "#0e9bb5", "#0b4d5c"],
    rim: ["#cffafe", "#06b6d4", "#0e7490"],
    halo: "#a5f3fc",
    padrao:
      '<g fill="#fff" fill-opacity=".14">' +
      '<rect x="11" y="76" width="4.5" height="9" rx="1"/>' +
      '<rect x="18" y="70" width="4.5" height="15" rx="1"/></g>',
  },
};

function sunburst() {
  return (
    '<g fill="#fff" fill-opacity=".06">' +
    '<path d="M48 48L36 -10H60Z"/><path d="M48 48L108 10V34Z"/>' +
    '<path d="M48 48L108 62V86Z"/><path d="M48 48L60 108H36Z"/>' +
    '<path d="M48 48L-12 86V62Z"/><path d="M48 48L-12 34V10Z"/></g>'
  );
}

export function acabamentoFigurinha(p, unidade, estilo) {
  const u = UNIDADES[unidade] || UNIDADES.N;

  if (estilo === "vitral") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="46%" r="58%">` +
        `<stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0f172a"/></radialGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="45%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="45%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ddd6fe"/><stop offset="45%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#3b0764"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>` +
        `<linearGradient id="${p}_base" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="6" y="6" width="84" height="84" rx="14"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="93" height="93" rx="18" fill="#0f172a" stroke="#93c5fd" stroke-opacity=".55" stroke-width="1.4"/>`,
      fundo:
        `<rect x="6" y="6" width="84" height="84" fill="url(#${p}_bg)"/>` +
        `<g stroke="#0f172a" stroke-opacity=".50" stroke-width="1.6"><path d="M6 6L90 90M90 6L6 90M48 6V90M6 48H90"/><circle cx="48" cy="48" r="34"/></g>`,
      overlay: `<path d="M6 34L34 6H54L6 54Z" fill="#fff" fill-opacity=".16"/>`,
      edge: "#0f172a",
      ink: "#0f172a",
      dash: "#e0f2fe",
      crust: `url(#${p}_c4)`,
      shadowOp: ".34",
      swMain: "2.5",
      planeBg: "#0f172a",
    };
  }

  if (estilo === "metalico") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="42%" r="60%">` +
        `<stop offset="0%" stop-color="#2e4a8c"/><stop offset="65%" stop-color="#15244d"/><stop offset="100%" stop-color="#0b132b"/></radialGradient>` +
        `<linearGradient id="${p}_rim" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="#fff4c4"/><stop offset="30%" stop-color="#e5b13a"/><stop offset="65%" stop-color="#9b6610"/><stop offset="100%" stop-color="#f7da7c"/></linearGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff8a7e"/><stop offset="50%" stop-color="#cf3c30"/><stop offset="100%" stop-color="#7a1b14"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7ae8ad"/><stop offset="50%" stop-color="#1d8f58"/><stop offset="100%" stop-color="#0b472b"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#d5deec"/><stop offset="100%" stop-color="#8b9ab5"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff5c2"/><stop offset="45%" stop-color="#e8b843"/><stop offset="100%" stop-color="#96600e"/></linearGradient>` +
        `<linearGradient id="${p}_base" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="42%" stop-color="#d5deec"/><stop offset="100%" stop-color="#8b9ab5"/></linearGradient>` +
        `<linearGradient id="${p}_bronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe1c4"/><stop offset="45%" stop-color="#d1844c"/><stop offset="100%" stop-color="#7c3e18"/></linearGradient>` +
        `<linearGradient id="${p}_sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".28"/><stop offset="45%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#fff" stop-opacity=".12"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="7" y="7" width="82" height="82" rx="13"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="93" height="93" rx="18" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".35" stroke-width="1.4"/>` +
        `<rect x="4.5" y="4.5" width="87" height="87" rx="15" fill="#0f1b38" stroke="#fff3c4" stroke-opacity=".45" stroke-width="1"/>`,
      fundo:
        `<rect x="7" y="7" width="82" height="82" fill="url(#${p}_bg)"/>` +
        `<circle cx="48" cy="48" r="36" stroke="#f7da7c" stroke-opacity=".20" stroke-width="1.2" stroke-dasharray="2.5 3.5"/>` +
        `<g fill="url(#${p}_c4)" stroke="#0a0e33" stroke-width="1"><circle cx="14" cy="14" r="2.1"/><circle cx="82" cy="14" r="2.1"/><circle cx="14" cy="82" r="2.1"/><circle cx="82" cy="82" r="2.1"/></g>`,
      overlay: `<path d="M7 58V7H74Z" fill="url(#${p}_sheen)"/>`,
      edge: "#0a0e33",
      ink: "#15244d",
      dash: "#f7da7c",
      crust: `url(#${p}_bronze)`,
      shadowOp: ".42",
      swMain: "2.1",
      planeBg: "#0b132b",
    };
  }

  return {
    defs:
      `<linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${u.bg[0]}"/><stop offset="55%" stop-color="${u.bg[1]}"/><stop offset="100%" stop-color="${u.bg[2]}"/></linearGradient>` +
      `<linearGradient id="${p}_rim" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="${u.rim[0]}"/><stop offset="50%" stop-color="${u.rim[1]}"/><stop offset="100%" stop-color="${u.rim[2]}"/></linearGradient>` +
      `<radialGradient id="${p}_hl" cx="50%" cy="48%" r="50%">` +
      `<stop offset="0%" stop-color="${u.halo}" stop-opacity=".44"/><stop offset="72%" stop-color="${u.halo}" stop-opacity=".08"/><stop offset="100%" stop-color="${u.halo}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${p}_c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffc0b5"/><stop offset="50%" stop-color="#ff6b5a"/><stop offset="100%" stop-color="#b82e20"/></linearGradient>` +
      `<linearGradient id="${p}_c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8ffcb"/><stop offset="50%" stop-color="#2fbf71"/><stop offset="100%" stop-color="#116b3a"/></linearGradient>` +
      `<linearGradient id="${p}_c3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dfd1ff"/><stop offset="50%" stop-color="#8b65f2"/><stop offset="100%" stop-color="#4727ad"/></linearGradient>` +
      `<linearGradient id="${p}_c4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff6bd"/><stop offset="48%" stop-color="#ffd23f"/><stop offset="100%" stop-color="#c97d05"/></linearGradient>` +
      `<linearGradient id="${p}_base" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#eef4ff"/></linearGradient>` +
      `<clipPath id="${p}_c"><rect x="6" y="6" width="84" height="84" rx="13"/></clipPath>`,
    moldura:
      `<rect x="1.5" y="1.5" width="93" height="93" rx="18" fill="#fff" stroke="#0a0e33" stroke-opacity=".20" stroke-width="1.2"/>` +
      `<rect x="4" y="4" width="88" height="88" rx="15" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".20" stroke-width="1"/>`,
    fundo:
      `<rect x="6" y="6" width="84" height="84" fill="url(#${p}_bg)"/>` +
      sunburst() +
      `<circle cx="48" cy="48" r="42" fill="url(#${p}_hl)"/>` +
      `<path d="M6 42V6H66Z" fill="#fff" fill-opacity=".13"/>` +
      u.padrao,
    overlay: "",
    edge: "#0a0e33",
    ink: "#0a0e33",
    dash: "#ffffff",
    crust: "#c97d2c",
    shadowOp: ".30",
    swMain: "2.4",
    planeBg: "#182468",
  };
}
