// Medalhas V3.3 do professor, parte 5 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { DESENHOS, v32Elevar } from './parte-04.mjs';

export function v33Upgrade(id, ganha = true) {
  const isCosmica = id === 'dominadas_59';
  const uid = proximo();
  // Base V3.2 sem a camada extra de v32Elevar (pegamos DESENHOS[id](ganha) direto!)
  let svg = DESENHOS[id](ganha);
  // Altera viewBox para dar respiro amplo à coroa de 5 pontas, anel astrológico e asas cósmicas
  svg = svg.replace('viewBox="-8 -10 216 220"', isCosmica ? 'viewBox="-26 -24 252 252"' : 'viewBox="-16 -16 232 234"');
  if (isCosmica) {
    svg = svg.replace('cq-v3--l n-anim-l', 'cq-v3--c n-anim-c');
    svg = svg.replace(/stroke="#e9fdff" stroke-width="0\.9"/g, 'stroke="#a6f7ff" stroke-width="0.9"');
  }

  // ----- CAMADA 1: comum às 3 Lendárias + à Cósmica -----
  const c1Defs = `
    <radialGradient id="l33h${uid}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#8af2ff" stop-opacity="${isCosmica ? '0.42' : '0.36'}"/>
      <stop offset="0.48" stop-color="#ffe47a" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#b76dff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="c1OrbB${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe47a"/><stop offset="1" stop-color="#7ef0ff"/>
    </linearGradient>`;

  // 16 raios finos alternados (ouro / ciano)
  const rays16 = [...Array(16)].map((_, k) => {
    const a = (k * 22.5) * Math.PI / 180;
    const len = k % 2 ? 98 : 112;
    const x2 = (100 + len * Math.cos(a)).toFixed(1);
    const y2 = (100 + len * Math.sin(a)).toFixed(1);
    return `<line x1="100" y1="100" x2="${x2}" y2="${y2}" stroke="${k % 2 ? '#ffe47a' : '#8af2ff'}" stroke-width="${k % 2 ? '1' : '1.6'}" opacity="${k % 2 ? '0.24' : '0.36'}"/>`;
  }).join('');

  const halo1 = `<g class="l32-halo"><circle cx="100" cy="100" r="108" fill="url(#l33h${uid})"/>${rays16}</g>`;

  // Segunda órbita inclinada cruzada (fina) + 2 cometas com cauda curta
  const orbitaCruzadaTras = `<g class="n-orb" fill="none">
    <ellipse cx="100" cy="100" rx="103" ry="26" transform="rotate(15 100 100)" stroke="#ffe47a" stroke-width="1.2" opacity="0.58" stroke-dasharray="6 4"/>
  </g>`;

  const cometas = `<g>
    <!-- Cometa esquerdo (ciano) -->
    <g class="n-twinkle">
      <path d="M2 130 Q12 128 24 123" fill="none" stroke="#8af2ff" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
      <circle cx="2" cy="130" r="4.2" fill="#e9fdff" stroke="#1f174d" stroke-width="0.9"/>
      <circle cx="2" cy="130" r="1.9" fill="#68f0ff"/>
    </g>
    <!-- Cometa direito (ouro) -->
    <g class="n-twinkle">
      <path d="M198 70 Q188 72 176 77" fill="none" stroke="#ffe47a" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
      <circle cx="198" cy="70" r="4.2" fill="#fff8cc" stroke="#573000" stroke-width="0.9"/>
      <circle cx="198" cy="70" r="1.9" fill="#ffd94d"/>
    </g>
    <!-- Poeira estelar (4 pontos cintilantes independentes) -->
    <path class="n-twinkle" d="M18 148 L19.6 152 L23.6 153.6 L19.6 155.2 L18 159.2 L16.4 155.2 L12.4 153.6 L16.4 152 Z" fill="#8af2ff" stroke="#1f174d" stroke-width="0.65"/>
    <path class="n-twinkle" d="M180 28 L181.6 32 L185.6 33.6 L181.6 35.2 L180 39.2 L178.4 35.2 L174.4 33.6 L178.4 32 Z" fill="#fff8cc" stroke="#573000" stroke-width="0.65"/>
    <circle class="n-twinkle" cx="170" cy="158" r="2.2" fill="#ffe47a"/>
    <circle class="n-twinkle" cx="28" cy="48" r="2.0" fill="#a6f7ff"/>
  </g>`;

  // Fecho inferior lapidado (gema losangular ciano sob a faixa 3D)
  const gemaInf = `<g transform="translate(100 186)">
    <polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" fill="#68f0ff" stroke="#1f174d" stroke-width="1.15"/>
    <polygon points="0,-4 4,0 0,4 -4,0" fill="#e9fdff"/>
  </g>`;

  // Filete perolado extra na coroa base
  const coroaJoia = `<g transform="translate(100 21)">
    <circle cx="-12" cy="5" r="1.6" fill="#fff8cc"/><circle cx="-6" cy="5.6" r="1.6" fill="#fff8cc"/>
    <circle cx="0" cy="5.8" r="1.8" fill="#e9fdff"/><circle cx="6" cy="5.6" r="1.6" fill="#fff8cc"/><circle cx="12" cy="5" r="1.6" fill="#fff8cc"/>
  </g>`;

  // ----- CAMADA 2: EXCLUSIVA DA CÓSMICA (dominadas_59) -----
  let c2Defs = '', c2Back = '', c2Front = '';
  if (isCosmica) {
    c2Defs = `
      <radialGradient id="c2Neb1${uid}" cx=".34" cy=".36" r=".55">
        <stop offset="0" stop-color="#d46bff" stop-opacity="0.48"/>
        <stop offset="0.55" stop-color="#5e32d6" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#17143b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="c2Neb2${uid}" cx=".68" cy=".64" r=".52">
        <stop offset="0" stop-color="#5ef0ff" stop-opacity="0.42"/>
        <stop offset="0.6" stop-color="#1f5ce0" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#17143b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="c2WingL${uid}" x1="1" y1="0.5" x2="0" y2="0.5">
        <stop offset="0" stop-color="#ffe680"/><stop offset="0.55" stop-color="#7ef0ff" stop-opacity="0.85"/><stop offset="1" stop-color="#c978ff" stop-opacity="0.35"/>
      </linearGradient>
      <linearGradient id="c2WingR${uid}" x1="0" y1="0.5" x2="1" y2="0.5">
        <stop offset="0" stop-color="#ffe680"/><stop offset="0.55" stop-color="#7ef0ff" stop-opacity="0.85"/><stop offset="1" stop-color="#c978ff" stop-opacity="0.35"/>
      </linearGradient>`;

    // 1. Nebulosa galáctica multicolor + 2. Anel astrológico 12 marcas + 3. Asas celestiais facetadas
    const marcasZodiaco = [...Array(12)].map((_, k) => {
      const a = (k * 30 - 90) * Math.PI / 180;
      const x1 = (100 + 109 * Math.cos(a)).toFixed(1), y1 = (100 + 109 * Math.sin(a)).toFixed(1);
      const x2 = (100 + 115 * Math.cos(a)).toFixed(1), y2 = (100 + 115 * Math.sin(a)).toFixed(1);
      const cx = (100 + 118 * Math.cos(a)).toFixed(1), cy = (100 + 118 * Math.sin(a)).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffe680" stroke-width="1.2" opacity="0.8"/>
              <circle cx="${cx}" cy="${cy}" r="${k % 3 === 0 ? '2.5' : '1.4'}" fill="${k % 3 === 0 ? '#e9fdff' : '#ffe680'}" opacity="0.9"/>`;
    }).join('');

    c2Back = `
      <g class="c2-neb">
        <circle cx="84" cy="86" r="110" fill="url(#c2Neb1${uid})"/>
        <circle cx="118" cy="116" r="106" fill="url(#c2Neb2${uid})"/>
      </g>
      <g class="c2-ring">
        <circle cx="100" cy="100" r="112" fill="none" stroke="#ffe680" stroke-width="1.1" opacity="0.52"/>
        <circle cx="100" cy="100" r="107" fill="none" stroke="#8af2ff" stroke-width="0.9" opacity="0.45" stroke-dasharray="4 4"/>
        ${marcasZodiaco}
      </g>
      <!-- Asas celestiais facetadas (silhueta única Cósmica) -->
      <g stroke="#1f174d" stroke-width="1.1" stroke-linejoin="round" opacity="0.95">
        <path d="M22 92 L-14 68 L2 90 L-20 100 L6 106 L-8 126 L26 116 Z" fill="url(#c2WingL${uid})"/>
        <path d="M178 92 L214 68 L198 90 L220 100 L194 106 L208 126 L174 116 Z" fill="url(#c2WingR${uid})"/>
        <path d="M18 96 L-6 84 M16 104 L-10 102 M182 96 L206 84 M184 104 L210 102" stroke="#fff8cc" stroke-width="0.9" opacity="0.8"/>
      </g>`;

    // 4. Coroa Cósmica de 5 pontas + fina auréola curva acima
    c2Front = `
      <g transform="translate(100 -4)">
        <ellipse cx="0" cy="-12" rx="22" ry="4.5" fill="none" stroke="#e9fdff" stroke-width="1.5" opacity="0.85"/>
        <path d="M-28 18 L-34 -2 L-19 8 L-12 -10 L-4 4 L0 -18 L4 4 L12 -10 L19 8 L34 -2 L28 18 Z"
              fill="url(#c1OrbB${uid})" stroke="#1f174d" stroke-width="1.35" stroke-linejoin="round"/>
        <polygon points="0,-10 5,-1 0,6 -5,-1" fill="#e9fdff" stroke="#1f174d" stroke-width="0.8" class="n-twinkle"/>
        <circle cx="-13" cy="2" r="2.1" fill="#ff749b" class="n-twinkle-b"/>
        <circle cx="13" cy="2" r="2.1" fill="#ff749b" class="n-twinkle-b"/>
        <circle cx="-26" cy="5" r="1.6" fill="#fff8cc" class="n-twinkle"/>
        <circle cx="26" cy="5" r="1.6" fill="#fff8cc" class="n-twinkle"/>
      </g>
      <!-- Duas gemas estelares extras nas pontas da faixa -->
      <circle cx="48" cy="176" r="2.6" fill="#e9fdff" stroke="#1f174d" stroke-width="0.8" class="n-twinkle-b"/>
      <circle cx="152" cy="176" r="2.6" fill="#e9fdff" stroke="#1f174d" stroke-width="0.8" class="n-twinkle-b"/>`;
  }

  return svg
    .replace('</defs>', `${c1Defs}${c2Defs}</defs>${c2Back}${halo1}`)
    .replace('</svg>', `${coroaJoia}${cometas}${gemaInf}${c2Front}</svg>`);
}

export function v33CintilarIndividual(svg) {
  // Cada ponto cintilante (.n-twinkle ou .n-twinkle-b) recebe atraso e duração próprios
  const durs = [2.1, 2.7, 3.3, 2.4, 3.1, 2.9, 3.6, 2.2, 2.8, 3.4, 2.5, 3.2];
  let idx = 0;
  return svg.replace(/class="(n-twinkle(?:-b)?)"/g, (_, cls) => {
    const k = idx++;
    const delay = (-((k * 0.67) % 3.4)).toFixed(2);
    const dur = durs[k % durs.length].toFixed(1);
    return `class="${cls}" style="animation-delay:${delay}s;animation-duration:${dur}s"`;
  });
}

export function v33CosmicaRefinar(svg, uid) {
  // 1. Remover a coroa de 3 pontas da base, filete antigo, estrelas laterais antigas, asas laterais e cometas agrupados
  let out = svg
    .replace(/<g transform="translate\(100 18\)">[\s\S]*?<\/g>/, '')
    .replace(/<g transform="translate\(100 21\)">[\s\S]*?<\/g>/, '')
    .replace(/<g>\s*<path class="n-twinkle"[\s\S]*?<\/g>/, '')
    .replace(/<!-- Asas celestiais facetadas \(silhueta única Cósmica\) -->[\s\S]*?<\/g>/, '')
    .replace(/<linearGradient id="c2Wing[LR]\d+"[\s\S]*?<\/linearGradient>\s*/g, '')
    // Suavizar linhas retas internas da constelação dentro do escudo
    .replace(
      /<path d="M58 66 L76 54 L94 64 L124 54 L142 74 L132 108 L108 124 L72 118 L56 96 Z"[^>]*\/>/,
      '<path d="M58 68 Q75 50 96 62 T132 58 Q148 76 132 106 Q110 128 74 118 Q50 98 58 68 Z" fill="none" stroke="#7ef0ff" stroke-width="1.3" stroke-linecap="round" opacity="0.68"/>'
    )
    // Substituir coroa de 5 pontas antiga pela versão curva suave
    .replace(
      /<g transform="translate\(100 -4\)">[\s\S]*?<circle cx="152" cy="176"[^>]*\/>/,
      `<g transform="translate(100 10)">
        <ellipse cx="0" cy="-16" rx="26" ry="5.2" fill="none" stroke="#e9fdff" stroke-width="1.4" opacity="0.88"/>
        <ellipse cx="0" cy="-16" rx="21" ry="3.2" fill="none" stroke="#ffe47a" stroke-width="0.8" opacity="0.65"/>
        <path d="M-26 16 C-30 6 -33 -2 -32 -7 C-27 -6 -22 0 -17 4 C-16 -4 -14 -12 -11 -15 C-8 -11 -6 -3 -4 2 C-3 -8 -2 -18 0 -22 C2 -18 3 -8 4 2 C6 -3 8 -11 11 -15 C14 -12 16 -4 17 4 C22 0 27 -6 32 -7 C33 -2 30 6 26 16 Q0 21 -26 16 Z"
              fill="url(#c5Crown${uid})" stroke="#1f174d" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M-24 12.5 Q0 17.2 24 12.5" fill="none" stroke="#fff8cc" stroke-width="1.4" stroke-linecap="round" opacity="0.88"/>
        <circle cx="-32" cy="-7" r="2.2" fill="#e9fdff" stroke="#1f174d" stroke-width="0.7"/>
        <circle cx="-11" cy="-15" r="2.5" fill="#fff8cc" stroke="#1f174d" stroke-width="0.7"/>
        <circle cx="0" cy="-22" r="3.1" fill="#e9fdff" stroke="#1f174d" stroke-width="0.75"/>
        <circle cx="11" cy="-15" r="2.5" fill="#fff8cc" stroke="#1f174d" stroke-width="0.7"/>
        <circle cx="32" cy="-7" r="2.2" fill="#e9fdff" stroke="#1f174d" stroke-width="0.7"/>
        <path d="M0 -8 C2.6 -3 4 -0.5 0 4.5 C-4 -0.5 -2.6 -3 0 -8 Z" fill="#68f0ff" stroke="#1f174d" stroke-width="0.8"/>
        <circle cx="-12" cy="5.5" r="2.2" fill="#ff749b" stroke="#1f174d" stroke-width="0.7"/>
        <circle cx="12" cy="5.5" r="2.2" fill="#ff749b" stroke="#1f174d" stroke-width="0.7"/>
        <circle cx="-21" cy="7.5" r="1.7" fill="#fff8cc" stroke="#1f174d" stroke-width="0.6"/>
        <circle cx="21" cy="7.5" r="1.7" fill="#fff8cc" stroke="#1f174d" stroke-width="0.6"/>
      </g>`
    )
    .replace(/<!-- Cometa esquerdo \(ciano\) -->[\s\S]*?<circle class="n-twinkle"[^>]*cx="28"[^>]*\/>/, '');

  const crownDef = `<linearGradient id="c5Crown${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8cc"/><stop offset="0.48" stop-color="#ffe066"/><stop offset="1" stop-color="#7ef0ff"/></linearGradient>`;
  out = out.replace('</defs>', crownDef + '</defs>');

  // Limpar quaisquer classes de twinkle antigas remanescentes na Cósmica
  out = out.replace(/\s*class="n-twinkle(?:-b)?"/g, '');

  // 2. 20 pontos cintilantes coordenados (<g transform> externo + <g class="c-tw"> interno!)
  const pts20 = [
    [100, -14, 'forte', '#e9fdff'], [16, 46, 'medio', '#ffe680'], [186, 52, 'forte', '#8af2ff'], [22, 146, 'fraco', '#fff8cc'],
    [176, 142, 'medio', '#e9fdff'], [-8, 92, 'medio', '#8af2ff'], [208, 92, 'forte', '#fff8cc'], [68, 22, 'fraco', '#e9fdff'],
    [134, 24, 'medio', '#ff9ec2'], [48, 174, 'forte', '#ffe680'], [152, 174, 'medio', '#8af2ff'], [82, 198, 'fraco', '#e9fdff'],
    [122, 194, 'fraco', '#ffe680'], [-12, 64, 'fraco', '#c99eff'], [212, 64, 'medio', '#c99eff'], [12, 122, 'forte', '#fff8cc'],
    [192, 120, 'fraco', '#8af2ff'], [54, 4, 'medio', '#8af2ff'], [146, 6, 'forte', '#ffe680'], [100, 186, 'medio', '#e9fdff']
  ];
  const ordemSlots = [0, 9, 2, 15, 18, 4, 1, 10, 6, 13, 19, 3, 8, 16, 11, 5, 14, 7, 17, 12];
  const sparkles20 = pts20.map(([x, y, forca, cor], idx) => {
    const slot = ordemSlots[idx];
    const delay = (-slot * 0.6).toFixed(2);
    const cls = forca === 'forte' ? 'c-tw c-tw--forte' : forca === 'medio' ? 'c-tw c-tw--medio' : 'c-tw c-tw--fraco';
    if (forca === 'forte') {
      return `<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-delay:${delay}s"><circle cx="0" cy="0" r="8.5" fill="${cor}" opacity="0.34"/><path d="M0 -8 Q1.2 -1.6 8 0 Q1.2 1.6 0 8 Q-1.2 1.6 -8 0 Q-1.2 -1.6 0 -8 Z" fill="${cor}" stroke="#1f174d" stroke-width="0.55"/><circle cx="0" cy="0" r="2" fill="#ffffff"/></g></g>`;
    }
    if (forca === 'medio') {
      return `<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-delay:${delay}s"><circle cx="0" cy="0" r="5.5" fill="${cor}" opacity="0.30"/><path d="M0 -5.2 Q0.9 -1.0 5.2 0 Q0.9 1.0 0 5.2 Q-0.9 1.0 -5.2 0 Q-0.9 -1.0 0 -5.2 Z" fill="${cor}"/><circle cx="0" cy="0" r="1.2" fill="#ffffff"/></g></g>`;
    }
    return `<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-delay:${delay}s"><circle cx="0" cy="0" r="3.8" fill="${cor}" opacity="0.32"/><circle cx="0" cy="0" r="1.8" fill="#ffffff"/></g></g>`;
  }).join('');

  out = out.replace('</svg>', `<g class="c-tw-layer">${sparkles20}</g></svg>`);
  out = out.replace(/viewBox="[^"]*"/, 'viewBox="-34 -34 268 268"');
  return out;
}
