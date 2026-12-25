// Desenhos V2.1 (160 x 90) dos laboratórios (no papel quadriculado, css/labs.css).

import { TF, caixa, caixaSombra, topoClaro, bola, forma, risco, traco, letra, sombraElipse, brilho4, fundoLab, moeda, parabola } from './miniaturas-base.js';

export const LABS = {
  pizza: () => fundoLab()
    + sombraElipse(64, 52, 41, 37, 0.14)
    + bola(62, 48, 40, 'branco', 'stroke="var(--ic-cinza)" stroke-width="2"')
    + bola(62, 48, 35, 'laranja')
    + bola(62, 48, 28, 'amarelo')
    + '<path d="M62 48V10H102V48Z" fill="var(--mini-fundo)"/>'
    + risco('M62 48V13M62 48H97')
    + risco('M62 48v35M62 48H27')
    + [[46, 32], [44, 61], [77, 62]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="5" fill="var(--ic-coral)" stroke="var(--ic-contorno)" stroke-width="1.6"/>`
      + `<circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.4" fill="var(--ic-branco)" fill-opacity="0.7"/>`).join('')
    + '<path d="M74 42V7A34 34 0 0 1 108 42Z" fill="var(--ic-contorno)" fill-opacity="0.18"/>'
    + forma('M72 38V4A34 34 0 0 1 106 38Z', 'laranja')
    + forma('M72 38V11A27 27 0 0 1 99 38Z', 'amarelo')
    + '<circle cx="83" cy="27" r="4.6" fill="var(--ic-coral)" stroke="var(--ic-contorno)" stroke-width="1.5"/>'
    + '<circle cx="81.6" cy="25.6" r="1.2" fill="var(--ic-branco)" fill-opacity="0.7"/>'
    + forma('M53 56q4-5 7-1q-3 5-7 1z', 'verde', TF)
    + forma('M56 38q4-4 7 0q-3 4-7 0z', 'verde', TF)
    + caixaSombra(114, 48, 36, 30, 8, 0, 2.5, 0.16)
    + caixa(114, 48, 36, 30, 'branco', 8)
    + letra(132, 70, '¾', 23),

  porcentagem: () => fundoLab()
    + brilho4(142, 14, 4, 'amarelo', 0.9)
    + bola(18, 22, 4, 'amarelo', TF)
    + bola(28, 76, 3, 'ciano', TF)
    + '<path d="M40 45C10 38 6 20 12 10" fill="none" stroke="var(--ic-contorno)" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M18 49L44 20H136a8 8 0 0 1 8 8V70a8 8 0 0 1-8 8H44Z" fill="var(--ic-contorno)" fill-opacity="0.18"/>'
    + forma('M16 45L42 16H134a8 8 0 0 1 8 8V66a8 8 0 0 1-8 8H42Z', 'coral')
    + '<path d="M23 45L44 20H132a5 5 0 0 1 5 5V65a5 5 0 0 1-5 5H44Z" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="4 3"/>'
    + bola(41, 45, 7.5, 'amarelo')
    + bola(41, 45, 4.5, 'branco')
    + letra(96, 54, '−20%', 26)
    + brilho4(126, 28, 3, 'branco', 0.8),

  mercadinho: () => fundoLab()
    + sombraElipse(80, 84, 68, 4, 0.2)
    + caixa(22, 28, 116, 52, 'branco', 3)
    + '<rect x="26" y="32" width="108" height="40" rx="2" fill="var(--ic-ciano)" fill-opacity="0.18"/>'
    + '<rect x="22" y="27" width="116" height="9" fill="var(--ic-contorno)" fill-opacity="0.16"/>'
    + [0, 1, 2, 3, 4, 5, 6].map((i) => forma(`M${10 + i * 20} 6h20v20a10 8 0 0 1-20 0z`, i % 2 ? 'branco' : 'coral')
      + (i % 2 === 0 ? `<rect x="${14 + i * 20}" y="9" width="12" height="4" rx="2" fill="var(--ic-branco)" fill-opacity="0.4"/>` : '')).join('')
    + caixa(28, 43, 21, 30, 'roxo', 3)
    + risco('M34 43v30', 'branco', 2)
    + '<rect x="37" y="49" width="9" height="5" rx="1.5" fill="var(--ic-branco)" fill-opacity="0.75"/>'
    + forma('M56 73V50l5-10 5 10v23z', 'laranja')
    + forma('M59.2 44l1.8-4 1.8 4z', 'contorno', 'stroke="none"')
    + risco('M56 52h10', 'contorno', 2)
    + topoClaro(58, 55, 2.5, 16, 1, 0.4)
    + forma('M72 73V44l22 29z', 'ciano')
    + forma('M78 67v-8l6 8z', 'branco')
    + risco('M75 68h1.5M79 68h1.5M83 68h1.5', 'contorno', 1.3)
    + caixa(16, 72, 128, 12, 'amarelo', 3)
    + topoClaro(19, 73.5, 122, 3, 2, 0.45)
    + '<path d="M121 31v9" stroke="var(--ic-contorno)" stroke-width="2" stroke-linecap="round"/>'
    + caixaSombra(96, 40, 50, 24, 5, 0, 2.5, 0.2)
    + caixa(96, 40, 50, 24, 'verde', 5)
    + topoClaro(100, 42, 42, 3.5, 2, 0.35)
    + letra(121, 56.5, 'R$ 30', 12),

  medidas: () => fundoLab()
    + '<path d="M0 67Q42 40 84 67Z" fill="var(--ic-verde)" fill-opacity="0.22"/>'
    + '<path d="M74 67Q120 34 166 67Z" fill="var(--ic-ciano)" fill-opacity="0.28"/>'
    + caixa(-4, 67, 168, 28, 'cinza', 0)
    + risco('M-4 69.5H164', 'branco', 2, 0.65)
    + risco('M8 79h18M44 79h18M80 79h18M116 79h18M152 79h6', 'branco', 4)
    + sombraElipse(32, 67, 7, 2.2, 0.28)
    + sombraElipse(117, 67, 7, 2.2, 0.28)
    + forma('M29 39h6v28h-6zM114 39h6v28h-6z', 'laranja')
    + caixaSombra(4, 12, 58, 30, 6, 0, 3, 0.2)
    + caixa(4, 12, 58, 30, 'verde', 6)
    + '<rect x="7" y="15" width="52" height="24" rx="4" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.65" stroke-width="1.3"/>'
    + letra(33, 31.5, '150 km', 12)
    + risco('M65 27h9M70 22l5 5-5 5', 'coral', 3.5)
    + caixaSombra(80, 12, 76, 30, 6, 0, 3, 0.2)
    + caixa(80, 12, 76, 30, 'amarelo', 6)
    + '<rect x="83" y="15" width="70" height="24" rx="4" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.65" stroke-width="1.3"/>'
    + letra(118, 31.5, '1,5×10<tspan dy="-4" font-size="8.5">5</tspan><tspan dy="4"> m</tspan>', 11.2),

  cartesiano: () => fundoLab()
    + '<rect x="34" y="38" width="54" height="36" fill="var(--ic-coral)" fill-opacity="0.14"/>'
    + traco('M14 74H146M34 86V8M140 68l6 6-6 6M28 14l6-6 6 6', 2.4)
    + [1, 2, 3, 4, 5].map((n) => traco(`M${34 + n * 18} 71v6`, 2)).join('')
    + [1, 2, 3].map((n) => traco(`M31 ${74 - n * 18}h6`, 2)).join('')
    + bola(34, 74, 3, 'contorno', 'stroke="none"')
    + '<path d="M88 74V38H34" fill="none" stroke="var(--ic-coral)" stroke-width="2.2" stroke-dasharray="5 4"/>'
    + bola(88, 74, 3.2, 'coral', 'stroke="var(--ic-branco)" stroke-width="1.2"')
    + bola(34, 38, 3.2, 'coral', 'stroke="var(--ic-branco)" stroke-width="1.2"')
    + '<circle cx="88" cy="38" r="12" fill="var(--ic-amarelo)" fill-opacity="0.32"/>'
    + '<circle cx="88" cy="38" r="12" fill="none" stroke="var(--ic-coral)" stroke-width="1.3" stroke-dasharray="2.5 2.5"/>'
    + bola(88, 38, 6.8, 'amarelo')
    + topoClaro(85, 34.5, 4, 2.5, 1.5, 0.7)
    + caixaSombra(102, 16, 46, 22, 7, 0, 2, 0.16)
    + caixa(102, 16, 46, 22, 'branco', 7)
    + letra(125, 31.5, '(3, 2)', 13),

  equacao: () => fundoLab()
    + sombraElipse(80, 84, 36, 3.8, 0.2)
    + forma('M72 78L80 24l8 54z', 'laranja')
    + '<path d="M77 76l3-42v42z" fill="var(--ic-branco)" fill-opacity="0.28"/>'
    + caixa(56, 75, 48, 9, 'laranja', 3)
    + topoClaro(60, 76.5, 40, 2.5, 1.5, 0.4)
    + caixaSombra(24, 18, 112, 8, 4, 0, 2.5, 0.18)
    + caixa(24, 18, 112, 8, 'amarelo', 4)
    + topoClaro(28, 19.5, 104, 2.5, 1.5, 0.5)
    + bola(80, 22, 7.5, 'coral')
    + bola(80, 22, 3, 'amarelo', 'stroke="var(--ic-contorno)" stroke-width="1.3"')
    + [36, 124].map((x) => traco(`M${x} 26l-19 34M${x} 26l19 34`, 1.8)
      + `<path d="M${x - 29} 62h58a29 13 0 0 1-58 0z" fill="var(--ic-contorno)" fill-opacity="0.18"/>`
      + forma(`M${x - 29} 59h58a29 13 0 0 1-58 0z`, 'ciano')
      + `<path d="M${x - 21} 61h42" stroke="var(--ic-branco)" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>`).join('')
    + caixa(9, 36, 29, 23, 'branco', 4)
    + topoClaro(12, 38, 23, 3, 1.5, 0.55)
    + '<rect x="11.5" y="38.5" width="24" height="18" rx="2.5" fill="none" stroke="var(--ic-roxo)" stroke-opacity="0.55" stroke-width="1.3"/>'
    + letra(23.5, 53.5, '2x', 15)
    + caixa(40, 36, 22, 23, 'branco', 4)
    + '<rect x="42.5" y="38.5" width="17" height="18" rx="2.5" fill="none" stroke="var(--ic-ciano)" stroke-width="1.3"/>'
    + letra(51, 53.5, '6', 16)
    + caixa(107, 36, 34, 23, 'branco', 4)
    + '<rect x="109.5" y="38.5" width="29" height="18" rx="2.5" fill="none" stroke="var(--ic-verde)" stroke-opacity="0.7" stroke-width="1.3"/>'
    + letra(124, 53.5, '14', 16),

  espaco: () => fundoLab()
    + [['cara', 'cara'], ['cara', 'coroa'], ['coroa', 'cara'], ['coroa', 'coroa']].map(([a, b], i) => {
      const x = 9 + (i % 2) * 73, y = 8 + Math.floor(i / 2) * 40;
      const selo = i < 3 ? `<circle cx="${x + 63}" cy="${y + 6}" r="4.8" fill="var(--ic-verde)" stroke="var(--ic-contorno)" stroke-width="1.2"/><path d="M${x + 61} ${y + 6}l1.5 1.5 2.5-3" fill="none" stroke="var(--ic-branco)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` : '';
      return caixaSombra(x, y, 69, 35, 8, 0, 2.5, 0.18)
        + caixa(x, y, 69, 35, i < 3 ? 'ciano' : 'cinza', 8)
        + `<rect x="${x + 3}" y="${y + 3}" width="63" height="29" rx="6" fill="none" stroke="var(--ic-branco)" stroke-opacity="${i < 3 ? 0.55 : 0.35}" stroke-width="1.4"/>`
        + moeda(x + 20, y + 17.5, 12, a) + moeda(x + 49, y + 17.5, 12, b) + selo;
    }).join(''),

  sorte: () => fundoLab()
    + '<circle cx="42" cy="34" r="32" fill="var(--ic-amarelo)" fill-opacity="0.18"/>'
    + `<g transform="rotate(-14 42 34)">${moeda(42, 34, 25, 'cara')}</g>`
    + sombraElipse(42, 81, 20, 3.5, 0.16)
    + risco('M22 79c8-9 32-9 40 0', 'coral', 3.2)
    + risco('M10 68c1-3 3-5 5-7M74 68c-1-3-3-5-5-7', 'coral', 2.6, 0.7)
    + brilho4(68, 16, 3.8, 'amarelo', 0.95)
    + caixaSombra(82, 10, 68, 70, 8, 0, 2.5, 0.12)
    + caixa(82, 10, 68, 70, 'branco', 8, 'fill-opacity="0.72"')
    + risco('M112 18v52M128 18v52M142 18v52', 'cinza', 1, 0.5)
    + caixa(96, 19, 44, 17, 'ciano', 4) + topoClaro(99, 21, 38, 3.5, 2, 0.45) + moeda(96, 27.5, 11.5, 'cara')
    + caixa(96, 53, 32, 17, 'laranja', 4) + topoClaro(99, 55, 26, 3.5, 2, 0.4) + moeda(96, 61.5, 11.5, 'coroa'),

  funcao: () => fundoLab()
    + '<path d="M46 14Q80 132 114 14L114 72L46 72Z" fill="var(--ic-roxo)" fill-opacity="0.16"/>'
    + traco('M12 72H148M80 86V6M142 66l6 6-6 6M74 12l6-6 6 6', 2.4)
    + [28, 54, 106, 132].map((x) => traco(`M${x} 69.5v5`, 1.6, 0.5)).join('')
    + risco('M46 14Q80 134 114 14', 'contorno', 6, 0.14)
    + risco('M46 12Q80 132 114 12', 'roxo', 4.8)
    + risco('M22 86L138 22', 'contorno', 5.5, 0.14)
    + risco('M22 84L138 20', 'laranja', 4.5)
    + '<circle cx="80" cy="72" r="5" fill="var(--ic-branco)" stroke="var(--ic-roxo)" stroke-width="2.2"/>'
    + '<circle cx="57" cy="64" r="5" fill="var(--ic-branco)" stroke="var(--ic-coral)" stroke-width="2.2"/>'
    + '<circle cx="101" cy="40" r="5" fill="var(--ic-branco)" stroke="var(--ic-coral)" stroke-width="2.2"/>'
    + brilho4(134, 18, 3.2, 'amarelo', 0.9),

  queme: () => fundoLab()
    + `<path d="${parabola(-44, 44)}" fill="none" stroke="var(--mini-traco)" stroke-opacity="0.45" stroke-width="2.6" stroke-dasharray="4 6" stroke-linecap="round"/>`
    + '<path d="M55 72L37 87" fill="none" stroke="var(--ic-contorno)" stroke-opacity="0.22" stroke-width="15" stroke-linecap="round"/>'
    + '<path d="M54 70L36 85" fill="none" stroke="var(--mini-traco)" stroke-width="13" stroke-linecap="round"/>'
    + risco('M54 70L36 85', 'laranja', 8)
    + risco('M51 71L39 81', 'amarelo', 2.4, 0.75)
    + sombraElipse(80, 81, 24, 3.5, 0.14)
    + '<circle cx="77" cy="47" r="32" fill="var(--ic-ciano)" stroke="var(--mini-traco)" stroke-width="4.5"/>'
    + '<circle cx="77" cy="47" r="27" fill="var(--ic-branco)" stroke="var(--ic-cinza)" stroke-width="1.5"/>'
    + risco(parabola(-22.5, 21.5, 70, 0.045), 'roxo', 6.5)
    + brilho4(110, 22, 4, 'amarelo', 0.95),

  sequencia: () => fundoLab()
    + sombraElipse(80, 86, 48, 3, 0.16)
    + forma('M65 55h29.6v29.6H65z', 'ciano')
    + [1, 2, 3].map((i) => risco(`M${(65 + i * 7.4).toFixed(1)} 55v29.6M65 ${(55 + i * 7.4).toFixed(1)}h29.6`, 'branco', 0.9, 0.48)).join('')
    + forma('M42.8 32.8H65V55H42.8z', 'coral')
    + [1, 2].map((i) => risco(`M${(42.8 + i * 7.4).toFixed(1)} 32.8v22.2M42.8 ${(32.8 + i * 7.4).toFixed(1)}h22.2`, 'branco', 0.9, 0.48)).join('')
    + forma('M65 32.8L87.2 3.2L116.8 25.4L94.6 55Z', 'amarelo')
    + '<path d="M69 32L88 6.8L113 25.8L94 51Z" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.5" stroke-width="1.4"/>'
    + forma('M65 32.8V55H94.6Z', 'branco')
    + '<path d="M65 49h6v6" fill="none" stroke="var(--ic-coral)" stroke-width="1.6"/>'
    + letra(79.8, 76, '16', 16.5)
    + letra(53.9, 49.5, '9', 16.5)
    + letra(91, 35.5, '25', 18),

  barras: () => fundoLab()
    + traco('M14 54H146M14 38H146M14 22H146', 1.2, 0.25, '3 4')
    + [[24, 24, 'ciano'], [54, 42, 'laranja'], [84, 56, 'amarelo'], [114, 33, 'coral']].map(([x, a, c]) =>
      caixaSombra(x, 70 - a, 22, a, 3, 2, 2, 0.18)
      + caixa(x, 70 - a, 22, a, c, 3)
      + topoClaro(x + 3, 70 - a + 2.5, 5, a - 5, 2, 0.35)
      + `<rect x="${x + 3}" y="${70 - a + 2.5}" width="16" height="4" rx="1.5" fill="var(--ic-branco)" fill-opacity="0.45"/>`).join('')
    + risco('M35 42L65 24L95 11L125 32', 'contorno', 2, 0.45)
    + bola(35, 42, 3, 'branco', 'stroke="var(--ic-contorno)" stroke-width="1.4"')
    + bola(65, 24, 3, 'branco', 'stroke="var(--ic-contorno)" stroke-width="1.4"')
    + bola(95, 11, 3.6, 'amarelo', 'stroke="var(--ic-contorno)" stroke-width="1.5"')
    + bola(125, 32, 3, 'branco', 'stroke="var(--ic-contorno)" stroke-width="1.4"')
    + traco('M12 70H148M142 64l6 6-6 6', 2.4)
    + [35, 65, 95, 125].map((x, i) => letra(x, 85, i + 1, 12, 'var(--mini-traco)')).join('')
};
