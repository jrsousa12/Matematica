// Camadas do brasão V4 que ficam atrás (aura, raios, asas, louros) e na frente (órbita, coroa, faixa, gemas).

import { AM, K, estrelaFacetada, estrelaSimples, gemaFacetada } from './brasao-pecas.js';

const tr = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round"`;
const espelhado = (s) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
export const escaparTexto = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// Camada de fundo: aura e raios (só Ouro), parte traseira da órbita (14+), asas (8+) e louros 3 tons (5+).
export function fundo(n, i, metal, metalDk, metalLt, berryCor) {
  let o = '';
  const isOuro = n >= 11;

  if (isOuro && n >= 15) {
    o += `<circle class="aura-css" cx="100" cy="100" r="97" fill="url(#h${i})"/>`;
  }
  if (isOuro && n >= 13) {
    o += `<g class="raios-css">` + [...Array(20)].map((_, j) => {
      const ang = j * 18;
      const top = j % 2 === 0 ? 3 : 17;
      const w = j % 2 === 0 ? 6.5 : 3.4;
      return `<path d="M100 100L${100 - w} ${top}L100 ${top - 2}L${100 + w} ${top}Z" fill="${AM}" opacity="${j % 2 === 0 ? '.52' : '.26'}" transform="rotate(${ang} 100 100)"/>`;
    }).join('') + `</g>`;
  }

  // Parte traseira da órbita (nível 14+) passando atrás do escudo para profundidade 3D.
  if (n >= 14) {
    o += `<path d="M179 98C168 48 44 62 21 128" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".32"/>
      <path d="M179 98C168 48 44 62 21 128" fill="none" stroke="#5ef0ff" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" opacity=".48"/>`;
  }

  if (n >= 8) {
    const grande = n >= 10;
    const penas = grande
      ? [[4, 56, 76, 68], [7, 77, 74, 86], [14, 98, 72, 102], [24, 117, 72, 118], [37, 134, 74, 132]]
      : [[19, 76, 74, 84], [24, 96, 72, 100], [32, 114, 72, 116], [42, 130, 74, 129]];

    let asa = '';
    penas.forEach(([tx, ty, bx, by], idx) => {
      const tipX = tx;
      const tipY = ty - (grande ? 13 : 8);
      asa += `<path d="M${bx} ${by}C${(bx + tx) * 0.52} ${by - 12} ${tx + 14} ${tipY + 2} ${tipX} ${tipY}C${tipX - 2} ${tipY + 13} ${tipX + 10} ${by + 16} ${bx} ${by + 19}Z" fill="${metalDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
      asa += `<path d="M${bx} ${by + 3}C${(bx + tx) * 0.54} ${by - 7} ${tx + 16} ${tipY + 6} ${tipX + 6} ${tipY + 5}C${tipX + 5} ${tipY + 14} ${tipX + 16} ${by + 14} ${bx} ${by + 15}Z" fill="${metal}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>`;
      const mx1 = (bx + tipX) * 0.5 + 4;
      const my1 = (by + tipY) * 0.5 + 5;
      asa += `<path d="M${bx - 2} ${by + 9}Q${mx1} ${my1} ${tipX + 10} ${tipY + 8}" fill="none" stroke="${metalLt}" stroke-width="1.15" stroke-linecap="round" opacity=".86"/>`;
      asa += `<path d="M${mx1 - 7} ${my1 + 2}L${mx1 - 3} ${my1 - 1}M${mx1} ${my1 + 4}L${mx1 + 4} ${my1 + 1}M${bx - 16} ${by + 8}L${bx - 12} ${by + 4}" stroke="${K}" stroke-width="1" stroke-linecap="round" opacity=".32"/>`;
      if (idx === 0) {
        asa += `<path d="M${bx - 6} ${by + 1}Q${mx1} ${my1 - 6} ${tipX + 8} ${tipY + 3}" fill="none" stroke="${metalLt}" stroke-width="1.6" stroke-linecap="round" opacity=".92"/>`;
      }
    });
    const cob = grande
      ? [[48, 72], [44, 88], [46, 104], [52, 118]]
      : [[51, 86], [49, 101], [54, 114]];
    cob.forEach(([cx, cy]) => {
      asa += `<path d="M${cx + 22} ${cy - 4}Q${cx + 6} ${cy - 10} ${cx} ${cy + 2}Q${cx + 8} ${cy + 11} ${cx + 22} ${cy + 8}Z" fill="${metalLt}" opacity=".92" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`;
      asa += `<path d="M${cx + 18} ${cy + 1}L${cx + 6} ${cy + 2}" stroke="${metalDk}" stroke-width="1" stroke-linecap="round" opacity=".5"/>`;
    });
    o += espelhado(asa);
  }

  if (n >= 5) {
    let ramo = `<path d="M84 176C45 168 28 139 30 104" fill="none" stroke="#124729" stroke-width="5.4" stroke-linecap="round"/>`;
    ramo += `<path d="M84 176C45 168 28 139 30 104" fill="none" stroke="#36a868" stroke-width="2.1" stroke-linecap="round"/>`;
    const nos = [[31, 110, 8], [33, 126, 20], [39, 141, 34], [49, 154, 48], [62, 165, 62]];
    const tons = ['#58d68d', '#48c97e', '#38b56c', '#2b9e5b', '#208249'];
    nos.forEach(([x, y, ang], idx) => {
      ramo += `<g transform="translate(${x} ${y}) rotate(${ang - 24})">
        <path d="M0 0Q-10 -9 -20 -4Q-13 6 0 0Z" fill="#1e6b3f" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-2 -1L-15 -3" stroke="#62e098" stroke-width="0.9" stroke-linecap="round" opacity=".62"/>
      </g>`;
      ramo += `<g transform="translate(${x} ${y}) rotate(${ang + 28})">
        <path d="M0 0Q-8 -9 -19 -5Q-12 7 0 0Z" fill="${tons[idx]}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-1 -1L-15 -4" stroke="#144d2d" stroke-width="1" stroke-linecap="round"/>
        <path d="M-6 -2L-8 -5M-10 -3L-12 -6M-6 -1L-8 1" stroke="#144d2d" stroke-width="0.7" stroke-linecap="round" opacity=".65"/>
      </g>`;
      if (idx % 2 === 0 && idx < 4) {
        ramo += `<circle cx="${x + 5}" cy="${y - 4}" r="2.8" fill="${berryCor}" stroke="${K}" stroke-width="1.1"/>
          <circle cx="${x + 4.3}" cy="${y - 4.7}" r="0.95" fill="#fff" opacity=".82"/>`;
      }
    });
    o += espelhado(ramo);
    // Fecho/laço metálico esculpido no encontro dos ramos
    o += `<g>
      <path d="M90 172L100 176L90 180Z" fill="${metalDk}" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M110 172L100 176L110 180Z" fill="${metalDk}" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="100,170 106,176 100,182 94,176" fill="${metal}" stroke="${K}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="100" cy="175" r="1.5" fill="${metalLt}" opacity=".9"/>
    </g>`;
  }

  return o;
}

// Camada superior: órbita frontal (14+), coroa/estrelas (6+/9+/12+), faixa 3D com dobra real (4+), gemas e varredura só Ouro (14–15).
export function topo(n, i, nome, c2, cHi, trimCor, metalDk, metalLt) {
  let t = '';
  const nomeSeguro = escaparTexto(nome);
  const romano = n >= 11 ? 'III' : n >= 7 ? 'II' : 'I';

  if (n >= 14) {
    t += `<path d="M21 128C27 177 167 156 179 98" fill="none" stroke="${K}" stroke-width="6.8" stroke-linecap="round" opacity=".58"/>
      <path d="M21 128C27 177 167 156 179 98" fill="none" stroke="#5ef0ff" stroke-width="3.3" stroke-linecap="round"/>
      <path d="M25 130C33 171 163 152 176 101" fill="none" stroke="#d9fbff" stroke-width="1.1" stroke-dasharray="3 5" stroke-linecap="round"/>
      <g>
        <circle cx="179" cy="98" r="10.8" fill="url(#orb${i})" stroke="${K}" stroke-width="2.2"/>
        <path d="M170 98Q179 102 188 96M172 103Q179 106 186 101" fill="none" stroke="#782820" stroke-width="1.2" opacity=".48"/>
        <circle cx="176" cy="94.5" r="2.9" fill="#ffe1d9" opacity=".78"/>
      </g>
      <circle cx="21" cy="128" r="5.6" fill="#5ef0ff" stroke="${K}" stroke-width="2"/>
      <circle cx="19.5" cy="126.5" r="1.9" fill="#fff"/>`;
  }

  if (n >= 12) {
    t += `<g>
      <path d="M71 42Q100 12 129 42Z" fill="#5e1635" stroke="${K}" stroke-width="1.9"/>
      <path d="M77 39Q100 19 123 39Z" fill="#7d1f47" opacity=".75"/>
      <path d="M66 43C64 29 62 18 59 10Q75 23 84 25Q91 13 100 2Q109 13 116 25Q125 23 141 10C138 18 136 29 134 43Q100 35 66 43Z" fill="url(#o${i})" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M100 6V36M84 25L81 38.5M116 25L119 38.5" stroke="#8c5300" stroke-width="1.4" stroke-linecap="round" opacity=".62"/>
      <path d="M65 36Q100 28 135 36" fill="none" stroke="${K}" stroke-width="2.3"/>
      <path d="M65 36Q100 28 135 36" fill="none" stroke="#fff7c2" stroke-width="1.1" opacity=".88"/>
      ${[73, 81, 90, 100, 110, 119, 127].map((px) => {
        const py = 39.2 - Math.abs(100 - px) * 0.04;
        return `<circle cx="${px}" cy="${py.toFixed(1)}" r="1.55" fill="#fff9d6" stroke="${K}" stroke-width="0.7"/>`;
      }).join('')}
      <circle cx="59" cy="10" r="3.5" fill="#fff7c2" stroke="${K}" stroke-width="1.6"/>
      <circle cx="100" cy="2" r="4.2" fill="#fff7c2" stroke="${K}" stroke-width="1.7"/>
      <circle cx="141" cy="10" r="3.5" fill="#fff7c2" stroke="${K}" stroke-width="1.6"/>
    </g>`;
  } else if (n >= 9) {
    t += estrelaFacetada(70, 30, 10.5, metalLt, metalDk)
      + estrelaFacetada(100, 19, 16, '#fff7be', '#cc8600')
      + estrelaFacetada(130, 30, 10.5, metalLt, metalDk);
  } else if (n >= 6) {
    t += estrelaFacetada(100, 24, 16, '#fff3a6', '#c97e00');
  }

  if (n >= 4) {
    const tamFonte = String(nome ?? '').length > 10 ? 13 : 15;
    t += `<g>
      <path d="M46 156L19 160L33 174L20 190L64 182Z" fill="${c2}" ${tr}/>
      <path d="M154 156L181 160L167 174L180 190L136 182Z" fill="${c2}" ${tr}/>
      <path d="M25 162L46 159M175 162L154 159" stroke="${cHi}" stroke-width="1.1" opacity=".55"/>
      <path d="M46 156L62 183L44 183Z" fill="#030516" opacity=".62"/>
      <path d="M154 156L138 183L156 183Z" fill="#030516" opacity=".62"/>
      <path d="M39 158Q100 175 161 158V184Q100 201 39 184Z" fill="${K}"/>
      <path d="M41.5 160Q100 177 158.5 160V182Q100 199 41.5 182Z" fill="url(#fx${i})" stroke="${trimCor}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M45 163.5Q100 179.5 155 163.5" fill="none" stroke="${cHi}" stroke-width="1.05" stroke-dasharray="3 2.5" opacity=".78"/>
      <path d="M45 180.2Q100 196.2 155 180.2" fill="none" stroke="${K}" stroke-width="1" stroke-dasharray="3 2.5" opacity=".48"/>
      <text x="51" y="177.2" text-anchor="middle" fill="${trimCor}" font-size="6.8" font-weight="800" font-family="system-ui,sans-serif" opacity=".75">${romano}</text>
      <text x="149" y="177.2" text-anchor="middle" fill="${trimCor}" font-size="6.8" font-weight="800" font-family="system-ui,sans-serif" opacity=".75">${romano}</text>
      <text x="100" y="183.5" text-anchor="middle" class="brasao__nome brasao__nome--v4" font-size="${tamFonte}">${nomeSeguro}</text>
    </g>`;
  }

  if (n >= 15) {
    t += gemaFacetada(100, 26, 6.4, 8.5, '#22d3ee', '#b5f9ff', '#0e7490')
      + gemaFacetada(77, 31, 4.9, 6.6, '#f43f5e', '#ffc0cb', '#9f1239')
      + gemaFacetada(123, 31, 4.9, 6.6, '#10b981', '#a7f3d0', '#047857')
      + [[20, 32], [181, 30], [13, 148], [187, 144]].map(([x, y]) =>
        estrelaSimples(x, y, 8.8, '#fff', 4, 0.27, 'estrela-cintila')).join('');
  }

  return t;
}
