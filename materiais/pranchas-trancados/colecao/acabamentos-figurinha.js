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

const sparkle = (cx, cy, r, fill, op, cls) =>
  `<path class="${cls}" d="M${cx} ${cy-r} Q${cx} ${cy} ${cx+r} ${cy} Q${cx} ${cy} ${cx} ${cy+r} Q${cx} ${cy} ${cx-r} ${cy} Q${cx} ${cy} ${cx} ${cy-r}Z" fill="${fill}" fill-opacity="${op}"/>`;

function roseLoops(cx, cy, r1, r2, n) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = ((i * 360) / n) * (Math.PI / 180);
    const am = (((i + 0.5) * 360) / n) * (Math.PI / 180);
    const a1 = (((i + 1) * 360) / n) * (Math.PI / 180);
    const x0 = (cx + Math.cos(a0) * r1).toFixed(1), y0 = (cy + Math.sin(a0) * r1).toFixed(1);
    const xc = (cx + Math.cos(am) * r2).toFixed(1), yc = (cy + Math.sin(am) * r2).toFixed(1);
    const x1 = (cx + Math.cos(a1) * r1).toFixed(1), y1 = (cy + Math.sin(a1) * r1).toFixed(1);
    d += `M${x0} ${y0}Q${xc} ${yc} ${x1} ${y1}`;
  }
  return d;
}

function cornerFiligree(sz, pad, s, color, sw) {
  const base =
    `M${pad} ${pad + s * 1.25} C${pad} ${pad + s * 0.35} ${pad + s * 0.35} ${pad} ${pad + s * 1.25} ${pad} ` +
    `M${pad + s * 0.2} ${pad + s * 0.85} C${pad + s * 0.55} ${pad + s * 0.85} ${pad + s * 0.85} ${pad + s * 0.55} ${pad + s * 0.85} ${pad + s * 0.2} ` +
    `M${pad + s * 0.38} ${pad + s * 0.38} C${pad + s * 0.62} ${pad + s * 0.18} ${pad + s * 0.18} ${pad + s * 0.62} ${pad + s * 0.38} ${pad + s * 0.38}`;
  const c = sz / 2;
  return (
    `<g stroke="${color}" stroke-width="${sw}" fill="none">` +
    `<path d="${base}"/>` +
    `<path d="${base}" transform="translate(${sz} 0) scale(-1 1)"/>` +
    `<path d="${base}" transform="translate(0 ${sz}) scale(1 -1)"/>` +
    `<path d="${base}" transform="rotate(180 ${c} ${c})"/>` +
    `</g>`
  );
}

function guillocheWave(cx, cy, r, amp, lobes, pts) {
  let d = "";
  for (let i = 0; i <= pts; i++) {
    const t = (i / pts) * Math.PI * 2;
    const rr = r + Math.sin(t * lobes) * amp;
    d += (i === 0 ? "M" : "L") + (cx + Math.cos(t) * rr).toFixed(1) + " " + (cy + Math.sin(t) * rr).toFixed(1);
  }
  return d + "Z";
}

function rivets96(p) {
  return (
    `<g>` +
    [[14, 14], [82, 14], [14, 82], [82, 82]]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="3" fill="#0a0e33" fill-opacity=".45"/>` +
          `<circle cx="${x}" cy="${y - 0.5}" r="2.7" fill="url(#${p}_c4)" stroke="#0a0e33" stroke-width="1"/>` +
          `<circle cx="${x - 0.8}" cy="${y - 1.3}" r=".8" fill="#fff"/>`
      )
      .join("") +
    `</g>`
  );
}

export function acabamentoFigurinha(p, unidade, estilo) {
  const u = UNIDADES[unidade] || UNIDADES.N;

  // Vitral / Cristal — V4.1 Animado (aprovado)
  if (estilo === "vitral") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="32%" stop-color="#2563eb"/><stop offset="72%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0b1120"/></radialGradient>` +
        `<radialGradient id="${p}_ga" cx="20%" cy="22%" r="48%"><stop offset="0%" stop-color="#f472b6" stop-opacity=".42"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>` +
        `<radialGradient id="${p}_gb" cx="82%" cy="78%" r="50%"><stop offset="0%" stop-color="#34d399" stop-opacity=".40"/><stop offset="100%" stop-color="#34d399" stop-opacity="0"/></radialGradient>` +
        `<linearGradient id="${p}_bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="28%" stop-color="#1e3a8a"/><stop offset="52%" stop-color="#60a5fa"/><stop offset="76%" stop-color="#0f172a"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="18%" stop-color="#fda4af"/><stop offset="52%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#6e0d2e"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="20%" stop-color="#6ee7b7"/><stop offset="54%" stop-color="#10b981"/><stop offset="100%" stop-color="#043f31"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5f3ff"/><stop offset="20%" stop-color="#c4b5fd"/><stop offset="54%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#2e0752"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fefce8"/><stop offset="22%" stop-color="#fde047"/><stop offset="56%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#6b2f0c"/></linearGradient>` +
        `<linearGradient id="${p}_base" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#075985"/></linearGradient>` +
        `<linearGradient id="${p}_sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="45%" stop-color="#e0f2fe" stop-opacity=".42"/><stop offset="55%" stop-color="#fff" stop-opacity=".55"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="6.5" y="6.5" width="83" height="83" rx="13.5"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="93" height="93" rx="18" fill="#0b1120" stroke="url(#${p}_bevel)" stroke-width="2.2"/>` +
        `<rect x="4.5" y="4.5" width="87" height="87" rx="15" fill="none" stroke="#bae6fd" stroke-opacity=".42" stroke-width="1"/>` +
        `<g fill="#7dd3fc" stroke="#0b1120" stroke-width=".9"><path d="M9 5.5L12.5 9L9 12.5L5.5 9Z"/><path d="M87 5.5L90.5 9L87 12.5L83.5 9Z"/><path d="M9 83.5L12.5 87L9 90.5L5.5 87Z"/><path d="M87 83.5L90.5 87L87 90.5L83.5 87Z"/></g>`,
      fundo:
        `<rect x="6.5" y="6.5" width="83" height="83" fill="url(#${p}_bg)"/>` +
        `<rect class="anim-prisma" x="6.5" y="6.5" width="83" height="83" fill="url(#${p}_ga)"/>` +
        `<rect class="anim-prisma anim-prisma--2" x="6.5" y="6.5" width="83" height="83" fill="url(#${p}_gb)"/>` +
        `<path d="M6.5 28L28 6.5H6.5ZM89.5 28L68 6.5H89.5ZM6.5 68L28 89.5H6.5ZM89.5 68L68 89.5H89.5Z" fill="#bae6fd" fill-opacity=".14"/>` +
        `<g class="anim-rosacea" stroke="#bae6fd" stroke-opacity=".28" stroke-width="1.1"><path d="${roseLoops(48, 48, 22, 40, 8)}"/><circle cx="48" cy="48" r="34.5"/></g>` +
        `<g stroke="#0f172a" stroke-opacity=".58" stroke-width="1.9"><path d="M6 6L90 90M90 6L6 90M48 6V90M6 48H90"/><path d="${roseLoops(48, 48, 22, 39, 8)}"/><circle cx="48" cy="48" r="34"/><circle cx="48" cy="48" r="22"/></g>` +
        `<path d="M48 14L52 24L48 28L44 24ZM48 82L52 72L48 68L44 72ZM14 48L24 44L28 48L24 52ZM82 48L72 44L68 48L72 52Z" fill="#e0f2fe" fill-opacity=".18" stroke="#0f172a" stroke-opacity=".42" stroke-width="1"/>`,
      overlay:
        `<path d="M6.5 34L34 6.5H50L6.5 50Z" fill="#fff" fill-opacity=".12"/>` +
        `<g class="anim-faixa anim-faixa--sheen"><rect x="30" y="-12" width="26" height="122" transform="rotate(24 48 48)" fill="url(#${p}_sweep)"/></g>` +
        sparkle(20, 18, 4.4, "#fff", ".9", "anim-brilho anim-brilho--1") +
        sparkle(76, 22, 3.4, "#bae6fd", ".85", "anim-brilho anim-brilho--2") +
        sparkle(18, 76, 3.0, "#fde68a", ".8", "anim-brilho anim-brilho--3") +
        sparkle(78, 75, 4.2, "#fff", ".85", "anim-brilho anim-brilho--4"),
      edge: "#0f172a",
      ink: "#0f172a",
      dash: "#e0f2fe",
      crust: `url(#${p}_c4)`,
      shadowOp: ".36",
      swMain: "2.4",
      planeBg: "#0f172a",
    };
  }

  // Medalhao Metalico — V4.2 Animado (aprovado)
  if (estilo === "metalico") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="40%" r="62%"><stop offset="0%" stop-color="#3b5ea8"/><stop offset="48%" stop-color="#1a2c5a"/><stop offset="100%" stop-color="#090f24"/></radialGradient>` +
        `<radialGradient id="${p}_vig" cx="50%" cy="50%" r="58%"><stop offset="48%" stop-color="#090f24" stop-opacity="0"/><stop offset="100%" stop-color="#050814" stop-opacity=".56"/></radialGradient>` +
        `<linearGradient id="${p}_rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbe0"/><stop offset="20%" stop-color="#f2c14e"/><stop offset="46%" stop-color="#8a5609"/><stop offset="68%" stop-color="#fce28b"/><stop offset="86%" stop-color="#a86d10"/><stop offset="100%" stop-color="#fff4c4"/></linearGradient>` +
        `<linearGradient id="${p}_rimIn" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#78480a"/><stop offset="100%" stop-color="#fff3c4"/></linearGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffb4a8"/><stop offset="24%" stop-color="#e0463a"/><stop offset="72%" stop-color="#9c2218"/><stop offset="100%" stop-color="#5c100a"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a6f7c9"/><stop offset="26%" stop-color="#22a666"/><stop offset="74%" stop-color="#0f613b"/><stop offset="100%" stop-color="#063620"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#e2e8f0"/><stop offset="70%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#f1f5f9"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbe0"/><stop offset="28%" stop-color="#f5c956"/><stop offset="62%" stop-color="#a46910"/><stop offset="100%" stop-color="#fbe48e"/></linearGradient>` +
        `<linearGradient id="${p}_base" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="38%" stop-color="#d9e2ef"/><stop offset="76%" stop-color="#8b9ab5"/><stop offset="100%" stop-color="#eef2f7"/></linearGradient>` +
        `<linearGradient id="${p}_bronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe1c4"/><stop offset="45%" stop-color="#d1844c"/><stop offset="100%" stop-color="#7c3e18"/></linearGradient>` +
        `<linearGradient id="${p}_sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fde68a" stop-opacity="0"/><stop offset="48%" stop-color="#fff3c4" stop-opacity=".46"/><stop offset="56%" stop-color="#ffffff" stop-opacity=".54"/><stop offset="100%" stop-color="#fde68a" stop-opacity="0"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="7" y="7" width="82" height="82" rx="13"/></clipPath>`,
      moldura:
        `<rect x="1" y="1" width="94" height="94" rx="18.5" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".42" stroke-width="1.3"/>` +
        `<rect x="3.5" y="3.5" width="89" height="89" rx="16" fill="none" stroke="#613a05" stroke-opacity=".55" stroke-width="1.2"/>` +
        `<rect x="5" y="5" width="86" height="86" rx="14.5" fill="#0d1730" stroke="url(#${p}_rimIn)" stroke-width="1.3"/>` +
        `<rect class="anim-aro" x="2.9" y="2.9" width="90.2" height="90.2" rx="16.6" fill="none" stroke="#fffbe0" stroke-width="1.3" stroke-linecap="round" pathLength="100" stroke-dasharray="14 86"/>`,
      fundo:
        `<rect x="7" y="7" width="82" height="82" fill="url(#${p}_bg)"/>` +
        `<path class="anim-onda anim-onda--1" d="${guillocheWave(48, 48, 37, 2.1, 16, 96)}" stroke="#f7da7c" stroke-opacity=".22" stroke-width="1"/>` +
        `<path class="anim-onda anim-onda--2" d="${guillocheWave(48, 48, 31, 1.6, 12, 84)}" stroke="#f7da7c" stroke-opacity=".18" stroke-width=".9"/>` +
        `<circle cx="48" cy="48" r="24" stroke="#f7da7c" stroke-opacity=".14" stroke-width=".9" stroke-dasharray="1.8 2.6"/>` +
        `<rect x="7" y="7" width="82" height="82" fill="url(#${p}_vig)"/>` +
        `<g fill="#fde68a">` +
        `<circle class="anim-poeira anim-poeira--1" cx="22" cy="70" r="1.4"/>` +
        `<circle class="anim-poeira anim-poeira--2" cx="38" cy="74" r="1.1"/>` +
        `<circle class="anim-poeira anim-poeira--3" cx="62" cy="72" r="1.5"/>` +
        `<circle class="anim-poeira anim-poeira--4" cx="76" cy="68" r="1.2"/></g>` +
        cornerFiligree(96, 9.5, 11, "#f7da7c", 1.15) +
        `<g fill="#f7da7c" fill-opacity=".68"><path d="M48 9L50 12.5H46Z"/><path d="M48 87L50 83.5H46Z"/><path d="M9 48L12.5 50V46Z"/><path d="M87 48L83.5 50V46Z"/></g>` +
        rivets96(p),
      overlay:
        `<path d="M12 7.5H84" stroke="#fff7d6" stroke-opacity=".50" stroke-width="1.2"/>` +
        `<g class="anim-faixa anim-faixa--gold"><rect x="30" y="-12" width="22" height="122" transform="rotate(24 48 48)" fill="url(#${p}_sweep)"/></g>` +
        sparkle(22, 16, 3.6, "#fff9db", ".9", "anim-brilho anim-brilho--1") +
        sparkle(75, 79, 3.2, "#fde68a", ".85", "anim-brilho anim-brilho--2"),
      edge: "#0a0e33",
      ink: "#15244d",
      dash: "#f7da7c",
      crust: `url(#${p}_bronze)`,
      shadowOp: ".44",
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
