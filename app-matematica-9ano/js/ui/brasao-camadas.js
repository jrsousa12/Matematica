// Camadas do brasão V3 que ficam atrás (aura, raios, asas, louros) e na frente (órbita, coroa, faixa, gemas).

import { AM, K, estrelaFacetada, estrelaSimples, gemaFacetada } from './brasao-pecas.js';

const tr = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round"`;
const espelhado = (s) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
export const escaparTexto = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// Camada de fundo: aura e raios (só Ouro), asas articuladas (8+) e louros botânicos (5+).
export function fundo(n, i, metal, metalDk, metalLt, berryCor) {
  let o = '';
  const isOuro = n >= 11;

  if (isOuro && n >= 15) {
    o += `<circle class="aura-css" cx="100" cy="100" r="97" fill="url(#h${i})"/>`;
  }
  if (isOuro && n >= 13) {
    o += `<g class="raios-css">` + [...Array(20)].map((_, j) => {
      const ang = j * 18;
      const top = j % 2 === 0 ? 4 : 18;
      const w = j % 2 === 0 ? 6.2 : 3.5;
      return `<path d="M100 100L${100 - w} ${top}L100 ${top - 2}L${100 + w} ${top}Z" fill="${AM}" opacity="${j % 2 === 0 ? '.48' : '.24'}" transform="rotate(${ang} 100 100)"/>`;
    }).join('') + `</g>`;
  }

  if (n >= 8) {
    const grande = n >= 10;
    const penas = grande
      ? [[5, 58, 76, 68], [8, 78, 74, 86], [15, 98, 72, 102], [25, 117, 72, 118], [38, 134, 74, 132]]
      : [[19, 76, 74, 84], [24, 96, 72, 100], [32, 114, 72, 116], [42, 130, 74, 129]];

    let asa = '';
    penas.forEach(([tx, ty, bx, by], idx) => {
      const tipX = tx;
      const tipY = ty - (grande ? 12 : 8);
      asa += `<path d="M${bx} ${by}C${(bx + tx) * 0.52} ${by - 12} ${tx + 14} ${tipY + 2} ${tipX} ${tipY}C${tipX - 2} ${tipY + 13} ${tipX + 10} ${by + 16} ${bx} ${by + 19}Z" fill="${metalDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
      asa += `<path d="M${bx} ${by + 3}C${(bx + tx) * 0.54} ${by - 7} ${tx + 16} ${tipY + 6} ${tipX + 6} ${tipY + 5}C${tipX + 5} ${tipY + 14} ${tipX + 16} ${by + 14} ${bx} ${by + 15}Z" fill="${metal}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>`;
      const mx1 = (bx + tipX) * 0.5 + 4;
      const my1 = (by + tipY) * 0.5 + 5;
      asa += `<path d="M${bx - 2} ${by + 9}Q${mx1} ${my1} ${tipX + 10} ${tipY + 8}" fill="none" stroke="${metalLt}" stroke-width="1.1" stroke-linecap="round" opacity=".82"/>`;
      asa += `<path d="M${mx1 - 7} ${my1 + 2}L${mx1 - 3} ${my1 - 1}M${mx1} ${my1 + 4}L${mx1 + 4} ${my1 + 1}M${bx - 16} ${by + 8}L${bx - 12} ${by + 4}" stroke="${K}" stroke-width="1" stroke-linecap="round" opacity=".32"/>`;
      if (idx === 0) {
        asa += `<path d="M${bx - 6} ${by + 1}Q${mx1} ${my1 - 6} ${tipX + 8} ${tipY + 3}" fill="none" stroke="${metalLt}" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>`;
      }
    });
    const cob = grande
      ? [[48, 72], [44, 88], [46, 104], [52, 118]]
      : [[51, 86], [49, 101], [54, 114]];
    cob.forEach(([cx, cy]) => {
      asa += `<path d="M${cx + 22} ${cy - 4}Q${cx + 6} ${cy - 10} ${cx} ${cy + 2}Q${cx + 8} ${cy + 11} ${cx + 22} ${cy + 8}Z" fill="${metalLt}" opacity=".9" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`;
      asa += `<path d="M${cx + 18} ${cy + 1}L${cx + 6} ${cy + 2}" stroke="${metalDk}" stroke-width="1" stroke-linecap="round" opacity=".5"/>`;
    });
    o += espelhado(asa);
  }

  if (n >= 5) {
    let ramo = `<path d="M84 176C45 168 28 139 30 104" fill="none" stroke="#185934" stroke-width="5.2" stroke-linecap="round"/>`;
    ramo += `<path d="M84 176C45 168 28 139 30 104" fill="none" stroke="#36a868" stroke-width="2.1" stroke-linecap="round"/>`;
    const nos = [[31, 110, 8], [33, 126, 20], [39, 141, 34], [49, 154, 48], [62, 165, 62]];
    nos.forEach(([x, y, ang], idx) => {
      ramo += `<g transform="translate(${x} ${y}) rotate(${ang - 24})">
        <path d="M0 0Q-10 -9 -20 -4Q-13 6 0 0Z" fill="#237a49" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-2 -1L-15 -3" stroke="#62e098" stroke-width="0.9" stroke-linecap="round" opacity=".6"/>
      </g>`;
      ramo += `<g transform="translate(${x} ${y}) rotate(${ang + 28})">
        <path d="M0 0Q-8 -9 -19 -5Q-12 7 0 0Z" fill="#46c97c" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-1 -1L-15 -4" stroke="#165933" stroke-width="1" stroke-linecap="round"/>
        <path d="M-6 -2L-8 -5M-10 -3L-12 -6M-6 -1L-8 1" stroke="#165933" stroke-width="0.7" stroke-linecap="round" opacity=".65"/>
      </g>`;
      if (idx % 2 === 0 && idx < 4) {
        ramo += `<circle cx="${x + 5}" cy="${y - 4}" r="2.7" fill="${berryCor}" stroke="${K}" stroke-width="1.1"/>
          <circle cx="${x + 4.3}" cy="${y - 4.7}" r="0.9" fill="#fff" opacity=".8"/>`;
      }
    });
    o += espelhado(ramo);
    o += `<circle cx="100" cy="176" r="4.2" fill="${metal}" stroke="${K}" stroke-width="1.8"/>`;
  }

  return o;
}

// Camada superior: órbita (14+), coroa ou estrelas (6+/9+/12+), faixa 3D com nome (4+) e gemas (15).
export function topo(n, i, nome, c2, cHi, trimCor, metalDk, metalLt) {
  let t = '';
  const nomeSeguro = escaparTexto(nome);

  if (n >= 14) {
    t += `<path d="M21 128C27 177 167 156 179 98" fill="none" stroke="${K}" stroke-width="6.5" stroke-linecap="round" opacity=".55"/>
      <path d="M21 128C27 177 167 156 179 98" fill="none" stroke="#5ef0ff" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M25 130C33 171 163 152 176 101" fill="none" stroke="#d9fbff" stroke-width="1" stroke-dasharray="3 5" stroke-linecap="round"/>
      <g>
        <circle cx="179" cy="98" r="10.5" fill="url(#orb${i})" stroke="${K}" stroke-width="2.2"/>
        <path d="M170 98Q179 102 188 96M172 103Q179 106 186 101" fill="none" stroke="#782820" stroke-width="1.2" opacity=".45"/>
        <circle cx="176" cy="94.5" r="2.8" fill="#ffe1d9" opacity=".75"/>
      </g>
      <circle cx="21" cy="128" r="5.5" fill="#5ef0ff" stroke="${K}" stroke-width="2"/>
      <circle cx="19.5" cy="126.5" r="1.8" fill="#fff"/>`;
  }

  if (n >= 12) {
    t += `<g>
      <path d="M72 41Q100 14 128 41Z" fill="#5e1635" stroke="${K}" stroke-width="1.8"/>
      <path d="M67 43C65 29 63 18 60 11Q75 24 84 26Q91 14 100 3Q109 14 116 26Q125 24 140 11C137 18 135 29 133 43Q100 36 67 43Z" fill="url(#o${i})" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M100 6V37M84 26L81 39M116 26L119 39" stroke="#8c5300" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>
      <path d="M66 36Q100 29 134 36" fill="none" stroke="${K}" stroke-width="2.2"/>
      <path d="M66 36Q100 29 134 36" fill="none" stroke="#fff7c2" stroke-width="1" opacity=".85"/>
      ${[73, 81, 90, 100, 110, 119, 127].map((px) => {
        const py = 39.2 - Math.abs(100 - px) * 0.04;
        return `<circle cx="${px}" cy="${py.toFixed(1)}" r="1.5" fill="#fff9d6" stroke="${K}" stroke-width="0.7"/>`;
      }).join('')}
      <circle cx="60" cy="11" r="3.4" fill="#fff7c2" stroke="${K}" stroke-width="1.6"/>
      <circle cx="100" cy="3" r="4.1" fill="#fff7c2" stroke="${K}" stroke-width="1.7"/>
      <circle cx="140" cy="11" r="3.4" fill="#fff7c2" stroke="${K}" stroke-width="1.6"/>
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
      <path d="M46 156L21 160L34 174L22 190L64 182Z" fill="${c2}" ${tr}/>
      <path d="M154 156L179 160L166 174L178 190L136 182Z" fill="${c2}" ${tr}/>
      <path d="M26 162L46 159M174 162L154 159" stroke="${cHi}" stroke-width="1" opacity=".5"/>
      <path d="M46 156L62 182L46 182Z" fill="#04071a" opacity=".55"/>
      <path d="M154 156L138 182L154 182Z" fill="#04071a" opacity=".55"/>
      <path d="M40 158Q100 175 160 158V184Q100 201 40 184Z" fill="${K}"/>
      <path d="M42 160Q100 177 158 160V182Q100 199 42 182Z" fill="url(#fx${i})" stroke="${trimCor}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M45 163.5Q100 179.5 155 163.5" fill="none" stroke="${cHi}" stroke-width="1" stroke-dasharray="3 2.5" opacity=".75"/>
      <path d="M45 180.2Q100 196.2 155 180.2" fill="none" stroke="${K}" stroke-width="1" stroke-dasharray="3 2.5" opacity=".45"/>
      <text x="100" y="183.5" text-anchor="middle" class="brasao__nome brasao__nome--v3" font-size="${tamFonte}">${nomeSeguro}</text>
    </g>`;
  }

  if (n >= 15) {
    t += gemaFacetada(100, 26, 6.2, 8.2, '#22d3ee', '#b5f9ff', '#0e7490')
      + gemaFacetada(77, 31, 4.8, 6.5, '#f43f5e', '#ffc0cb', '#9f1239')
      + gemaFacetada(123, 31, 4.8, 6.5, '#10b981', '#a7f3d0', '#047857')
      + [[20, 32], [181, 30], [13, 148], [187, 144]].map(([x, y]) =>
        estrelaSimples(x, y, 8.5, '#fff', 4, 0.28, 'estrela-cintila')).join('');
  }

  return t;
}
