// Desenhos das cartas colecionáveis: uma cena por pessoa, sem rosto. p = prefixo dos ids; t = cores do acabamento.

export const CARTAS_2 = {
  bhaskara: {
    unidade: "A",
    nome: "Bhaskara II",
    aria: "Bhaskara II (1114–1185) — Parábola com raízes simétricas e vértice coroado",
    body: (p, t) =>
      `<rect x="20" y="34" width="120" height="96" rx="14" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<rect x="20" y="29" width="120" height="96" rx="14" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M50 32V122M110 32V122M23 58H137" stroke="#64748b" stroke-opacity=".26" stroke-width="1.4"/>` +
      `<path d="M80 34V120" stroke="#7c3aed" stroke-opacity=".55" stroke-width="1.8" stroke-dasharray="4 3.5"/>` +
      `<path d="M26 88 H134 M80 120 V34" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M36 42 Q80 166 124 42" stroke="${t.edge}" stroke-width="9"/>` +
      `<path d="M36 42 Q80 166 124 42" stroke="url(#${p}_c4)" stroke-width="4.8"/>` +
      `<circle cx="54" cy="88" r="7" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="106" cy="88" r="7" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="80" cy="104" r="7.5" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="77.8" cy="101.8" r="2" fill="#fff" fill-opacity=".8"/>`,
  },
  euler: {
    unidade: "A",
    nome: "Leonhard Euler",
    aria: "Leonhard Euler (1707–1783) — Poliedro facetado (V − A + F = 2) e pi vetorial",
    body: (p, t) =>
      `<ellipse cx="80" cy="132" rx="44" ry="8" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M80 28 L124 54 V104 L80 130 L36 104 V54 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M80 28 L124 54 L80 80 L36 54 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M36 54 L80 80 V130 L36 104 Z" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M124 54 L80 80 V130 L124 104 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M80 34 L112 52 L80 71 L48 52 Z" fill="#fff" fill-opacity=".22"/>` +
      `<g fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="1.8"><circle cx="80" cy="28" r="4.8"/><circle cx="124" cy="54" r="4.8"/><circle cx="124" cy="104" r="4.8"/><circle cx="80" cy="130" r="4.8"/><circle cx="36" cy="104" r="4.8"/><circle cx="36" cy="54" r="4.8"/><circle cx="80" cy="80" r="5.2"/></g>` +
      `<circle cx="122" cy="122" r="18" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<path d="M112 116 H132 M117 116 L115 129 M125 116 L126 127 Q126.5 129.5 129.5 129" stroke="${t.edge}" stroke-width="3.2"/>`,
  },
  kovalevskaya: {
    unidade: "A",
    nome: "Sofia Kovalevskaya",
    aria: "Sofia Kovalevskaya (1850–1891) — Pião dinâmico em precessão com anel orbital dourado",
    body: (p, t) =>
      `<ellipse cx="82" cy="134" rx="28" ry="6" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<ellipse cx="80" cy="68" rx="52" ry="16" transform="rotate(-14 80 68)" stroke="url(#${p}_c4)" stroke-width="4.5" stroke-opacity=".85"/>` +
      `<g transform="rotate(14 80 86)">` +
      `<path d="M72 112 L80 134 L88 112 Z" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M44 74 Q80 120 116 74 Z" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<ellipse cx="80" cy="74" rx="36" ry="11" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M52 72 Q80 42 108 72 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M62 66 Q72 52 84 52" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>` +
      `<rect x="75" y="28" width="10" height="24" rx="5" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="80" cy="28" r="7" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/></g>` +
      `<circle cx="128" cy="56" r="5.5" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.8"/>`,
  },
  noether: {
    unidade: "A",
    nome: "Emmy Noether",
    aria: "Emmy Noether (1882–1935) — Anéis de simetria entrelaçados",
    body: (p, t) =>
      `<g fill="none" stroke="#0a0e33" stroke-opacity="${t.shadowOp}" stroke-width="15"><circle cx="62" cy="89" r="28"/><circle cx="98" cy="89" r="28"/><circle cx="80" cy="61" r="28"/></g>` +
      `<path d="M80 22 V138 M22 80 H138" stroke="#fff" stroke-opacity=".18" stroke-width="1.6" stroke-dasharray="4 4"/>` +
      `<circle cx="62" cy="84" r="28" stroke="${t.edge}" stroke-width="15"/><circle cx="62" cy="84" r="28" stroke="url(#${p}_c1)" stroke-width="9"/>` +
      `<circle cx="98" cy="84" r="28" stroke="${t.edge}" stroke-width="15"/><circle cx="98" cy="84" r="28" stroke="url(#${p}_c2)" stroke-width="9"/>` +
      `<circle cx="80" cy="56" r="28" stroke="${t.edge}" stroke-width="15"/><circle cx="80" cy="56" r="28" stroke="url(#${p}_c4)" stroke-width="9"/>` +
      `<path d="M60 36 A22 22 0 0 1 94 34" stroke="#fff" stroke-opacity=".48" stroke-width="2.4"/>` +
      `<circle cx="80" cy="75" r="9" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<circle cx="80" cy="75" r="4" fill="#fff"/>`,
  },

  // === GEOMETRIA (3) ===
  pitagoras: {
    unidade: "G",
    nome: "Pitágoras",
    aria: "Pitágoras (c. 570–495 a.C.) — Triângulo retângulo com os quadrados dos catetos e da hipotenusa",
    body: (p, t) =>
      `<circle cx="54" cy="104" r="56" stroke="#fff" stroke-opacity=".16" stroke-width="1.4" stroke-dasharray="4 5"/>` +
      `<g fill="#0a0e33" fill-opacity="${t.shadowOp}"><rect x="24" y="73" width="30" height="36" rx="4"/><rect x="54" y="109" width="48" height="30" rx="4"/><path d="M54 73 L102 109 L133 68 L85 32 Z"/></g>` +
      `<rect x="24" y="68" width="30" height="36" rx="4" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M39 69V103M25 80H53M25 92H53" stroke="${t.edge}" stroke-opacity=".28" stroke-width="1.4"/>` +
      `<rect x="54" y="104" width="48" height="30" rx="4" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M66 105V133M78 105V133M90 105V133M55 119H101" stroke="${t.edge}" stroke-opacity=".28" stroke-width="1.4"/>` +
      `<path d="M54 68 L102 104 L133 63 L85 27 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M85 30 L129 63 L121 73 L77 40 Z" fill="#fff" fill-opacity=".30"/>` +
      `<path d="M54 104 V68 L102 104 Z" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M54 93 H65 V104" fill="#ffd23f" fill-opacity=".75" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="59.5" cy="98.5" r="1.6" fill="${t.edge}"/>` +
      `<circle cx="54" cy="68" r="4.2" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="54" cy="104" r="4.2" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="102" cy="104" r="4.2" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>`,
  },
  katherine: {
    unidade: "G",
    nome: "Katherine Johnson",
    aria: "Katherine Johnson (1918–2020) — Globo terrestre, arco orbital e cápsula espacial",
    body: (p, t) =>
      `<circle cx="64" cy="97" r="36" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M24 126 Q72 20 132 34" stroke="#fff" stroke-width="3.2" stroke-dasharray="6 5" stroke-opacity=".85"/>` +
      `<circle cx="64" cy="92" r="36" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M40 82 Q56 70 72 82 Q66 102 48 106 Q36 96 40 82 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="1.6"/>` +
      `<path d="M74 102 Q86 96 92 108 Q82 120 72 114 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="1.6"/>` +
      `<ellipse cx="64" cy="92" rx="18" ry="36" stroke="#fff" stroke-opacity=".28" stroke-width="1.4"/>` +
      `<path d="M30 92 H98" stroke="#fff" stroke-opacity=".28" stroke-width="1.4"/>` +
      `<path d="M40 72 A28 28 0 0 1 68 62" stroke="#fff" stroke-opacity=".48" stroke-width="2.6"/>` +
      `<g transform="translate(124 38) rotate(22)"><path d="M-12 0 L12 -9 L6 0 L12 9 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.4"/><circle cx="-1" cy="0" r="2.8" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="1.4"/></g>` +
      `<circle cx="122" cy="112" r="11" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<circle cx="119" cy="109" r="2.4" fill="#fff" fill-opacity=".65"/>`,
  },
  mirzakhani: {
    unidade: "G",
    nome: "Maryam Mirzakhani",
    aria: "Maryam Mirzakhani (1977–2017) — Superfície hiperbólica de gênero 2 com curvas geodésicas",
    body: (p, t) =>
      `<ellipse cx="80" cy="126" rx="58" ry="9" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M22 80 C22 46 60 44 80 62 C100 44 138 46 138 80 C138 114 100 116 80 98 C60 116 22 114 22 80 Z" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<ellipse cx="52" cy="80" rx="13" ry="9" fill="#0f172a" fill-opacity=".85" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<ellipse cx="108" cy="80" rx="13" ry="9" fill="#0f172a" fill-opacity=".85" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<path d="M32 68 C42 54 62 56 76 66" stroke="#fff" stroke-opacity=".46" stroke-width="2.8"/>` +
      `<path d="M84 66 C98 56 118 54 128 68" stroke="#fff" stroke-opacity=".46" stroke-width="2.8"/>` +
      `<path d="M80 62 Q86 80 80 98" stroke="url(#${p}_c4)" stroke-width="3.4"/>` +
      `<path d="M52 89 Q58 101 52 110" stroke="url(#${p}_c4)" stroke-width="2.8"/>` +
      `<path d="M108 50 Q102 60 108 71" stroke="url(#${p}_c4)" stroke-width="2.8"/>` +
      `<path d="M80 24 L83 32 L91 34 L83 36 L80 44 L77 36 L69 34 L77 32 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2"/>`,
  },

  // === GRANDEZAS E MEDIDAS (2) ===
  arquimedes: {
    unidade: "M",
    nome: "Arquimedes",
    aria: "Arquimedes (c. 287–212 a.C.) — Alavanca de latão e coroa de ouro",
    body: (p, t) =>
      `<ellipse cx="80" cy="130" rx="54" ry="8" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M62 128 L80 94 L98 128 Z" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="96" r="5" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="1.8"/>` +
      `<g transform="rotate(-8 80 92)">` +
      `<rect x="20" y="86" width="120" height="12" rx="6" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M26 90 H134" stroke="#fff" stroke-opacity=".40" stroke-width="2"/>` +
      `<path d="M24 85 L22 60 L34 72 L44 54 L54 72 L66 60 L64 85 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.6"/>` +
      `<circle cx="44" cy="76" r="4" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="1.4"/>` +
      `<circle cx="118" cy="70" r="16" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M108 62 A12 12 0 0 1 124 58" stroke="#fff" stroke-opacity=".60" stroke-width="2.6"/></g>` +
      `<path d="M36 128 H124" stroke="${t.edge}" stroke-width="2.2"/>`,
  },
  eratostenes: {
    unidade: "M",
    nome: "Eratóstenes",
    aria: "Eratóstenes (c. 276–194 a.C.) — Arco da Terra, raios solares paralelos e medida do ângulo",
    body: (p, t) =>
      `<g stroke="url(#${p}_c4)" stroke-width="3.2" stroke-opacity=".9"><path d="M18 30 L58 58"/><path d="M30 16 L84 54"/><path d="M48 12 L106 52"/></g>` +
      `<circle cx="28" cy="28" r="12" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.6"/>` +
      `<circle cx="80" cy="116" r="54" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<circle cx="80" cy="116" r="52" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M42 102 Q72 86 112 102 Q124 128 80 144 Q42 132 42 102 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="1.8"/>` +
      `<path d="M80 116 L60 66 M80 116 L108 72" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<path d="M72 95 A22 22 0 0 1 92 97" stroke="url(#${p}_c1)" stroke-width="4.5"/>` +
      `<path d="M60 66 L52 46" stroke="${t.edge}" stroke-width="5"/><path d="M60 66 L52 46" stroke="url(#${p}_c4)" stroke-width="2.4"/>` +
      `<path d="M108 72 L120 50" stroke="${t.edge}" stroke-width="5"/><path d="M108 72 L120 50" stroke="url(#${p}_c1)" stroke-width="2.4"/>` +
      `<circle cx="80" cy="116" r="6" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/>`,
  },

  // === PROBABILIDADE E ESTATISTICA (2) ===
  florence: {
    unidade: "E",
    nome: "Florence Nightingale",
    aria: "Florence Nightingale (1820–1910) — Diagrama de rosa polar",
    body: (p, t) =>
      `<circle cx="80" cy="86" r="52" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<circle cx="80" cy="82" r="52" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1.4" stroke-dasharray="4 4"/>` +
      `<circle cx="80" cy="82" r="34" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1.4"/>` +
      `<g stroke="${t.edge}" stroke-width="2.4">` +
      `<path d="M80 82 L80 24 A58 58 0 0 1 121 41 Z" fill="url(#${p}_c1)"/>` +
      `<path d="M80 82 L121 41 A58 58 0 0 1 130 82 Z" fill="url(#${p}_c4)"/>` +
      `<path d="M80 82 L124 82 A44 44 0 0 1 111 113 Z" fill="url(#${p}_c2)"/>` +
      `<path d="M80 82 L106 108 A36 36 0 0 1 80 118 Z" fill="url(#${p}_c3)"/>` +
      `<path d="M80 82 L80 124 A42 42 0 0 1 50 112 Z" fill="url(#${p}_c4)"/>` +
      `<path d="M80 82 L45 117 A50 50 0 0 1 30 82 Z" fill="url(#${p}_c1)"/>` +
      `<path d="M80 82 L42 82 A38 38 0 0 1 53 55 Z" fill="url(#${p}_c2)"/>` +
      `<path d="M80 82 L44 46 A51 51 0 0 1 80 31 Z" fill="url(#${p}_c3)"/></g>` +
      `<circle cx="80" cy="82" r="10" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.6"/>` +
      `<circle cx="77.8" cy="79.8" r="2.4" fill="#fff" fill-opacity=".8"/>`,
  },
  bayes: {
    unidade: "E",
    nome: "Thomas Bayes",
    aria: "Thomas Bayes (1701–1761) — Árvore de probabilidade condicional",
    body: (p, t) =>
      `<g fill="none" stroke="${t.edge}" stroke-width="9"><path d="M28 80 C52 80 54 46 80 46"/><path d="M28 80 C52 80 54 114 80 114"/><path d="M80 46 C104 46 108 30 130 30"/><path d="M80 46 C104 46 108 64 130 64"/><path d="M80 114 C104 114 108 98 130 98"/><path d="M80 114 C104 114 108 130 130 130"/></g>` +
      `<g fill="none" stroke-width="4.6"><path d="M28 80 C52 80 54 46 80 46" stroke="url(#${p}_c4)"/><path d="M28 80 C52 80 54 114 80 114" stroke="url(#${p}_c3)"/><path d="M80 46 C104 46 108 30 130 30" stroke="url(#${p}_c2)"/><path d="M80 46 C104 46 108 64 130 64" stroke="url(#${p}_c1)"/><path d="M80 114 C104 114 108 98 130 98" stroke="url(#${p}_c2)"/><path d="M80 114 C104 114 108 130 130 130" stroke="url(#${p}_c1)"/></g>` +
      `<circle cx="28" cy="80" r="11" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3"/>` +
      `<circle cx="80" cy="46" r="9.5" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.6"/>` +
      `<circle cx="80" cy="114" r="9.5" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.6"/>` +
      `<g stroke="${t.edge}" stroke-width="2.4"><circle cx="130" cy="30" r="8.5" fill="url(#${p}_c2)"/><circle cx="130" cy="64" r="8.5" fill="url(#${p}_c1)"/><circle cx="130" cy="98" r="8.5" fill="url(#${p}_c2)"/><circle cx="130" cy="130" r="8.5" fill="url(#${p}_c1)"/></g>` +
      `<g fill="#fff" fill-opacity=".75"><circle cx="25.5" cy="77.5" r="2.6"/><circle cx="77.5" cy="43.5" r="2"/><circle cx="127.8" cy="27.8" r="2"/></g>`,
  },
};
