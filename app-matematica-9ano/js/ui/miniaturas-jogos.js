// Desenhos V2.1 (160 x 90) dos jogos rápidos (no céu).

import { caixa, caixaSombra, topoClaro, bola, forma, risco, letra, sombraElipse, estrela, brilho4, fundoJogo } from './miniaturas-base.js';

export const JOGOS = {
  decida: () => fundoJogo('<path d="M18 14L44 26M118 68L142 74" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="2 3"/>')
    + `<g transform="rotate(-9 80 46)">${caixaSombra(51, 14, 54, 62, 9, 2, 4, 0.25)}${caixa(51, 14, 54, 62, 'roxo', 9)}</g>`
    + `<g transform="rotate(6 80 46)">${caixa(53, 14, 54, 62, 'ciano', 9)}</g>`
    + caixaSombra(53, 14, 54, 62, 9, 0, 5, 0.28)
    + caixa(53, 14, 54, 62, 'branco', 9)
    + '<rect x="57.5" y="18.5" width="45" height="53" rx="6" fill="none" stroke="var(--ic-cinza)" stroke-width="1.5"/>'
    + letra(80, 52, '√2', 23)
    + brilho4(98, 22, 3.2, 'amarelo', 0.9)
    + sombraElipse(26, 65, 13, 3.5, 0.3)
    + bola(26, 47, 17, 'contorno')
    + bola(26, 44.5, 17, 'coral')
    + '<circle cx="26" cy="44.5" r="13.5" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.35" stroke-width="1.5"/>'
    + risco('M20 38.5l12 12M32 38.5l-12 12', 'contorno', 3.8)
    + sombraElipse(134, 65, 13, 3.5, 0.3)
    + bola(134, 47, 17, 'contorno')
    + bola(134, 44.5, 17, 'verde')
    + '<circle cx="134" cy="44.5" r="13.5" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.35" stroke-width="1.5"/>'
    + risco('M126 45.5l6 6 10-12', 'contorno', 3.8),

  memoria: () => fundoJogo()
    + sombraElipse(80, 81, 68, 4.5, 0.28)
    + caixa(7, 20, 34, 54, 'roxo', 6)
    + '<rect x="10.5" y="23.5" width="27" height="47" rx="4" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.32" stroke-width="1.3" stroke-dasharray="3 2"/>'
    + estrela(24, 47, 10, 'amarelo')
    + caixa(119, 20, 34, 54, 'roxo', 6)
    + '<rect x="122.5" y="23.5" width="27" height="47" rx="4" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.32" stroke-width="1.3" stroke-dasharray="3 2"/>'
    + estrela(136, 47, 10, 'amarelo')
    + '<rect x="41" y="6" width="78" height="64" rx="11" fill="var(--ic-amarelo)" fill-opacity="0.16"/>'
    + caixaSombra(44, 10, 34, 56, 6, 0, 4, 0.28)
    + caixa(44, 10, 34, 56, 'branco', 6)
    + '<rect x="47.5" y="13.5" width="27" height="49" rx="4" fill="none" stroke="var(--ic-ciano)" stroke-width="1.6"/>'
    + letra(61, 45, '2³', 21)
    + caixaSombra(82, 10, 34, 56, 6, 0, 4, 0.28)
    + caixa(82, 10, 34, 56, 'branco', 6)
    + '<rect x="85.5" y="13.5" width="27" height="49" rx="4" fill="none" stroke="var(--ic-amarelo)" stroke-width="1.6"/>'
    + letra(99, 46, '8', 24)
    + risco('M61 73c10 10 28 10 38 0', 'amarelo', 4.5, 0.4)
    + risco('M61 73c10 10 28 10 38 0', 'amarelo', 2.4)
    + brilho4(80, 79, 4, 'branco', 0.9)
    + brilho4(80, 12, 3.6, 'amarelo', 0.95),

  mitos: () => fundoJogo()
    + '<path d="M17 14h130a9 9 0 0 1 9 9v38a9 9 0 0 1-9 9H62L46 86V70H17a9 9 0 0 1-9-9V23a9 9 0 0 1 9-9z" fill="var(--ic-contorno)" fill-opacity="0.28"/>'
    + forma('M15 10h130a9 9 0 0 1 9 9v38a9 9 0 0 1-9 9H60L44 82V66H15a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z', 'branco')
    + '<rect x="11" y="15" width="54" height="46" rx="6" fill="var(--ic-ciano)" fill-opacity="0.16"/>'
    + '<rect x="95" y="15" width="54" height="46" rx="6" fill="var(--ic-coral)" fill-opacity="0.16"/>'
    + topoClaro(16, 13, 128, 5, 3, 0.55)
    + letra(37, 43, '(a+b)²', 13)
    + letra(123, 43, 'a²+b²', 13)
    + risco('M80 17v4M80 55v4M63 38h-3M97 38h3', 'amarelo', 2, 0.9)
    + bola(80, 39.5, 13.5, 'contorno')
    + bola(80, 38, 13.5, 'amarelo')
    + '<circle cx="80" cy="38" r="10.5" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.55" stroke-width="1.4"/>'
    + letra(80, 45.5, '?', 21)
    + brilho4(91, 26, 3.2, 'branco', 0.9),

  classifique: () => fundoJogo()
    + risco('M50 3v5M41 11l3 3M59 11l-3 3', 'amarelo', 1.8, 0.75)
    + risco('M110 3v5M101 11l3 3M119 11l-3 3', 'ciano', 1.8, 0.75)
    + forma('M50 10L65 34H35Z', 'amarelo')
    + '<path d="M50 15L55 24H45Z" fill="var(--ic-branco)" fill-opacity="0.45"/>'
    + bola(110, 22, 12.5, 'ciano')
    + sombraElipse(50, 82.5, 22, 3.2, 0.3)
    + sombraElipse(110, 82.5, 22, 3.2, 0.3)
    + forma('M24 46h52l-5 35H29z', 'laranja')
    + '<path d="M29 50h12l-3 28h-6z" fill="var(--ic-branco)" fill-opacity="0.22"/>'
    + caixa(21, 41, 58, 9, 'amarelo', 3)
    + topoClaro(24, 42.5, 52, 3, 2, 0.45)
    + forma('M50 56L59.5 72H40.5Z', 'branco')
    + forma('M84 46h52l-5 35H89z', 'laranja')
    + '<path d="M89 50h12l-3 28h-6z" fill="var(--ic-branco)" fill-opacity="0.22"/>'
    + caixa(81, 41, 58, 9, 'amarelo', 3)
    + topoClaro(84, 42.5, 52, 3, 2, 0.45)
    + bola(110, 65, 8.5, 'branco'),

  pistas: () => fundoJogo()
    + '<circle cx="117" cy="45" r="37" fill="var(--ic-amarelo)" fill-opacity="0.16"/>'
    + '<circle cx="117" cy="45" r="32" fill="none" stroke="var(--ic-amarelo)" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="3 4"/>'
    + caixaSombra(12, 9, 64, 21, 6, 0, 2.5, 0.25)
    + caixa(12, 9, 64, 21, 'branco', 6)
    + bola(24, 19.5, 7, 'ciano', 'stroke="var(--ic-contorno)" stroke-width="1.6"')
    + letra(24, 23.5, '1', 11)
    + risco('M37 17h29M37 22.5h18', 'cinza', 3.5)
    + caixaSombra(12, 34, 64, 21, 6, 0, 2.5, 0.25)
    + caixa(12, 34, 64, 21, 'branco', 6)
    + bola(24, 44.5, 7, 'amarelo', 'stroke="var(--ic-contorno)" stroke-width="1.6"')
    + letra(24, 48.5, '2', 11)
    + risco('M37 42h24M37 47.5h14', 'cinza', 3.5)
    + caixaSombra(12, 59, 64, 21, 6, 0, 2.5, 0.28)
    + caixa(12, 59, 64, 21, 'roxo', 6)
    + topoClaro(16, 61.5, 56, 3.5, 2, 0.25)
    + bola(24, 69.5, 7, 'contorno', 'stroke="var(--ic-branco)" stroke-width="1.3"')
    + letra(24, 73.5, '3', 11, 'var(--ic-branco)')
    + risco('M37 69.5h22', 'branco', 3.2, 0.5)
    + sombraElipse(117, 77, 20, 3.8, 0.32)
    + bola(117, 46.5, 27, 'contorno')
    + bola(117, 44.5, 27, 'amarelo')
    + '<circle cx="117" cy="44.5" r="22.5" fill="none" stroke="var(--ic-branco)" stroke-opacity="0.55" stroke-width="1.8"/>'
    + letra(117, 58, '?', 38)
    + brilho4(142, 23, 4, 'amarelo', 0.95),

  reta: () => fundoJogo()
    + [0, 1, 2, 3].map((n) => risco(`M${18 + n * 38} 12v48`, 'branco', 1, 0.14)).join('')
    + risco('M10 66.5H150', 'contorno', 5, 0.35)
    + risco('M10 64.5H150M144 58.5l6 6-6 6', 'branco', 3)
    + [0, 1, 2, 3].map((n) => risco(`M${18 + n * 38} 59.5v10`, 'branco', 2.8) + letra(18 + n * 38, 84.5, n, 14, 'var(--ic-branco)')).join('')
    + [0, 1, 2].map((n) => risco(`M${37 + n * 38} 62v5`, 'ciano', 1.8, 0.7)).join('')
    + [[37, '½', 'ciano', 32, 18], [72, '√2', 'amarelo', 32, 17.5], [113, '2,5', 'laranja', 34, 15]].map(([x, t, c, w, fs]) =>
      `<path d="M${x} 61l-6-11h-${(w - 12) / 2}V13h${w}v37h-${(w - 12) / 2}z" fill="var(--ic-contorno)" fill-opacity="0.3"/>`
      + forma(`M${x} 59l-6-11h-${(w - 12) / 2}V11h${w}v37h-${(w - 12) / 2}z`, c)
      + `<rect x="${x - w / 2 + 3}" y="13.5" width="${w - 6}" height="5" rx="2" fill="var(--ic-branco)" fill-opacity="0.38"/>`
      + letra(x, 36.5, t, fs)
      + bola(x, 64.5, 3, c, 'stroke="var(--ic-branco)" stroke-width="1.3"')).join('')
};
