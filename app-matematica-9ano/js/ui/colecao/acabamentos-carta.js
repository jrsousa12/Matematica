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

function rivets160(p) {
  return (
    `<g>` +
    [[21, 21], [139, 21], [21, 139], [139, 139]]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="4.6" fill="#0a0e33" fill-opacity=".45"/>` +
          `<circle cx="${x}" cy="${y - 0.8}" r="4.2" fill="url(#${p}_c4)" stroke="#0a0e33" stroke-width="1.3"/>` +
          `<circle cx="${x - 1.2}" cy="${y - 2}" r="1.2" fill="#fff"/>`
      )
      .join("") +
    `</g>`
  );
}

export function acabamentoCarta(p, unidade, estilo) {
  const tm = TEMAS[unidade] || TEMAS.N;

  // Vitral / Cristal — V4.1 Animado (aprovado)
  if (estilo === "vitral") {
    return {
      defs:
        `<radialGradient id="${p}_bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="32%" stop-color="#2563eb"/><stop offset="72%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0b1120"/></radialGradient>` +
        `<radialGradient id="${p}_ga" cx="18%" cy="20%" r="48%"><stop offset="0%" stop-color="#f472b6" stop-opacity=".42"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>` +
        `<radialGradient id="${p}_gb" cx="84%" cy="80%" r="50%"><stop offset="0%" stop-color="#34d399" stop-opacity=".40"/><stop offset="100%" stop-color="#34d399" stop-opacity="0"/></radialGradient>` +
        `<linearGradient id="${p}_bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="28%" stop-color="#1e3a8a"/><stop offset="52%" stop-color="#60a5fa"/><stop offset="76%" stop-color="#0f172a"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient>` +
        `<linearGradient id="${p}_c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="18%" stop-color="#fda4af"/><stop offset="52%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#6e0d2e"/></linearGradient>` +
        `<linearGradient id="${p}_c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="20%" stop-color="#6ee7b7"/><stop offset="54%" stop-color="#10b981"/><stop offset="100%" stop-color="#043f31"/></linearGradient>` +
        `<linearGradient id="${p}_c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5f3ff"/><stop offset="20%" stop-color="#c4b5fd"/><stop offset="54%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#2e0752"/></linearGradient>` +
        `<linearGradient id="${p}_c4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fefce8"/><stop offset="22%" stop-color="#fde047"/><stop offset="56%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#6b2f0c"/></linearGradient>` +
        `<linearGradient id="${p}_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="48%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#075985"/></linearGradient>` +
        `<linearGradient id="${p}_paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>` +
        `<linearGradient id="${p}_sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="45%" stop-color="#e0f2fe" stop-opacity=".40"/><stop offset="55%" stop-color="#fff" stop-opacity=".55"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="9" y="9" width="142" height="142" rx="16"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="157" height="157" rx="22" fill="#0b1120" stroke="url(#${p}_bevel)" stroke-width="3.2"/>` +
        `<rect x="6" y="6" width="148" height="148" rx="18" fill="none" stroke="#bae6fd" stroke-opacity=".44" stroke-width="1.3"/>` +
        `<g fill="#7dd3fc" stroke="#0b1120" stroke-width="1.2"><path d="M13 7L18 12L13 17L8 12Z"/><path d="M147 7L152 12L147 17L142 12Z"/><path d="M13 143L18 148L13 153L8 148Z"/><path d="M147 143L152 148L147 153L142 148Z"/></g>`,
      fundo:
        `<rect x="9" y="9" width="142" height="142" fill="url(#${p}_bg)"/>` +
        `<rect class="anim-prisma" x="9" y="9" width="142" height="142" fill="url(#${p}_ga)"/>` +
        `<rect class="anim-prisma anim-prisma--2" x="9" y="9" width="142" height="142" fill="url(#${p}_gb)"/>` +
        `<path d="M9 44L44 9H9ZM151 44L116 9H151ZM9 116L44 151H9ZM151 116L116 151H151Z" fill="#bae6fd" fill-opacity=".14"/>` +
        `<g class="anim-rosacea" stroke="#bae6fd" stroke-opacity=".28" stroke-width="1.4"><path d="${roseLoops(80, 80, 36, 66, 12)}"/><circle cx="80" cy="80" r="57"/></g>` +
        `<g stroke="#0f172a" stroke-opacity=".56" stroke-width="2.4"><path d="M9 9L151 151M151 9L9 151M80 9V151M9 80H151"/><path d="${roseLoops(80, 80, 36, 65, 12)}"/><circle cx="80" cy="80" r="56"/><circle cx="80" cy="80" r="36"/></g>` +
        `<path d="M80 22L86 38L80 44L74 38ZM80 138L86 122L80 116L74 122ZM22 80L38 74L44 80L38 86ZM138 80L122 74L116 80L122 86Z" fill="#e0f2fe" fill-opacity=".16" stroke="#0f172a" stroke-opacity=".42" stroke-width="1.4"/>`,
      overlay:
        `<path d="M9 58L58 9H86L9 86Z" fill="#fff" fill-opacity=".12"/>` +
        `<g class="anim-faixa anim-faixa--sheen"><rect x="46" y="-22" width="42" height="206" transform="rotate(24 80 80)" fill="url(#${p}_sweep)"/></g>` +
        sparkle(30, 28, 6.8, "#fff", ".9", "anim-brilho anim-brilho--1") +
        sparkle(128, 34, 5.2, "#bae6fd", ".85", "anim-brilho anim-brilho--2") +
        sparkle(26, 128, 4.6, "#fde68a", ".8", "anim-brilho anim-brilho--3") +
        sparkle(130, 126, 6.4, "#fff", ".85", "anim-brilho anim-brilho--4"),
      edge: "#0f172a",
      ink: "#0f172a",
      shadowOp: ".36",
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
        `<linearGradient id="${p}_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="35%" stop-color="#e0a938"/><stop offset="74%" stop-color="#7d4c08"/><stop offset="100%" stop-color="#f6d57a"/></linearGradient>` +
        `<linearGradient id="${p}_paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#d9c698"/></linearGradient>` +
        `<linearGradient id="${p}_sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fde68a" stop-opacity="0"/><stop offset="48%" stop-color="#fff3c4" stop-opacity=".46"/><stop offset="56%" stop-color="#ffffff" stop-opacity=".56"/><stop offset="100%" stop-color="#fde68a" stop-opacity="0"/></linearGradient>` +
        `<clipPath id="${p}_c"><rect x="9" y="9" width="142" height="142" rx="16"/></clipPath>`,
      moldura:
        `<rect x="1.5" y="1.5" width="157" height="157" rx="22" fill="url(#${p}_rim)" stroke="#0a0e33" stroke-opacity=".42" stroke-width="1.6"/>` +
        `<rect x="4.5" y="4.5" width="151" height="151" rx="19" fill="none" stroke="#613a05" stroke-opacity=".55" stroke-width="1.8"/>` +
        `<rect x="6.5" y="6.5" width="147" height="147" rx="17" fill="#0d1730" stroke="url(#${p}_rimIn)" stroke-width="1.6"/>` +
        `<rect class="anim-aro" x="4.2" y="4.2" width="151.6" height="151.6" rx="19.8" fill="none" stroke="#fffbe0" stroke-width="1.9" stroke-linecap="round" pathLength="100" stroke-dasharray="14 86"/>`,
      fundo:
        `<rect x="9" y="9" width="142" height="142" fill="url(#${p}_bg)"/>` +
        `<path class="anim-onda anim-onda--1" d="${guillocheWave(80, 80, 62, 3.2, 18, 120)}" stroke="#f7da7c" stroke-opacity=".22" stroke-width="1.3"/>` +
        `<path class="anim-onda anim-onda--2" d="${guillocheWave(80, 80, 52, 2.4, 14, 108)}" stroke="#f7da7c" stroke-opacity=".18" stroke-width="1.15"/>` +
        `<circle cx="80" cy="80" r="41" stroke="#f7da7c" stroke-opacity=".15" stroke-width="1.2" stroke-dasharray="2.5 3.8"/>` +
        `<rect x="9" y="9" width="142" height="142" fill="url(#${p}_vig)"/>` +
        `<g fill="#fde68a">` +
        `<circle class="anim-poeira anim-poeira--1" cx="30" cy="118" r="2.1"/>` +
        `<circle class="anim-poeira anim-poeira--2" cx="52" cy="128" r="1.7"/>` +
        `<circle class="anim-poeira anim-poeira--3" cx="76" cy="124" r="2.0"/>` +
        `<circle class="anim-poeira anim-poeira--4" cx="102" cy="126" r="1.8"/>` +
        `<circle class="anim-poeira anim-poeira--5" cx="122" cy="116" r="2.2"/>` +
        `<circle class="anim-poeira anim-poeira--6" cx="134" cy="128" r="1.6"/></g>` +
        cornerFiligree(160, 14, 18, "#f7da7c", 1.65) +
        `<g fill="#f7da7c" fill-opacity=".68"><path d="M80 13L83.5 18.5H76.5Z"/><path d="M80 147L83.5 141.5H76.5Z"/><path d="M13 80L18.5 83.5V76.5Z"/><path d="M147 80L141.5 83.5V76.5Z"/></g>` +
        rivets160(p),
      overlay:
        `<path d="M18 10H142" stroke="#fff7d6" stroke-opacity=".50" stroke-width="1.6"/>` +
        `<g class="anim-faixa anim-faixa--gold"><rect x="46" y="-22" width="38" height="206" transform="rotate(24 80 80)" fill="url(#${p}_sweep)"/></g>` +
        sparkle(34, 26, 5.4, "#fff9db", ".9", "anim-brilho anim-brilho--1") +
        sparkle(128, 132, 4.8, "#fde68a", ".85", "anim-brilho anim-brilho--2"),
      edge: "#0a0e33",
      ink: "#15244d",
      shadowOp: ".44",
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
