// Medalhas V3.3 do professor, parte 6 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.

export function v35CoroaLendaria(x, y, scale, uid) {
  const defs = `<radialGradient id="crVel${uid}" cx=".5" cy=".35" r=".72">
      <stop offset="0" stop-color="#251e66"/><stop offset="1" stop-color="#111038"/>
    </radialGradient>
    <linearGradient id="crGL${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff6bf"/><stop offset="1" stop-color="#f5c233"/>
    </linearGradient>
    <linearGradient id="crGD${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e39c10"/><stop offset="1" stop-color="#a86000"/>
    </linearGradient>
    <linearGradient id="crBnd${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6bf"/><stop offset="0.32" stop-color="#ffe066"/>
      <stop offset="0.72" stop-color="#c97d06"/><stop offset="1" stop-color="#8f4f00"/>
    </linearGradient>
    <linearGradient id="crGemC${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e9fdff"/><stop offset="0.45" stop-color="#58ebff"/><stop offset="1" stop-color="#1c68d6"/>
    </linearGradient>
    <linearGradient id="crGemR${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffd1e0"/><stop offset="0.45" stop-color="#ff5e8a"/><stop offset="1" stop-color="#8f123e"/>
    </linearGradient>`;

  const group = `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-28 11 C-27 -4 -17 -14 0 -15 C17 -14 27 -4 28 11 Q0 16 -28 11 Z" fill="url(#crVel${uid})" stroke="#1f174d" stroke-width="1.1"/>
    <path d="M-20 8 C-19 -2 -11 -10 0 -11 C11 -10 19 -2 20 8" fill="none" stroke="#5f68c9" stroke-width="0.75" opacity="0.45"/>
    <path d="M-29 14 C-34 4 -37 -4 -35 -9 C-30 -7 -25 -1 -20 4 C-19 -5 -16 -13 -13 -18 C-9 -13 -7 -4 -5 2 C-4 -9 -2 -19 0 -24 C2 -19 4 -9 5 2 C7 -4 9 -13 13 -18 C16 -13 19 -5 20 4 C25 -1 30 -7 35 -9 C37 -4 34 4 29 14 Q0 19.5 -29 14 Z" fill="url(#crGL${uid})" stroke="#3d2100" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="url(#crGD${uid})">
      <path d="M0 -24 C2 -19 4 -9 5 2 L4 11 L0 12 Z"/>
      <path d="M-13 -18 C-9 -13 -7 -4 -5 2 L-7 11 L-12 10.5 Z"/>
      <path d="M13 -18 C16 -13 19 -5 20 4 L17 11.5 L12 10.5 Z"/>
      <path d="M-35 -9 C-30 -7 -25 -1 -20 4 L-22 12 L-29 11 Z" opacity="0.78"/>
      <path d="M35 -9 C37 -4 34 4 29 14 L24 13 L26 2 Z"/>
    </g>
    <g fill="none" stroke="#fffbe6" stroke-width="0.72" stroke-linecap="round" opacity="0.88">
      <path d="M-32 -6 C-30 0 -27 6 -25 10"/><path d="M-13 -14 C-14 -7 -15 0 -15 7"/>
      <path d="M-1.5 -19 C-2 -11 -2.5 -3 -2.5 5"/><path d="M12 -14 C11 -7 10 0 9.5 6"/><path d="M31 -6 C29 0 26 6 24 10"/>
    </g>
    <g fill="none" stroke="#6b3900" stroke-width="0.62" stroke-linecap="round" opacity="0.72">
      <path d="M0 -21 L0 11"/><path d="M-13 -15 Q-13 -2 -12 10"/><path d="M13 -15 Q13 -2 12 10"/>
      <path d="M-21 5 Q-18 1 -15 6"/><path d="M21 5 Q18 1 15 6"/>
    </g>
    <path d="M0 -29 C-2.2 -25.5 -2.2 -22.5 0 -20.5 C2.2 -22.5 2.2 -25.5 0 -29 Z" fill="url(#crGL${uid})" stroke="#3d2100" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M-29 10.5 Q0 16.5 29 10.5 L28 17.5 Q0 23.2 -28 17.5 Z" fill="url(#crBnd${uid})" stroke="#3d2100" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M-27.5 11.9 Q0 17.6 27.5 11.9" fill="none" stroke="#fffbe6" stroke-width="0.95" stroke-linecap="round" opacity="0.9"/>
    <path d="M-26.8 16.2 Q0 21.6 26.8 16.2" fill="none" stroke="#592e00" stroke-width="0.7" stroke-linecap="round" opacity="0.68"/>
    <g fill="#fff8e0" stroke="#592e00" stroke-width="0.45">
      <circle cx="-22" cy="14.2" r="1.25"/><circle cx="-17" cy="15.1" r="1.2"/><circle cx="-6.8" cy="16.4" r="1.3"/>
      <circle cx="6.8" cy="16.4" r="1.3"/><circle cx="17" cy="15.1" r="1.2"/><circle cx="22" cy="14.2" r="1.25"/>
    </g>
    <g transform="translate(0 7.2)">
      <polygon points="0,-9.2 6.8,-0.5 0,8.2 -6.8,-0.5" fill="url(#crGemC${uid})" stroke="#1f174d" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="0,-9.2 6.8,-0.5 0,-0.5" fill="#e9fdff" opacity="0.65"/>
      <polygon points="0,8.2 -6.8,-0.5 0,-0.5" fill="#0d3d8c" opacity="0.45"/>
      <polygon points="0,-4.4 2.8,-0.5 0,3.2 -2.8,-0.5" fill="#e9fdff" opacity="0.88"/>
      <circle cx="-5.2" cy="-3.8" r="1.05" fill="#fff3a8" stroke="#4e2900" stroke-width="0.45"/>
      <circle cx="5.2" cy="-3.8" r="1.05" fill="#fff3a8" stroke="#4e2900" stroke-width="0.45"/>
      <circle cx="-5.2" cy="2.8" r="1.05" fill="#e09a00" stroke="#4e2900" stroke-width="0.45"/>
      <circle cx="5.2" cy="2.8" r="1.05" fill="#e09a00" stroke="#4e2900" stroke-width="0.45"/>
    </g>
    <g transform="translate(-12.2 11.2)"><ellipse cx="0" cy="0" rx="3.4" ry="4.2" fill="url(#crGemR${uid})" stroke="#3b0720" stroke-width="0.75"/><ellipse cx="-1" cy="-1.3" rx="1.2" ry="1.8" fill="#ffe6ef" opacity="0.72"/></g>
    <g transform="translate(12.2 11.2)"><ellipse cx="0" cy="0" rx="3.4" ry="4.2" fill="url(#crGemR${uid})" stroke="#3b0720" stroke-width="0.75"/><ellipse cx="-1" cy="-1.3" rx="1.2" ry="1.8" fill="#ffe6ef" opacity="0.72"/></g>
    <circle cx="-23.5" cy="9.2" r="2.1" fill="#68f0ff" stroke="#1f174d" stroke-width="0.65"/>
    <circle cx="23.5" cy="9.2" r="2.1" fill="#68f0ff" stroke="#1f174d" stroke-width="0.65"/>
    <g transform="translate(-35 -9)"><ellipse cx="0" cy="1.8" rx="2.0" ry="0.9" fill="#d89200" stroke="#4e2900" stroke-width="0.5"/><circle cx="0" cy="0" r="2.4" fill="#e9fdff" stroke="#1f174d" stroke-width="0.65"/><circle cx="-0.8" cy="-0.8" r="0.8" fill="#fff"/></g>
    <g transform="translate(-13 -18)"><ellipse cx="0" cy="2.1" rx="2.4" ry="1.0" fill="#d89200" stroke="#4e2900" stroke-width="0.5"/><circle cx="0" cy="0" r="2.8" fill="#fff8cc" stroke="#1f174d" stroke-width="0.65"/><circle cx="-0.9" cy="-0.9" r="0.95" fill="#fff"/></g>
    <g transform="translate(0 -29)"><ellipse cx="0" cy="2.4" rx="2.7" ry="1.2" fill="#d89200" stroke="#4e2900" stroke-width="0.5"/><circle cx="0" cy="0" r="3.2" fill="#e9fdff" stroke="#1f174d" stroke-width="0.65"/><circle cx="-1.0" cy="-1.0" r="1.1" fill="#fff"/></g>
    <g transform="translate(13 -18)"><ellipse cx="0" cy="2.1" rx="2.4" ry="1.0" fill="#d89200" stroke="#4e2900" stroke-width="0.5"/><circle cx="0" cy="0" r="2.8" fill="#fff8cc" stroke="#1f174d" stroke-width="0.65"/><circle cx="-0.9" cy="-0.9" r="0.95" fill="#fff"/></g>
    <g transform="translate(35 -9)"><ellipse cx="0" cy="1.8" rx="2.0" ry="0.9" fill="#d89200" stroke="#4e2900" stroke-width="0.5"/><circle cx="0" cy="0" r="2.4" fill="#e9fdff" stroke="#1f174d" stroke-width="0.65"/><circle cx="-0.8" cy="-0.8" r="0.8" fill="#fff"/></g>
  </g>`;
  return { defs, group };
}

export function coroaCosmicaSuprema(x, y, scale, uid) {
  // 1. Metal principal: Platina Lunar iridescente (#ffffff -> #d6f5ff -> #a699ff)
  //    Ouro quente reservado apenas para garras, filetes e filigrana.
  const defs = `
    <linearGradient id="supPlatL${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.46" stop-color="#d8f5ff"/><stop offset="1" stop-color="#9e96ff"/>
    </linearGradient>
    <linearGradient id="supPlatD${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9cb2e8"/><stop offset="0.55" stop-color="#6c69c9"/><stop offset="1" stop-color="#3c3480"/>
    </linearGradient>
    <linearGradient id="supGold${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6bf"/><stop offset="0.5" stop-color="#f2ba2c"/><stop offset="1" stop-color="#9e5c04"/>
    </linearGradient>
    <radialGradient id="supVel${uid}" cx=".5" cy=".34" r=".72">
      <stop offset="0" stop-color="#4e1ea8"/><stop offset="0.5" stop-color="#1e1257"/><stop offset="1" stop-color="#0b0826"/>
    </radialGradient>
    <radialGradient id="supNebGem${uid}" cx=".40" cy=".34" r=".66">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.22" stop-color="#7ef0ff"/>
      <stop offset="0.58" stop-color="#6b3dff"/><stop offset="0.86" stop-color="#d12e8f"/><stop offset="1" stop-color="#1a0c47"/>
    </radialGradient>
    <linearGradient id="supAme${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f2d6ff"/><stop offset="0.45" stop-color="#c44dff"/><stop offset="1" stop-color="#4d1285"/>
    </linearGradient>`;

  const rays = [-62,-42,-21,0,21,42,62].map((deg, idx) => {
    const len = idx === 3 ? 46 : (idx === 2 || idx === 4) ? 39 : (idx === 1 || idx === 5) ? 33 : 27;
    const w = idx % 2 === 1 ? 2.4 : 1.5;
    const col = idx % 2 === 1 ? '#ffe47a' : '#a6f7ff';
    return `<g transform="translate(0 4) rotate(${deg})">
      <path d="M${(-w).toFixed(1)} -12 L0 ${-len} L${w.toFixed(1)} -12 Z" fill="${col}" opacity="${idx === 3 ? 0.65 : 0.42}"/>
    </g>`;
  }).join('');

  const group = `<g transform="translate(${x} ${y}) scale(${scale})">
    <!-- 2. Silhueta soberana: leque de 7 raios astrais emergindo atrás da coroa -->
    <g>${rays}</g>

    <!-- Cúpula fechada imperial de veludo estelar (mais alta e abaulada) -->
    <path d="M-32 12 C-34 -14 -19 -29 0 -31 C19 -29 34 -14 32 12 Q0 19 -32 12 Z"
          fill="url(#supVel${uid})" stroke="#1a1345" stroke-width="1.5"/>
    <g fill="#e9fdff" opacity="0.82">
      <circle cx="-17" cy="-8" r="1.05"/><circle cx="-8" cy="-19" r="1.2"/>
      <circle cx="10" cy="-17" r="1.1"/><circle cx="19" cy="-7" r="1.0"/>
    </g>

    <!-- 3. Arcos cruzados 3D em platina-lunar (largos, com borda dourada e volume claro/sombreado) -->
    <g stroke-linejoin="round" stroke-linecap="round">
      <!-- Arco esquerdo -->
      <path d="M-26 9 C-29 -13 -16 -27 0 -31 L2 -25 C-11 -22 -21 -10 -19 9 Z"
            fill="url(#supPlatL${uid})" stroke="#1a1345" stroke-width="1.2"/>
      <path d="M-24 6 C-26 -11 -15 -24 -2 -28" fill="none" stroke="url(#supGold${uid})" stroke-width="1.0"/>
      <!-- Arco direito -->
      <path d="M26 9 C29 -13 16 -27 0 -31 L-2 -25 C11 -22 21 -10 19 9 Z"
            fill="url(#supPlatD${uid})" stroke="#1a1345" stroke-width="1.2"/>
      <path d="M24 6 C26 -11 15 -24 2 -28" fill="none" stroke="#fff3a8" stroke-width="0.9" opacity="0.85"/>
      <!-- Arco central vertical -->
      <path d="M-3.4 9 C-4 -10 -2.6 -22 0 -31 C2.6 -22 4 -10 3.4 9 Z"
            fill="url(#supPlatL${uid})" stroke="#1a1345" stroke-width="1.2"/>
      <path d="M0 7 C-0.2 -10 0 -22 0 -30" fill="none" stroke="url(#supGold${uid})" stroke-width="1.0"/>
    </g>
    <!-- Pérolas dos arcos (tamanho legível em miniatura) -->
    <g fill="#ffffff" stroke="#1a1345" stroke-width="0.65">
      <circle cx="-22.5" cy="-7" r="1.7"/><circle cx="-14" cy="-20" r="1.7"/>
      <circle cx="22.5" cy="-7" r="1.7"/><circle cx="14" cy="-20" r="1.7"/>
    </g>

    <!-- Segunda fileira de pontas internas em ouro quente (cria contraste platina × ouro) -->
    <g fill="url(#supGold${uid})" stroke="#2d1900" stroke-width="1.0" stroke-linejoin="round">
      <path d="M-24 9 L-20.5 -7 L-15 8 Z"/>
      <path d="M-10 7 L-5.5 -12 L-1 7 Z"/>
      <path d="M1 7 L5.5 -12 L10 7 Z"/>
      <path d="M15 8 L20.5 -7 L24 9 Z"/>
    </g>

    <!-- Corpo frontal soberano de 5 pontas em PLATINA LUNAR (contorno externo firme) -->
    <path d="M-33 15 C-40 4 -43 -5 -41 -12 C-34 -10 -28 -2 -23 3 C-21 -8 -18 -17 -14.5 -23 C-10.5 -16 -7.5 -5 -5.8 2 C-4.2 -11 -2.2 -22 0 -27 C2.2 -22 4.2 -11 5.8 2 C7.5 -5 10.5 -16 14.5 -23 C18 -17 21 -8 23 3 C28 -2 34 -10 41 -12 C43 -5 40 4 33 15 Q0 21.8 -33 15 Z"
          fill="url(#supPlatL${uid})" stroke="#1a1345" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"/>

    <!-- Facetas sombreadas split-tone (efeito platina esculpida) -->
    <g fill="url(#supPlatD${uid})">
      <path d="M0 -27 C2.2 -22 4.2 -11 5.8 2 L4 12 L0 13 Z"/>
      <path d="M-14.5 -23 C-10.5 -16 -7.5 -5 -5.8 2 L-8 12 L-13.5 11.5 Z"/>
      <path d="M14.5 -23 C18 -17 21 -8 23 3 L19 12.2 L13.5 11.5 Z"/>
      <path d="M-41 -12 C-34 -10 -28 -2 -23 3 L-25 13 L-33 12 Z" opacity="0.58"/>
      <path d="M41 -12 C43 -5 40 4 33 15 L27 14 L29 1 Z"/>
    </g>

    <!-- Filetes de OURO QUENTE gravados sobre a platina -->
    <g fill="none" stroke="url(#supGold${uid})" stroke-width="1.15" stroke-linecap="round">
      <path d="M-36.5 -9 C-34 -1.5 -31 5 -28 10.5"/>
      <path d="M-14.5 -19 C-15.5 -10 -16 -2 -16 7"/>
      <path d="M0 -24 L0 12"/>
      <path d="M14.5 -19 C15.5 -10 16 -2 16 7"/>
      <path d="M36.5 -9 C34 -1.5 31 5 28 10.5"/>
    </g>

    <!-- Cinta basal imperial (platina + friso dourado duplo + pérolas) -->
    <path d="M-33 10.5 Q0 17.6 33 10.5 L31.2 19.2 Q0 26.0 -31.2 19.2 Z"
          fill="url(#supPlatD${uid})" stroke="#1a1345" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M-31.2 12.0 Q0 18.8 31.2 12.0" fill="none" stroke="url(#supGold${uid})" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M-30.2 17.8 Q0 24.4 30.2 17.8" fill="none" stroke="#e9fdff" stroke-width="0.95" stroke-linecap="round" opacity="0.85"/>
    <g fill="#fff8d6" stroke="#2d1900" stroke-width="0.55">
      <circle cx="-25.5" cy="14.9" r="1.5"/><circle cx="-19.8" cy="16.1" r="1.4"/>
      <circle cx="-8.8" cy="17.8" r="1.55"/><circle cx="8.8" cy="17.8" r="1.55"/>
      <circle cx="19.8" cy="16.1" r="1.4"/><circle cx="25.5" cy="14.9" r="1.5"/>
    </g>

    <!-- 4. Coração do Cosmos: engaste octogonal dourado + 8 micro-raios + cabochão de nebulosa -->
    <g transform="translate(0 7.6)">
      <!-- Halo geométrico radial de 8 raios curtos -->
      <g stroke="#ffe47a" stroke-width="1.15" stroke-linecap="round" opacity="0.88">
        <line x1="0" y1="-13.6" x2="0" y2="-10.8"/><line x1="0" y1="10.8" x2="0" y2="13.6"/>
        <line x1="-12.4" y1="0" x2="-9.8" y2="0"/><line x1="9.8" y1="0" x2="12.4" y2="0"/>
        <line x1="-8.8" y1="-8.8" x2="-7.0" y2="-7.0"/><line x1="7.0" y1="-7.0" x2="8.8" y2="-8.8"/>
        <line x1="-8.8" y1="8.8" x2="-7.0" y2="7.0"/><line x1="7.0" y1="7.0" x2="8.8" y2="8.8"/>
      </g>
      <!-- Moldura octogonal em ouro -->
      <polygon points="0,-11.4 8.6,-6.2 9.8,0 8.6,6.2 0,11.4 -8.6,6.2 -9.8,0 -8.6,-6.2"
               fill="url(#supGold${uid})" stroke="#1a1345" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Cabochão de nebulosa profunda -->
      <ellipse cx="0" cy="0" rx="6.6" ry="8.0" fill="url(#supNebGem${uid})" stroke="#1a1345" stroke-width="0.9"/>
      <!-- Brilho vivo interno -->
      <g class="sup-glint">
        <path d="M0 -5.4 Q0.9 -1.1 4.6 0 Q0.9 1.1 0 5.4 Q-0.9 1.1 -4.6 0 Q-0.9 -1.1 0 -5.4 Z" fill="#ffffff"/>
      </g>
    </g>

    <!-- Gemas laterais facetadas (ametistas em corte losango) -->
    <g transform="translate(-14.8 11.8)">
      <polygon points="0,-5.4 4.2,0 0,5.4 -4.2,0" fill="url(#supAme${uid})" stroke="#1a1345" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="0,-5.4 4.2,0 0,0" fill="#f5dcff" opacity="0.65"/>
      <circle cx="-1" cy="-1.4" r="1.0" fill="#ffffff"/>
    </g>
    <g transform="translate(14.8 11.8)">
      <polygon points="0,-5.4 4.2,0 0,5.4 -4.2,0" fill="url(#supAme${uid})" stroke="#1a1345" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="0,-5.4 4.2,0 0,0" fill="#f5dcff" opacity="0.65"/>
      <circle cx="-1" cy="-1.4" r="1.0" fill="#ffffff"/>
    </g>
    <!-- Opalas ciano externas -->
    <circle cx="-26.8" cy="9.6" r="2.6" fill="#7ef0ff" stroke="#1a1345" stroke-width="0.85"/>
    <circle cx="-27.5" cy="8.9" r="0.9" fill="#ffffff"/>
    <circle cx="26.8" cy="9.6" r="2.6" fill="#7ef0ff" stroke="#1a1345" stroke-width="0.85"/>
    <circle cx="26.1" cy="8.9" r="0.9" fill="#ffffff"/>

    <!-- 5. Ápice conectado: cálice dourado + Estrela Polar 8 pontas + auréola proporcionada -->
    <g transform="translate(0 -32)">
      <!-- Auréola dupla próxima e ancorada ao ápice -->
      <ellipse cx="0" cy="-6" rx="22" ry="4.4" fill="none" stroke="#e9fdff" stroke-width="1.35" opacity="0.92"/>
      <ellipse cx="0" cy="-6" rx="16.5" ry="2.7" fill="none" stroke="#ffe47a" stroke-width="0.95" opacity="0.82"/>
      <!-- Cálice/pedestal de engate no encontro dos arcos -->
      <path d="M-6 3.5 Q0 0 6 3.5 L4 -2 L-4 -2 Z" fill="url(#supGold${uid})" stroke="#1a1345" stroke-width="0.9" stroke-linejoin="round"/>
      <!-- Estrela Polar facetada de 8 pontas -->
      <g class="sup-star" transform="translate(0 -6)">
        <path d="M0 -8.5 L2.1 -2.1 L8.5 0 L2.1 2.1 L0 8.5 L-2.1 2.1 L-8.5 0 L-2.1 -2.1 Z"
              fill="#e9fdff" stroke="#1a1345" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M0 -5.2 L1.4 -1.4 L5.2 0 L1.4 1.4 L0 5.2 L-1.4 1.4 L-5.2 0 L-1.4 -1.4 Z"
              transform="rotate(45)" fill="#ffe47a" stroke="#1a1345" stroke-width="0.7" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="1.8" fill="#ffffff"/>
      </g>
    </g>

    <!-- Pérolas com colarinho dourado nas 4 pontas laterais -->
    ${[[-41,-12,2.8,'#a6f7ff'],[-14.5,-23,3.2,'#fff8cc'],[14.5,-23,3.2,'#fff8cc'],[41,-12,2.8,'#a6f7ff']].map(([px,py,r,c]) => `
      <g transform="translate(${px} ${py})">
        <ellipse cx="0" cy="${r*0.72}" rx="${r*0.92}" ry="${r*0.42}" fill="url(#supGold${uid})" stroke="#1a1345" stroke-width="0.65"/>
        <circle cx="0" cy="0" r="${r}" fill="${c}" stroke="#1a1345" stroke-width="0.8"/>
        <circle cx="${(-r*0.32).toFixed(2)}" cy="${(-r*0.32).toFixed(2)}" r="${(r*0.36).toFixed(2)}" fill="#ffffff"/>
      </g>`).join('')}
  </g>`;
  return { defs, group };
}

export function v36RefinarLinhas(svg, rar) {
  const scaleOut = rar === 'c' ? 0.56 : rar === 'l' ? 0.58 : rar === 'o' ? 0.62 : 0.66;
  return svg
    .replace(/stroke-width="([0-9.]+)"/g, (_, raw) => {
      const w = parseFloat(raw);
      if (w >= 9) return `stroke-width="${(w * 0.86).toFixed(2).replace(/\.00$/,'')}"`;
      if (w >= 6.5) return `stroke-width="${(w * 0.82).toFixed(2).replace(/\.00$/,'')}"`;
      if (w >= 4.2) return `stroke-width="${Math.max(1.55, w * 0.52).toFixed(2).replace(/\.00$/,'')}"`;
      if (w >= 2.2) return `stroke-width="${Math.max(1.15, w * scaleOut).toFixed(2).replace(/\.00$/,'')}"`;
      if (w >= 1.35) return `stroke-width="${Math.max(0.82, w * 0.78).toFixed(2).replace(/\.00$/,'')}"`;
      return `stroke-width="${Math.max(0.55, w * 0.88).toFixed(2).replace(/\.00$/,'')}"`;
    })
    .replace(/stroke="#4e2900"/g, rar === 'c' ? 'stroke="#3b2100"' : 'stroke="#4a2700"')
    .replace(/<path([^>]*stroke-linejoin="miter"[^>]*)>/g, '<path$1 stroke-linejoin="round">');
}
