// Desenhos das cartas colecionáveis: uma cena por pessoa, sem rosto. p = prefixo dos ids; t = cores do acabamento.

import { escrever } from './tracos.js';

export const CARTAS_1 = {
  // === NUMEROS (6) ===
  ada: {
    unidade: "N",
    nome: "Ada Lovelace",
    aria: "Ada Lovelace (1815–1852) — Cartão perfurado do Engenho Analítico com engrenagem de latão",
    body: (p, t) =>
      `<g fill="#0a0e33" fill-opacity="${t.shadowOp}"><g transform="translate(0 5)"><path d="M108 32 H116 L118 39 Q121 40 123.5 42 L130 38.5 L135.5 44 L132 50.5 Q134 53 135 56 L142 58 V66 L135 68 Q134 71 132 73.5 L135.5 80 L130 85.5 L123.5 82 Q121 84 118 85 L116 92 H108 L106 85 Q103 84 100.5 82 L94 85.5 L88.5 80 L92 73.5 Q90 71 89 68 L82 66 V58 L89 56 Q90 53 92 50.5 L88.5 44 L94 38.5 L100.5 42 Q103 40 106 39 Z"/></g><path d="M26 51 L108 51 Q116 51 116 59 L116 123 Q116 131 108 131 L26 131 Q18 131 18 123 L18 59 Q18 51 26 51 Z"/></g>` +
      `<path d="M108 32 H116 L118 39 Q121 40 123.5 42 L130 38.5 L135.5 44 L132 50.5 Q134 53 135 56 L142 58 V66 L135 68 Q134 71 132 73.5 L135.5 80 L130 85.5 L123.5 82 Q121 84 118 85 L116 92 H108 L106 85 Q103 84 100.5 82 L94 85.5 L88.5 80 L92 73.5 Q90 71 89 68 L82 66 V58 L89 56 Q90 53 92 50.5 L88.5 44 L94 38.5 L100.5 42 Q103 40 106 39 Z" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="112" cy="62" r="14" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="112" cy="62" r="6" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M28 45 H108 Q116 45 116 53 V117 Q116 125 108 125 H26 Q18 125 18 117 V55 Z" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<rect x="25" y="51" width="84" height="68" rx="6" stroke="#b89858" stroke-opacity=".65" stroke-width="1.4"/>` +
      `<rect x="33" y="40" width="68" height="11" rx="4" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<g fill="#173170" stroke="${t.edge}" stroke-width="1.4">` +
      `<rect x="41.5" y="57" width="9" height="10" rx="2.5"/><rect x="73.5" y="57" width="9" height="10" rx="2.5"/><rect x="89.5" y="57" width="9" height="10" rx="2.5"/>` +
      `<rect x="57.5" y="73" width="9" height="10" rx="2.5"/><rect x="73.5" y="73" width="9" height="10" rx="2.5"/>` +
      `<rect x="41.5" y="89" width="9" height="10" rx="2.5"/><rect x="89.5" y="89" width="9" height="10" rx="2.5"/>` +
      `<rect x="57.5" y="105" width="9" height="10" rx="2.5"/><rect x="73.5" y="105" width="9" height="10" rx="2.5"/><rect x="89.5" y="105" width="9" height="10" rx="2.5"/></g>` +
      `<circle cx="29" cy="78" r="2.6" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.4"/>` +
      `<circle cx="29" cy="94" r="2.6" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.4"/>` +
      `<path d="M124 106 L127 114 L135 117 L127 120 L124 128 L121 120 L113 117 L121 114 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/>`,
  },
  euclides: {
    unidade: "N",
    nome: "Euclides",
    aria: "Euclides (c. 300 a.C.) — Pergaminho de Os Elementos e compasso de latão",
    body: (p, t) =>
      `<g fill="#0a0e33" fill-opacity="${t.shadowOp}"><rect x="26" y="45" width="108" height="82" rx="10"/><path d="M80 28L52 126L60 128L84 44L108 128L116 126L88 28Z"/></g>` +
      `<rect x="26" y="40" width="108" height="82" rx="10" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<rect x="18" y="36" width="124" height="14" rx="7" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<rect x="18" y="112" width="124" height="14" rx="7" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="80" cy="82" r="24" stroke="#2563eb" stroke-opacity=".65" stroke-width="2" stroke-dasharray="4 3"/>` +
      `<path d="M62 96 L80 60 L98 96 Z" fill="url(#${p}_c2)" fill-opacity=".55" stroke="${t.edge}" stroke-width="2"/>` +
      `<path d="M80 34L44 126L53 128L80 50Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M80 34L116 126L107 128L80 50Z" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M56 96 Q80 106 104 96" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M44 126L41 136L52 128Z" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="1.6"/>` +
      `<path d="M116 126L119 136L108 128Z" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="1.6"/>` +
      `<circle cx="80" cy="34" r="10" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="34" r="4.5" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="1.6"/>`,
  },
  gauss: {
    unidade: "N",
    nome: "Carl Friedrich Gauss",
    aria: "Carl Friedrich Gauss (1777–1855) — Soma de 1 a 100 em pares: 1 + 100, 2 + 99 e 3 + 98 dão 101",
    body: (p, t) =>
      `<rect x="16" y="93" width="128" height="30" rx="8" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M31 90V86A49.0 50 0 0 1 129 86V90" stroke="${t.edge}" stroke-width="10.0"/><path d="M31 90V86A49.0 50 0 0 1 129 86V90" stroke="url(#${p}_c1)" stroke-width="5.5"/><path d="M50.6 90V86A29.4 33 0 0 1 109.4 86V90" stroke="${t.edge}" stroke-width="9.5"/><path d="M50.6 90V86A29.4 33 0 0 1 109.4 86V90" stroke="url(#${p}_c4)" stroke-width="5"/><path d="M70.2 90V86A9.8 14 0 0 1 89.8 86V90" stroke="${t.edge}" stroke-width="9.0"/><path d="M70.2 90V86A9.8 14 0 0 1 89.8 86V90" stroke="url(#${p}_c2)" stroke-width="4.5"/>` +
      `<rect x="16" y="88" width="128" height="31" rx="8" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<rect x="22.0" y="93" width="18" height="21" rx="4" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("1", 30.7, 103.5, 12, "#fff", 2.6)}<rect x="41.6" y="93" width="18" height="21" rx="4" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("2", 50.3, 103.5, 12, "#0a0e33", 2.6)}<rect x="61.2" y="93" width="18" height="21" rx="4" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("3", 69.9, 103.5, 12, "#fff", 2.6)}<rect x="80.8" y="93" width="18" height="21" rx="4" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("98", 89.5, 103.5, 9.2, "#fff", 1.8)}<rect x="100.4" y="93" width="18" height="21" rx="4" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("99", 109.1, 103.5, 9.2, "#0a0e33", 1.8)}<rect x="120.0" y="93" width="18" height="21" rx="4" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="1.8"/>${escrever("100", 128.7, 103.5, 7.8, "#fff", 1.5)}` +
      `<rect x="52" y="114" width="56" height="25" rx="10" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.8"/>` +
      `${escrever("=101", 80, 126.5, 13, "#0a0e33", 2.7)}`,
  },
  malbatahan: {
    unidade: "N",
    nome: "Malba Tahan",
    aria: "Malba Tahan (1895–1974) — Portal do oásis, estrela de 8 pontas e número 35 vetorial",
    body: (p, t) =>
      `<ellipse cx="80" cy="134" rx="50" ry="7" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<g fill="url(#${p}_c4)" fill-opacity=".28" stroke="${t.edge}" stroke-width="1.6"><rect x="44" y="34" width="72" height="72" rx="6"/><rect x="44" y="34" width="72" height="72" rx="6" transform="rotate(45 80 70)"/></g>` +
      `<path d="M36 130 V74 Q36 32 80 22 Q124 32 124 74 V130 Z" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M46 124 V76 Q46 42 80 34 Q114 42 114 76 V124 Z" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M46 106 Q68 92 92 104 Q104 110 114 102 V124 H46 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.6"/>` +
      `<circle cx="80" cy="76" r="24" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="76" r="19" stroke="#d97706" stroke-width="1.4" stroke-dasharray="3 2.5"/>` +
      `<path d="M64 68 H74 L68 75 Q75 76 74 82 Q73 86 67 86 Q63 86 62 83" stroke="${t.edge}" stroke-width="3.4"/>` +
      `<path d="M96 68 H84 V75 H91 Q97 75 97 80.5 Q97 86 90 86 Q85 86 83.5 83" stroke="${t.edge}" stroke-width="3.4"/>` +
      `<path d="M80 12 L83 20 L91 22 L83 24 L80 32 L77 24 L69 22 L77 20 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.8"/>`,
  },
  gomide: {
    unidade: "N",
    nome: "Elza Gomide",
    aria: "Elza Gomide (1925–2013) — Livro aberto, curva analítica e estrela pioneira",
    body: (p, t) =>
      `<ellipse cx="80" cy="128" rx="54" ry="8" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M18 52 Q48 44 80 56 Q112 44 142 52 V120 Q112 112 80 124 Q48 112 18 120 Z" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M26 48 Q52 40 80 52 V114 Q52 102 26 110 Z" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M134 48 Q108 40 80 52 V114 Q108 102 134 110 Z" fill="url(#${p}_paper)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<g stroke="#64748b" stroke-opacity=".55" stroke-width="1.6"><path d="M36 66 Q54 62 70 68"/><path d="M36 78 Q54 74 70 80"/><path d="M36 90 Q54 86 70 92"/></g>` +
      `<path d="M90 98 H124 M94 102 V66" stroke="${t.edge}" stroke-width="1.8"/>` +
      `<path d="M92 94 Q104 94 108 80 Q112 66 124 66" stroke="url(#${p}_c2)" stroke-width="3.4"/>` +
      `<circle cx="108" cy="80" r="3.6" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.4"/>` +
      `<path d="M76 52 H84 V128 L80 122 L76 128 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.8"/>` +
      `<path d="M80 18 L85 30 L98 31 L88 39 L91 52 L80 45 L69 52 L72 39 L62 31 L75 30 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.4"/>`,
  },
  avila: {
    unidade: "N",
    nome: "Artur Avila",
    aria: "Artur Avila (1979–) — Sistemas dinâmicos, órbitas em espiral e Medalha Fields",
    body: (p, t) =>
      `<circle cx="80" cy="86" r="50" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<circle cx="80" cy="80" r="50" stroke="url(#${p}_c2)" stroke-width="2.2" stroke-dasharray="6 5" stroke-opacity=".75"/>` +
      `<circle cx="80" cy="80" r="36" stroke="url(#${p}_c4)" stroke-width="2.2" stroke-opacity=".8"/>` +
      `<path d="M80 80 C80 70 92 70 92 80 C92 94 70 96 66 80 C62 58 98 52 106 78 C114 108 62 122 48 84 C36 48 84 26 116 48" stroke="${t.edge}" stroke-width="9.5"/>` +
      `<path d="M80 80 C80 70 92 70 92 80 C92 94 70 96 66 80 C62 58 98 52 106 78 C114 108 62 122 48 84 C36 48 84 26 116 48" stroke="url(#${p}_c4)" stroke-width="5"/>` +
      `<circle cx="116" cy="48" r="8" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<circle cx="48" cy="84" r="6.5" fill="url(#${p}_c2)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="80" cy="80" r="9" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.4"/>` +
      `<circle cx="77.8" cy="77.8" r="2.4" fill="#fff" fill-opacity=".8"/>`,
  },

  // === ALGEBRA (6) ===
  alkhwarizmi: {
    unidade: "A",
    nome: "Al-Khwarizmi",
    aria: "Al-Khwarizmi (c. 780–850) — Balança equilibrando o bloco x com três unidades",
    body: (p, t) =>
      `<g stroke="#fff" stroke-opacity=".14" stroke-width="1.4"><rect x="44" y="44" width="72" height="72" rx="4"/><rect x="44" y="44" width="72" height="72" rx="4" transform="rotate(45 80 80)"/></g>` +
      `<ellipse cx="80" cy="135" rx="40" ry="7" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<path d="M52 132 Q54 118 80 118 Q106 118 108 132 Z" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<rect x="74" y="46" width="12" height="74" rx="4" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<rect x="70" y="76" width="20" height="7" rx="3.5" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<g stroke="${t.edge}" stroke-width="2.2"><path d="M36 52 L18 88M36 52 L54 88"/><path d="M124 52 L106 88M124 52 L142 88"/></g>` +
      `<rect x="23" y="64" width="26" height="25" rx="5" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M30.5 71.5 L41.5 82.5 M41.5 71.5 L30.5 82.5" stroke="#fff" stroke-width="3.4"/>` +
      `<rect x="109" y="71" width="14" height="14" rx="3" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<rect x="125" y="71" width="14" height="14" rx="3" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<rect x="117" y="56" width="14" height="14" rx="3" fill="url(#${p}_c3)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<path d="M13 88 H59 Q53 102 36 102 Q19 102 13 88 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M101 88 H147 Q141 102 124 102 Q107 102 101 88 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<path d="M26 48 Q80 34 134 48 V56 Q80 43 26 56 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="44" r="9" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="44" r="4.8" fill="#22d3ee" stroke="${t.edge}" stroke-width="1.4"/>`,
  },
  hipatia: {
    unidade: "A",
    nome: "Hipátia de Alexandria",
    aria: "Hipátia de Alexandria (c. 360–415) — Astrolábio de latão com anéis concêntricos e alidade",
    body: (p, t) =>
      `<circle cx="80" cy="91" r="46" fill="#0a0e33" fill-opacity="${t.shadowOp}"/>` +
      `<circle cx="80" cy="28" r="10" fill="none" stroke="url(#${p}_metal)" stroke-width="6"/>` +
      `<circle cx="80" cy="28" r="10" fill="none" stroke="${t.edge}" stroke-width="2"/>` +
      `<circle cx="80" cy="86" r="46" fill="url(#${p}_metal)" stroke="${t.edge}" stroke-width="3.2"/>` +
      `<circle cx="80" cy="86" r="36" fill="url(#${p}_paper)" fill-opacity=".22" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="80" cy="86" r="24" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>` +
      `<path d="M80 50 V122 M44 86 H116" stroke="${t.edge}" stroke-opacity=".55" stroke-width="1.4"/>` +
      `<g fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="1.4"><circle cx="80" cy="45" r="3.2"/><circle cx="121" cy="86" r="3.2"/><circle cx="80" cy="127" r="3.2"/><circle cx="39" cy="86" r="3.2"/></g>` +
      `<g transform="rotate(-34 80 86)"><path d="M40 86 L48 80 H112 L120 86 L112 92 H48 Z" fill="url(#${p}_c4)" stroke="${t.edge}" stroke-width="2.2"/><path d="M52 84 H108" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/></g>` +
      `<circle cx="80" cy="86" r="9.5" fill="url(#${p}_c1)" stroke="${t.edge}" stroke-width="2.2"/>` +
      `<circle cx="77.5" cy="83.5" r="2.6" fill="#fff" fill-opacity=".75"/>`,
  },
};
