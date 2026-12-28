// Medalhas V3.3 do professor, parte 13 de 13. Dividido do arquivo original por tamanho; o desenho não mudou.
import { proximo } from './contador.mjs';
import { DESENHOS, raridadeDaConquista, v32Elevar, v33SemOrbita } from './parte-04.mjs';
import { v33Upgrade, v33CintilarIndividual, v33CosmicaRefinar } from './parte-05.mjs';
import { v35CoroaLendaria, coroaCosmicaSuprema, v36RefinarLinhas } from './parte-06.mjs';
import { v37AplicarFita } from './parte-07.mjs';
import { v38AplicarFogueira, v38AplicarAlvo, v38AplicarBussola } from './parte-08.mjs';
import { v38AplicarCaderno, v38AplicarCalendario, v38AplicarGaleria } from './parte-09.mjs';
import { v38AplicarColunas, v38AplicarCronometro, v38AplicarEstante } from './parte-10.mjs';
import { v38AplicarDominadas, v38AplicarLivro, v38AplicarMedalha, v38AplicarCincoSelos, v38AplicarCincoMundos } from './parte-11.mjs';
import { v38AplicarMenteDificil, v38AplicarPrancheta, v38AplicarProvas, v38AplicarRaio } from './parte-12.mjs';

export function v38AplicarVirouOJogo(svg, id) {
  if (id !== 'virou_o_jogo') return svg;
  const uid = proximo();
  const defs = `
      <linearGradient id="vjAr${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fffdf9"/><stop offset="0.55" stop-color="#ffe7ee"/><stop offset="1" stop-color="#efc0ce"/>
      </linearGradient>
      <linearGradient id="vjSt${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffbe0"/><stop offset="0.5" stop-color="#ffd24d"/><stop offset="1" stop-color="#b56712"/>
      </linearGradient>`;
  const body = `<!-- Seta circular A revisada + Estrela B (V3.3 V2-A) -->
    <g>
      <circle cx="100" cy="94" r="37" fill="none" stroke="#ffd2e0" stroke-width="0.85" stroke-dasharray="3.5 5" opacity="0.38"/>
      <g opacity="0.38" transform="translate(1.8 2.6)">
        <path d="M67.33 76.63 A37 37 0 1 1 70.07 115.75" fill="none" stroke="#3b071a" stroke-width="11.2" stroke-linecap="round"/>
        <path d="M62.30 121.39 L63.92 102.18 L77.83 110.11 Z" fill="#3b071a" stroke="#3b071a" stroke-width="1.4" stroke-linejoin="round"/>
      </g>
      <path d="M67.33 76.63 A37 37 0 1 1 70.07 115.75" fill="none" stroke="#47200b" stroke-width="11.4" stroke-linecap="round"/>
      <path d="M67.33 76.63 A37 37 0 1 1 70.07 115.75" fill="none" stroke="url(#vjAr${uid})" stroke-width="8.2" stroke-linecap="round"/>
      <path d="M70.73 69.44 A38.20 38.20 0 1 1 77.54 124.91" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>
      <path d="M62.30 121.39 L63.92 102.18 L77.83 110.11 Z" fill="url(#vjAr${uid})" stroke="#47200b" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M70.07 115.75 L63.92 102.18 L77.83 110.11 Z" fill="#e6adc0" opacity="0.55"/>
      <g transform="translate(100 94)">
        <polygon points="0,-20 5,-5 20,0 5,5 0,20 -5,5 -20,0 -5,-5" transform="rotate(45)" fill="#e3a25d" stroke="#47200b" stroke-width="1.15" stroke-linejoin="round"/>
        <polygon points="0,-25 6,-6 25,0 6,6 0,25 -6,6 -25,0 -6,-6" fill="url(#vjSt${uid})" stroke="#47200b" stroke-width="1.35" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="6" fill="#ff547d" stroke="#47200b" stroke-width="1.1"/>
        <circle cx="-1.5" cy="-1.5" r="2" fill="#ffd9e2"/>
      </g>
      <circle cx="67" cy="79" r="1.7" fill="#fff8d6" opacity="0.85"/>
    </g>`;
  const re = /<!-- Seta circular espessa 3D \+ estrela facetada -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}

export function v38AplicarVirada10(svg, id) {
  if (id !== 'virada_10') return svg;
  const uid = proximo();
  const defs = `
      <linearGradient id="v10bT${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#d2def5"/><stop offset="1" stop-color="#7c92bd"/>
      </linearGradient>
      <linearGradient id="v10bB${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff8d6"/><stop offset="0.5" stop-color="#ffd24d"/><stop offset="1" stop-color="#b56b16"/>
      </linearGradient>
      <radialGradient id="v10bM${uid}" cx=".4" cy=".32" r=".72">
        <stop offset="0" stop-color="#a8204c"/><stop offset="1" stop-color="#3f061a"/>
      </radialGradient>`;
  const body = `<!-- Setas helicoidais prata heráldica (V3.3 Opção B) -->
    <g>
      <circle cx="100" cy="96" r="40" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.32"/>
      <path d="M60.61 89.05 A40 40 0 0 1 127.79 67.23" fill="none" stroke="#36466b" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M60.61 89.05 A40 40 0 0 1 127.79 67.23" fill="none" stroke="url(#v10bT${uid})" stroke-width="7.4" stroke-linecap="round"/>
      <path d="M133.90 60.90 L135.97 78.50 L121.67 73.56 Z" fill="url(#v10bT${uid})" stroke="#36466b" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M127.79 67.23 L135.97 78.50 L121.67 73.56 Z" fill="#6e82ab" opacity="0.45"/>
      <path d="M139.39 102.95 A40 40 0 0 1 72.21 124.77" fill="none" stroke="#36466b" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M139.39 102.95 A40 40 0 0 1 72.21 124.77" fill="none" stroke="url(#v10bB${uid})" stroke-width="7.4" stroke-linecap="round"/>
      <path d="M66.10 131.10 L64.03 113.50 L78.33 118.44 Z" fill="url(#v10bB${uid})" stroke="#36466b" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M72.21 124.77 L64.03 113.50 L78.33 118.44 Z" fill="#b56b16" opacity="0.4"/>
      <circle cx="100" cy="96" r="29" fill="url(#v10bT${uid})" stroke="#36466b" stroke-width="1.5"/>
      <circle cx="100" cy="96" r="24.5" fill="url(#v10bM${uid})" stroke="#36466b" stroke-width="1.15"/>
      <circle cx="100" cy="96" r="21.5" fill="none" stroke="#ffe066" stroke-width="1.05" opacity="0.9"/>
      <circle cx="100" cy="69" r="1.4" fill="#fff" stroke="#36466b" stroke-width="0.55"/>
      <circle cx="100" cy="123" r="1.4" fill="#fff" stroke="#36466b" stroke-width="0.55"/>
      <circle cx="73" cy="96" r="1.4" fill="#fff" stroke="#36466b" stroke-width="0.55"/>
      <circle cx="127" cy="96" r="1.4" fill="#fff" stroke="#36466b" stroke-width="0.55"/>
      <text x="100" y="105.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="25.5" font-weight="700" fill="#fff9e8">10</text>
    </g>`;
  const re = /<!-- Setas helicoidais 3D entrelaçadas abraçando medalhão 10 -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}

export function v38AplicarVoltaPorCima(svg, id) {
  if (id !== 'volta_por_cima') return svg;
  const uid = proximo();
  const defs = `
      <linearGradient id="vpbSun${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffbe0"/><stop offset="0.55" stop-color="#ffd24d"/><stop offset="1" stop-color="#d47817"/>
      </linearGradient>
      <linearGradient id="vpbBr${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f8cfa0"/><stop offset="0.5" stop-color="#c4783b"/><stop offset="1" stop-color="#693110"/>
      </linearGradient>`;
  const body = `<!-- Amanhecer heráldico com Sol elevado (V3.3 Opção B) -->
    <g>
      <g stroke="#ffe066" stroke-width="1.6" stroke-linecap="round">
        <line x1="100" y1="42" x2="100" y2="56"/>
        <line x1="76" y1="49" x2="84" y2="62"/>
        <line x1="124" y1="49" x2="116" y2="62"/>
        <line x1="60" y1="68" x2="71" y2="76"/>
        <line x1="140" y1="68" x2="129" y2="76"/>
      </g>
      <g fill="#f5c998" opacity="0.82">
        <circle cx="87" cy="45" r="1.55"/><circle cx="113" cy="45" r="1.55"/>
        <circle cx="65" cy="57" r="1.55"/><circle cx="135" cy="57" r="1.55"/>
      </g>
      <path d="M68 100 A32 32 0 0 1 132 100 V118 H68 Z" fill="url(#vpbSun${uid})" stroke="#47200b" stroke-width="1.5"/>
      <path d="M80 100 A20 20 0 0 1 120 100 Z" fill="#fff9db" opacity="0.72"/>
      <polygon points="44,129 70,92 96,129" fill="#9c224d" stroke="#47200b" stroke-width="1.35" stroke-linejoin="round"/>
      <polygon points="70,92 70,129 96,129" fill="#630f2e" opacity="0.55"/>
      <polygon points="70,92 77,102 70,104 63,102" fill="#fff0f5"/>
      <polygon points="104,129 130,92 156,129" fill="#9c224d" stroke="#47200b" stroke-width="1.35" stroke-linejoin="round"/>
      <polygon points="130,92 130,129 156,129" fill="#630f2e" opacity="0.55"/>
      <polygon points="130,92 137,102 130,104 123,102" fill="#fff0f5"/>
      <polygon points="62,129 100,76 138,129" fill="#cc2f64" stroke="#47200b" stroke-width="1.45" stroke-linejoin="round"/>
      <polygon points="100,76 100,129 138,129" fill="#701336" opacity="0.45"/>
      <polygon points="100,76 111,92 100,96 89,92" fill="#fffdf8"/>
      <path d="M44 129 H156 L151 139 H49 Z" fill="url(#vpbBr${uid})" stroke="#47200b" stroke-width="1.3" stroke-linejoin="round"/>
      <line x1="50" y1="132" x2="150" y2="132" stroke="#fae0c2" stroke-width="0.9" opacity="0.82"/>
    </g>`;
  const re = /<!-- Raios solares \+ sol nascente \+ picos em 3 camadas -->[\s\S]*?(?=<g class="v37-fita">)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}

export function v38PararCristalStreak60(svg, id) {
  if (id !== 'streak_60') return svg;
  return svg.replace(
    /(<polygon points="100,129 109,137 100,145 91,137"[^>]*?)\s+class="n-twinkle"(?:\s+style="[^"]*")?/,
    '$1'
  );
}

export function v38AplicarQuestoes1000(svg, id) {
  if (id !== 'questoes_1000') return svg;
  const uid = proximo();
  const defs = `
      <linearGradient id="q1kbGd${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fffbe0"/><stop offset="0.48" stop-color="#ffd24d"/><stop offset="1" stop-color="#b56712"/>
      </linearGradient>
      <linearGradient id="q1kbPt${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#d2def5"/><stop offset="1" stop-color="#7693c9"/>
      </linearGradient>
      <linearGradient id="q1kbHd${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#58e096"/><stop offset="1" stop-color="#147a44"/>
      </linearGradient>`;
  const body = `<!-- Edição Suprema 1000 heráldica (V3.3 Opção B) -->
    <g>
      <rect x="74" y="38" width="76" height="88" rx="10" fill="url(#q1kbPt${uid})" stroke="#1f174d" stroke-width="1.35"/>
      <rect x="62" y="48" width="76" height="88" rx="10" fill="url(#q1kbGd${uid})" stroke="#1f174d" stroke-width="1.45"/>
      <rect x="48" y="58" width="80" height="88" rx="10" fill="url(#q1kbGd${uid})" stroke="#1f174d" stroke-width="1.55"/>
      <rect x="53" y="63" width="70" height="78" rx="6" fill="#fffdf8" stroke="#1f174d" stroke-width="1.15"/>
      <path d="M53 69 Q53 63 59 63 H117 Q123 63 123 69 V79 H53 Z" fill="url(#q1kbHd${uid})" stroke="#1f174d" stroke-width="1.15" stroke-linejoin="round"/>
      <circle cx="60" cy="71" r="1.8" fill="#fffbe0" stroke="#1f174d" stroke-width="0.65"/>
      <circle cx="116" cy="71" r="1.8" fill="#fffbe0" stroke="#1f174d" stroke-width="0.65"/>
      <line x1="62" y1="90" x2="114" y2="90" stroke="#8ea1c9" stroke-width="2.0" stroke-linecap="round"/>
      <line x1="62" y1="100" x2="104" y2="100" stroke="#b3c2df" stroke-width="2.0" stroke-linecap="round"/>
      <rect x="56" y="111" width="64" height="24" rx="5.5" fill="url(#q1kbGd${uid})" stroke="#1f174d" stroke-width="1.1"/>
      <rect x="58.5" y="113.5" width="59" height="19" rx="3.8" fill="#fffdf6" stroke="#8a6217" stroke-width="0.65"/>
      <text x="88" y="129.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="18.5" font-weight="700" fill="#18274a">1000</text>
      <circle cx="129" cy="117" r="17.5" fill="url(#q1kbHd${uid})" stroke="#1f174d" stroke-width="1.45"/>
      <circle cx="129" cy="117" r="13.5" fill="none" stroke="#ffe066" stroke-width="1.15"/>
      <path d="M122 117 L127 122 L136.5 111.5" fill="none" stroke="#fffdf5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  const re = /<!-- Pilha tripla triunfal \+ selo dourado -->[\s\S]*?(?=<g clip-path="url\(#v3c)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}

export function v38AplicarDominadas59(svg, id) {
  if (id !== 'dominadas_59') return svg;
  const uid = proximo();
  const defs = `
      <radialGradient id="ec3Dome${uid}" cx=".36" cy=".28" r=".72">
        <stop offset="0" stop-color="#5d44c9"/><stop offset="0.38" stop-color="#27227a"/>
        <stop offset="0.78" stop-color="#111042"/><stop offset="1" stop-color="#05051f"/>
      </radialGradient>
      <radialGradient id="ec3Glow${uid}" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff4b8" stop-opacity="0.5"/><stop offset="0.45" stop-color="#7ef0ff" stop-opacity="0.2"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ec3Rim${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fffbe0"/><stop offset="0.35" stop-color="#ffd24d"/><stop offset="0.7" stop-color="#b56b16"/><stop offset="1" stop-color="#fff0a6"/>
      </linearGradient>
      <linearGradient id="ec3Spec${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.42"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="ec3O1${uid}" cx=".32" cy=".28" r=".72">
        <stop offset="0" stop-color="#ffe0ea"/><stop offset="0.28" stop-color="#ff5e8a"/><stop offset="0.72" stop-color="#b81648"/><stop offset="1" stop-color="#4d061c"/>
      </radialGradient>
      <radialGradient id="ec3O2${uid}" cx=".32" cy=".28" r=".72">
        <stop offset="0" stop-color="#fffbe0"/><stop offset="0.28" stop-color="#ffd645"/><stop offset="0.72" stop-color="#c47210"/><stop offset="1" stop-color="#572b02"/>
      </radialGradient>
      <radialGradient id="ec3O3${uid}" cx=".32" cy=".28" r=".72">
        <stop offset="0" stop-color="#dcffeb"/><stop offset="0.28" stop-color="#4de896"/><stop offset="0.72" stop-color="#148049"/><stop offset="1" stop-color="#05331d"/>
      </radialGradient>
      <radialGradient id="ec3O4${uid}" cx=".32" cy=".28" r=".72">
        <stop offset="0" stop-color="#e3faff"/><stop offset="0.28" stop-color="#5ecbff"/><stop offset="0.72" stop-color="#166db8"/><stop offset="1" stop-color="#072b54"/>
      </radialGradient>
      <radialGradient id="ec3O5${uid}" cx=".32" cy=".28" r=".72">
        <stop offset="0" stop-color="#f6e3ff"/><stop offset="0.28" stop-color="#cc80ff"/><stop offset="0.72" stop-color="#7629b8"/><stop offset="1" stop-color="#2c0b4f"/>
      </radialGradient>
      <radialGradient id="ec3Core${uid}" cx=".35" cy=".32" r=".7">
        <stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#fff0a6"/><stop offset="1" stop-color="#cc7e14"/>
      </radialGradient>`;
  const body = `<!-- Eclíptica 3D Real com oclusão atrás/frente e perspectiva (V3.3 Final) -->
    <g>
      <circle cx="100" cy="92" r="53.5" fill="#110f3b"/>
      <circle cx="100" cy="92" r="52" fill="url(#ec3Dome${uid})" stroke="url(#ec3Rim${uid})" stroke-width="2.6"/>
      <circle cx="100" cy="92" r="50.4" fill="none" stroke="#070724" stroke-width="1.2" opacity="0.72"/>
      <circle cx="100" cy="92" r="30" fill="url(#ec3Glow${uid})"/>
      <g transform="translate(100 94) rotate(-8)">
        <path d="M -46 0 A 46 15.64 0 0 1 46 0" fill="none" stroke="#e0b3ff" stroke-width="0.82" opacity="0.40"/><path d="M -39.5 0 A 39.5 13.43 0 0 1 39.5 0" fill="none" stroke="#9ee0ff" stroke-width="0.82" opacity="0.40"/><path d="M -33 0 A 33 11.22 0 0 1 33 0" fill="none" stroke="#8df5ba" stroke-width="0.82" opacity="0.40"/><path d="M -26.5 0 A 26.5 9.01 0 0 1 26.5 0" fill="none" stroke="#ffe885" stroke-width="0.82" opacity="0.40"/><path d="M -20 0 A 20 6.80 0 0 1 20 0" fill="none" stroke="#ff8cab" stroke-width="0.82" opacity="0.40"/>
        <g><g opacity="0"><animate attributeName="opacity" dur="18.5s" repeatCount="indefinite" begin="-15.72s" values="0;0;0.88;0.88;0" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="18.5s" repeatCount="indefinite" begin="-15.72s" values="0.98;0.98;0.70;0.98;0.98" keyTimes="0;0.5;0.75;1;1" additive="replace"/><circle cx="0" cy="0" r="3.25" fill="url(#ec3O5${uid})" stroke="#140f36" stroke-width="0.65"/><circle cx="-1.04" cy="-1.10" r="0.91" fill="#fff" opacity="0.72"/></g></g><animateMotion dur="18.5s" repeatCount="indefinite" begin="-15.72s" path="M 46 0 A 46 15.64 0 1 1 -46 0 A 46 15.64 0 1 1 46 0"/></g><g><g opacity="0"><animate attributeName="opacity" dur="14.0s" repeatCount="indefinite" begin="-9.24s" values="0;0;0.88;0.88;0" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="14.0s" repeatCount="indefinite" begin="-9.24s" values="0.98;0.98;0.70;0.98;0.98" keyTimes="0;0.5;0.75;1;1" additive="replace"/><circle cx="0" cy="0" r="3.1" fill="url(#ec3O4${uid})" stroke="#140f36" stroke-width="0.65"/><circle cx="-0.99" cy="-1.05" r="0.87" fill="#fff" opacity="0.72"/></g></g><animateMotion dur="14.0s" repeatCount="indefinite" begin="-9.24s" path="M 39.5 0 A 39.5 13.43 0 1 1 -39.5 0 A 39.5 13.43 0 1 1 39.5 0"/></g><g><g opacity="0"><animate attributeName="opacity" dur="10.5s" repeatCount="indefinite" begin="-4.62s" values="0;0;0.88;0.88;0" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="10.5s" repeatCount="indefinite" begin="-4.62s" values="0.98;0.98;0.70;0.98;0.98" keyTimes="0;0.5;0.75;1;1" additive="replace"/><circle cx="0" cy="0" r="2.95" fill="url(#ec3O3${uid})" stroke="#140f36" stroke-width="0.65"/><circle cx="-0.94" cy="-1.00" r="0.83" fill="#fff" opacity="0.72"/></g></g><animateMotion dur="10.5s" repeatCount="indefinite" begin="-4.62s" path="M 33 0 A 33 11.22 0 1 1 -33 0 A 33 11.22 0 1 1 33 0"/></g><g><g opacity="0"><animate attributeName="opacity" dur="7.5s" repeatCount="indefinite" begin="-1.65s" values="0;0;0.88;0.88;0" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="7.5s" repeatCount="indefinite" begin="-1.65s" values="0.98;0.98;0.70;0.98;0.98" keyTimes="0;0.5;0.75;1;1" additive="replace"/><circle cx="0" cy="0" r="2.75" fill="url(#ec3O2${uid})" stroke="#140f36" stroke-width="0.65"/><circle cx="-0.88" cy="-0.94" r="0.77" fill="#fff" opacity="0.72"/></g></g><animateMotion dur="7.5s" repeatCount="indefinite" begin="-1.65s" path="M 26.5 0 A 26.5 9.01 0 1 1 -26.5 0 A 26.5 9.01 0 1 1 26.5 0"/></g><g><g opacity="0"><animate attributeName="opacity" dur="5.0s" repeatCount="indefinite" begin="-0.00s" values="0;0;0.88;0.88;0" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="5.0s" repeatCount="indefinite" begin="-0.00s" values="0.98;0.98;0.70;0.98;0.98" keyTimes="0;0.5;0.75;1;1" additive="replace"/><circle cx="0" cy="0" r="2.55" fill="url(#ec3O1${uid})" stroke="#140f36" stroke-width="0.65"/><circle cx="-0.82" cy="-0.87" r="0.71" fill="#fff" opacity="0.72"/></g></g><animateMotion dur="5.0s" repeatCount="indefinite" begin="-0.00s" path="M 20 0 A 20 6.80 0 1 1 -20 0 A 20 6.80 0 1 1 20 0"/></g>
      </g>
      <g transform="translate(100 92)">
        <g class="cosmo-star-pulse"><g transform="scale(1.04)"><polygon points="0,0 3.7,1.6 10.3,10.3" fill="#c8fcff" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 10.3,10.3 1.6,3.7" fill="#3fa3c4" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 -1.6,3.7 -10.3,10.3" fill="#c8fcff" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 -10.3,10.3 -3.7,1.6" fill="#3fa3c4" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 -3.7,-1.6 -10.3,-10.3" fill="#c8fcff" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 -10.3,-10.3 -1.6,-3.7" fill="#3fa3c4" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 1.6,-3.7 10.3,-10.3" fill="#c8fcff" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 10.3,-10.3 3.7,-1.6" fill="#3fa3c4" stroke="#1a1345" stroke-width="0.55" stroke-linejoin="round"/><polygon points="0,0 4.1,-1.5 18.5,0.0" fill="#fff7cc" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 18.5,0.0 4.1,1.5" fill="#d4891a" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 1.5,4.1 0.0,18.5" fill="#fff7cc" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 0.0,18.5 -1.5,4.1" fill="#d4891a" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 -4.1,1.5 -18.5,0.0" fill="#fff7cc" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 -18.5,0.0 -4.1,-1.5" fill="#d4891a" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 -1.5,-4.1 -0.0,-18.5" fill="#fff7cc" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><polygon points="0,0 -0.0,-18.5 1.5,-4.1" fill="#d4891a" stroke="#1a1345" stroke-width="0.65" stroke-linejoin="round"/><circle cx="0" cy="0" r="4.5" fill="url(#ec3Core${uid})" stroke="#1a1345" stroke-width="0.75"/><circle cx="-1.3" cy="-1.3" r="1.4" fill="#ffffff" opacity="0.9"/></g></g>
      </g>
      <g transform="translate(100 94) rotate(-8)">
        <path d="M 20 0 A 20 6.80 0 0 1 -20 0" fill="none" stroke="#060521" stroke-width="1.5" opacity="0.45"/><path d="M 20 0 A 20 6.80 0 0 1 -20 0" fill="none" stroke="#ff8cab" stroke-width="1.0" opacity="0.82"/><path d="M 26.5 0 A 26.5 9.01 0 0 1 -26.5 0" fill="none" stroke="#060521" stroke-width="1.5" opacity="0.45"/><path d="M 26.5 0 A 26.5 9.01 0 0 1 -26.5 0" fill="none" stroke="#ffe885" stroke-width="1.0" opacity="0.82"/><path d="M 33 0 A 33 11.22 0 0 1 -33 0" fill="none" stroke="#060521" stroke-width="1.5" opacity="0.45"/><path d="M 33 0 A 33 11.22 0 0 1 -33 0" fill="none" stroke="#8df5ba" stroke-width="1.0" opacity="0.82"/><path d="M 39.5 0 A 39.5 13.43 0 0 1 -39.5 0" fill="none" stroke="#060521" stroke-width="1.5" opacity="0.45"/><path d="M 39.5 0 A 39.5 13.43 0 0 1 -39.5 0" fill="none" stroke="#9ee0ff" stroke-width="1.0" opacity="0.82"/><path d="M 46 0 A 46 15.64 0 0 1 -46 0" fill="none" stroke="#060521" stroke-width="1.5" opacity="0.45"/><path d="M 46 0 A 46 15.64 0 0 1 -46 0" fill="none" stroke="#e0b3ff" stroke-width="1.0" opacity="0.82"/>
        <g><g opacity="1"><animate attributeName="opacity" dur="5.0s" repeatCount="indefinite" begin="-0.00s" values="1;1;0;0;1" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="5.0s" repeatCount="indefinite" begin="-0.00s" values="0.98;1.20;0.98;0.98;0.98" keyTimes="0;0.25;0.5;1;1" additive="replace"/><circle cx="0.5" cy="0.8" r="2.55" fill="#05051f" opacity="0.48"/><circle cx="0" cy="0" r="2.55" fill="url(#ec3O1${uid})" stroke="#140f36" stroke-width="0.7"/><ellipse cx="-0.76" cy="-0.84" rx="0.87" ry="0.59" transform="rotate(-25)" fill="#fff" opacity="0.95"/></g></g><animateMotion dur="5.0s" repeatCount="indefinite" begin="-0.00s" path="M 20 0 A 20 6.80 0 1 1 -20 0 A 20 6.80 0 1 1 20 0"/></g><g><g opacity="1"><animate attributeName="opacity" dur="7.5s" repeatCount="indefinite" begin="-1.65s" values="1;1;0;0;1" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="7.5s" repeatCount="indefinite" begin="-1.65s" values="0.98;1.20;0.98;0.98;0.98" keyTimes="0;0.25;0.5;1;1" additive="replace"/><circle cx="0.5" cy="0.8" r="2.75" fill="#05051f" opacity="0.48"/><circle cx="0" cy="0" r="2.75" fill="url(#ec3O2${uid})" stroke="#140f36" stroke-width="0.7"/><ellipse cx="-0.82" cy="-0.91" rx="0.94" ry="0.63" transform="rotate(-25)" fill="#fff" opacity="0.95"/></g></g><animateMotion dur="7.5s" repeatCount="indefinite" begin="-1.65s" path="M 26.5 0 A 26.5 9.01 0 1 1 -26.5 0 A 26.5 9.01 0 1 1 26.5 0"/></g><g><g opacity="1"><animate attributeName="opacity" dur="10.5s" repeatCount="indefinite" begin="-4.62s" values="1;1;0;0;1" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="10.5s" repeatCount="indefinite" begin="-4.62s" values="0.98;1.20;0.98;0.98;0.98" keyTimes="0;0.25;0.5;1;1" additive="replace"/><circle cx="0.5" cy="0.8" r="2.95" fill="#05051f" opacity="0.48"/><circle cx="0" cy="0" r="2.95" fill="url(#ec3O3${uid})" stroke="#140f36" stroke-width="0.7"/><ellipse cx="-0.89" cy="-0.97" rx="1.00" ry="0.68" transform="rotate(-25)" fill="#fff" opacity="0.95"/></g></g><animateMotion dur="10.5s" repeatCount="indefinite" begin="-4.62s" path="M 33 0 A 33 11.22 0 1 1 -33 0 A 33 11.22 0 1 1 33 0"/></g><g><g opacity="1"><animate attributeName="opacity" dur="14.0s" repeatCount="indefinite" begin="-9.24s" values="1;1;0;0;1" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="14.0s" repeatCount="indefinite" begin="-9.24s" values="0.98;1.20;0.98;0.98;0.98" keyTimes="0;0.25;0.5;1;1" additive="replace"/><circle cx="0.5" cy="0.8" r="3.1" fill="#05051f" opacity="0.48"/><circle cx="0" cy="0" r="3.1" fill="url(#ec3O4${uid})" stroke="#140f36" stroke-width="0.7"/><ellipse cx="-0.93" cy="-1.02" rx="1.05" ry="0.71" transform="rotate(-25)" fill="#fff" opacity="0.95"/></g></g><animateMotion dur="14.0s" repeatCount="indefinite" begin="-9.24s" path="M 39.5 0 A 39.5 13.43 0 1 1 -39.5 0 A 39.5 13.43 0 1 1 39.5 0"/></g><g><g opacity="1"><animate attributeName="opacity" dur="18.5s" repeatCount="indefinite" begin="-15.72s" values="1;1;0;0;1" keyTimes="0;0.495;0.505;0.995;1"/><g><animateTransform attributeName="transform" type="scale" dur="18.5s" repeatCount="indefinite" begin="-15.72s" values="0.98;1.20;0.98;0.98;0.98" keyTimes="0;0.25;0.5;1;1" additive="replace"/><circle cx="0.5" cy="0.8" r="3.25" fill="#05051f" opacity="0.48"/><circle cx="0" cy="0" r="3.25" fill="url(#ec3O5${uid})" stroke="#140f36" stroke-width="0.7"/><ellipse cx="-0.97" cy="-1.07" rx="1.10" ry="0.75" transform="rotate(-25)" fill="#fff" opacity="0.95"/></g></g><animateMotion dur="18.5s" repeatCount="indefinite" begin="-15.72s" path="M 46 0 A 46 15.64 0 1 1 -46 0 A 46 15.64 0 1 1 46 0"/></g>
      </g>
      <path d="M58 75 A45 45 0 0 1 133 58 A50 34 0 0 0 58 75 Z" fill="url(#ec3Spec${uid})"/>
      <path d="M72 135 A46 46 0 0 0 144 106" fill="none" stroke="#9ee0ff" stroke-width="1.15" opacity="0.30" stroke-linecap="round"/>
    </g>`;
  const re = /<circle cx="100" cy="92" r="52" fill="#171e63"[\s\S]*?(?=<g clip-path="url\(#v3c)/;
  if (!re.test(svg)) return svg;
  return svg.replace('</defs>', defs + '</defs>').replace(re, () => body + '\n    ');
}

export function desenhoConquista(id, ganha = true) {
  const rar = raridadeDaConquista(id);
  let out;
  if (rar === 'c') {
    const base = v33SemOrbita(v33Upgrade(id, ganha));
    let s = v33CosmicaRefinar(base, proximo());
    const cr = coroaCosmicaSuprema(100, 10, 1.02, proximo());
    s = s.replace('</defs>', cr.defs + '</defs>');
    s = s.replace(/<g transform="translate\(100 10\)">[\s\S]*?<\/g>/, () => cr.group);
    s = s.replace(/viewBox="[^"]*"/, 'viewBox="-38 -48 276 284"');
    out = s;
  } else if (rar === 'l') {
    let s = v33CintilarIndividual(v33SemOrbita(v33Upgrade(id, ganha)));
    const cr = v35CoroaLendaria(100, 10, 0.92, proximo());
    s = s.replace('</defs>', cr.defs + '</defs>');
    s = s.replace(/<g transform="translate\(100 18\)">[\s\S]*?<\/g>/, () => cr.group);
    s = s.replace(/<g transform="translate\(100 21\)">[\s\S]*?<\/g>/, '');
    s = s.replace(/viewBox="[^"]*"/, 'viewBox="-16 -28 232 246"');
    out = s;
  } else {
    out = v32Elevar(DESENHOS[id](ganha), rar);
  }
  return v38AplicarDominadas59(v38AplicarQuestoes1000(v38PararCristalStreak60(v38AplicarVoltaPorCima(v38AplicarVirada10(v38AplicarVirouOJogo(v38AplicarRaio(v38AplicarProvas(v38AplicarPrancheta(v38AplicarMenteDificil(v38AplicarCincoMundos(v38AplicarCincoSelos(v38AplicarMedalha(v38AplicarLivro(v38AplicarDominadas(v38AplicarEstante(v38AplicarCronometro(v38AplicarColunas(v38AplicarGaleria(v38AplicarCalendario(v38AplicarCaderno(v38AplicarBussola(v38AplicarAlvo(v38AplicarFogueira(v37AplicarFita(v36RefinarLinhas(out, rar), rar), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id), id);
}
