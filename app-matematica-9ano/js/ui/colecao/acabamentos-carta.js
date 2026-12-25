// Fundo, moldura e cores de cada acabamento das cartas (Vibrante, Vitral e Metálico).
// Motor V4 do professor, aprovado em 25/12/2026.

const TEMAS = {
  N: { bg: ["#59a2ff", "#2558d0", "#0f215c"], rim: ["#b8e1ff", "#3b82f6", "#1d4ed8"], halo: "#93c5fd", pat: '<g fill="#fff" fill-opacity=".16"><circle cx="20" cy="20" r="2.2"/><circle cx="140" cy="20" r="2.2"/><circle cx="20" cy="140" r="2.2"/><circle cx="140" cy="140" r="2.2"/></g>' },
  A: { bg: ["#a984ff", "#5c34c4", "#1d1259"], rim: ["#e2d4ff", "#8b5cf6", "#5b21b6"], halo: "#d8b4fe", pat: '<path d="M20 14V26M14 20H26M140 134V146M134 140H146" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>' },
  G: { bg: ["#5de0b6", "#188a76", "#0b3945"], rim: ["#b6fce6", "#2dd4bf", "#0f766e"], halo: "#99f6e4", pat: '<path d="M8 54H152M8 106H152M54 8V152M106 8V152" stroke="#fff" stroke-opacity=".09" stroke-width="1.2"/>' },
  M: { bg: ["#ffd072", "#df871d", "#8c4a06"], rim: ["#ffe9b0", "#f59e0b", "#b45309"], halo: "#fde68a", pat: '<path d="M22 8V16M38 8V13M54 8V16M70 8V13M86 8V16M102 8V13M118 8V16M134 8V13" stroke="#fff" stroke-opacity=".22" stroke-width="1.8"/>' },
  E: { bg: ["#67e8f9", "#0e9bb5", "#0b4d5c"], rim: ["#cffafe", "#06b6d4", "#0e7490"], halo: "#a5f3fc", pat: '<g fill="#fff" fill-opacity=".14"><rect x="16" y="128" width="8" height="16" rx="2"/><rect x="28" y="116" width="8" height="28" rx="2"/></g>' },
};

function sunburst160() {
  return (
    '<g fill="#fff" fill-opacity=".055">' +
    '<path d="M80 82L60 -20H100Z"/><path d="M80 82L145 -20L185 15Z"/>' +
    '<path d="M80 82L185 62V102Z"/><path d="M80 82L185 145L145 185Z"/>' +
    '<path d="M80 82L100 185H60Z"/><path d="M80 82L15 185L-25 145Z"/>' +
    '<path d="M80 82L-25 102V62Z"/><path d="M80 82L-25 15L15 -20Z"/></g>'
  );
}

export function acabamentoCarta(p, unidade, estilo) {
  const tm = TEMAS[unidade] || TEMAS.N;
  if (estilo === "vitral") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="46%" r="58%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0f172a"/></radialGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="45%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="45%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ddd6fe"/><stop offset="45%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#3b0764"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>` +
        `<linearGradient id="${p}_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>` +
        `<linearGradient id="${p}_paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="8" y="8" width="144" height="144" rx="16"/></clipPath>`,
      moldura: `<rect x="1.5" y="1.5" width="157" height="157" rx="22" fill="#0f172a" stroke="#93c5fd" stroke-opacity=".55" stroke-width="1.6"/>`,
      fundo:
        `<rect x="8" y="8" width="144" height="144" fill="url(#${p}_bg)"/>` +
        `<g stroke="#0f172a" stroke-opacity=".48" stroke-width="2"><path d="M8 8L152 152M152 8L8 152M80 8V152M8 80H152"/><circle cx="80" cy="80" r="56"/></g>`,
      overlay: `<path d="M8 58L58 8H88L8 88Z" fill="#fff" fill-opacity=".16"/>`,
      edge: "#0f172a",
      ink: "#0f172a",
      shadowOp: ".34",
    };
  }
  if (estilo === "metalico") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#2e4a8c"/><stop offset="65%" stop-color="#15244d"/><stop offset="100%" stop-color="#0b132b"/></radialGradient>` +
        `<linearGradient id="${p}_rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4c4"/><stop offset="30%" stop-color="#e5b13a"/><stop offset="65%" stop-color="#9b6610"/><stop offset="100%" stop-color="#f7da7c"/></linearGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff8a7e"/><stop offset="50%" stop-color="#cf3c30"/><stop offset="100%" stop-color="#7a1b14"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7ae8ad"/><stop offset="50%" stop-color="#1d8f58"/><stop offset="100%" stop-color="#0b472b"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#d5deec"/><stop offset="100%" stop-color="#8b9ab5"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff5c2"/><stop offset="45%" stop-color="#e8b843"/><stop offset="100%" stop-color="#96600e"/></linearGradient>` +
        `<linearGradient id="${p}_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8e1a0"/><stop offset="52%" stop-color="#d49a2a"/><stop offset="100%" stop-color="#8b5a0b"/></linearGradient>` +
        `<linearGradient id="${p}_paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#d9c698"/></linearGradient>` +
        `<linearGradient id="${p}_sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".28"/><stop offset="45%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#fff" stop-opacity=".12"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="8" y="8" width="144" height="144" rx="16"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="157" height="157" rx="22" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".35" stroke-width="1.6"/>` +
        `<rect x="5.5" y="5.5" width="149" height="149" rx="18" fill="#0f1b38" stroke="#fff3c4" stroke-opacity=".45" stroke-width="1.2"/>`,
      fundo:
        `<rect x="8" y="8" width="144" height="144" fill="url(#${p}_bg)"/>` +
        `<circle cx="80" cy="80" r="60" stroke="#f7da7c" stroke-opacity=".20" stroke-width="1.4" stroke-dasharray="3.5 4.5"/>` +
        `<g fill="url(#${p}_c4)" stroke="#0a0e33" stroke-width="1.4"><circle cx="20" cy="20" r="3"/><circle cx="140" cy="20" r="3"/><circle cx="20" cy="140" r="3"/><circle cx="140" cy="140" r="3"/></g>`,
      overlay: `<path d="M8 94V8H120Z" fill="url(#${p}_sheen)"/>`,
      edge: "#0a0e33",
      ink: "#15244d",
      shadowOp: ".42",
    };
  }
  return {
    defs:
      `<linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tm.bg[0]}"/><stop offset="55%" stop-color="${tm.bg[1]}"/><stop offset="100%" stop-color="${tm.bg[2]}"/></linearGradient>` +
      `<linearGradient id="${p}_rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${tm.rim[0]}"/><stop offset="50%" stop-color="${tm.rim[1]}"/><stop offset="100%" stop-color="${tm.rim[2]}"/></linearGradient>` +
      `<radialGradient id="${p}_hl" cx="50%" cy="48%" r="48%"><stop offset="0%" stop-color="${tm.halo}" stop-opacity=".42"/><stop offset="72%" stop-color="${tm.halo}" stop-opacity=".08"/><stop offset="100%" stop-color="${tm.halo}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${p}_c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffb8ac"/><stop offset="50%" stop-color="#ff6b5a"/><stop offset="100%" stop-color="#b83022"/></linearGradient>` +
      `<linearGradient id="${p}_c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8cf5c8"/><stop offset="52%" stop-color="#1cc488"/><stop offset="100%" stop-color="#0e7552"/></linearGradient>` +
      `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8cd8ff"/><stop offset="52%" stop-color="#2296e8"/><stop offset="100%" stop-color="#125096"/></linearGradient>` +
      `<linearGradient id="${p}_c4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff5b8"/><stop offset="46%" stop-color="#ffd23f"/><stop offset="100%" stop-color="#c97e05"/></linearGradient>` +
      `<linearGradient id="${p}_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8e1a0"/><stop offset="52%" stop-color="#d49a2a"/><stop offset="100%" stop-color="#8b5a0b"/></linearGradient>` +
      `<linearGradient id="${p}_paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffef6"/><stop offset="100%" stop-color="#e3ca91"/></linearGradient>` +
      `<clipPath id="${p}_c"><rect x="8" y="8" width="144" height="144" rx="16"/></clipPath>`,
    moldura:
      `<rect x="1.5" y="1.5" width="157" height="157" rx="22" fill="#fff" stroke="#0a0e33" stroke-opacity=".20" stroke-width="1.6"/>` +
      `<rect x="5.5" y="5.5" width="149" height="149" rx="18" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".22" stroke-width="1.2"/>`,
    fundo:
      `<rect x="8" y="8" width="144" height="144" fill="url(#${p}_bg)"/>${sunburst160()}` +
      `<circle cx="80" cy="80" r="68" fill="url(#${p}_hl)"/>` +
      `<path d="M8 68V8H106Z" fill="#fff" fill-opacity=".11"/>${tm.pat}`,
    overlay: "",
    edge: "#0a0e33",
    ink: "#0a0e33",
    shadowOp: ".28",
  };
}
