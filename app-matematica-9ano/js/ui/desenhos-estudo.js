// Desenhos das telas de estudo (U4 da beleza uniforme, 28/12/2026): atividades de casa, tabelas, bilhete do
// simulado e os quadros de "Comparar". Mesmo estilo de icones-ilustrados.js (48 x 48). Prévia: materiais/pranchas-listas/.
import { COR, forma, sombra, risco, brilho, bola, caixa, estrela, quadro } from './icones-ilustrados.js';

const letra = (x, y, t, n, cor = '') =>
  `<text x="${x}" y="${y}" font-size="${n}" style="font-family:var(--fonte-titulo);font-weight:var(--peso-titulo)" text-anchor="middle" fill="${COR[cor]}">${t}</text>`;
const pessoa = (x, y, r, cor, roupa) =>
  forma(`M${x - r * 1.6} ${y + r * 3.4}c0-${r * 1.6} ${r * 0.6}-${r * 2.2} ${r * 1.6}-${r * 2.2}s${r * 1.6} ${r * 0.6} ${r * 1.6} ${r * 2.2}z`, roupa) + bola(x, y, r, cor);
const caixote = forma('M24 5l18 8v21l-18 10L6 34V13z', 'la') + forma('M24 5l18 8-18 9L6 13z', 'am') + sombra('M24 22l18-9v21L24 44z', 0.2)
  + risco('M24 22v22', '', 2.4) + risco('M15 9l18 8.5v7', 'br', 3) + brilho('M10 19v11', 2, 0.6);

const DESENHOS = {
  barbante: forma('M8 38V15.5L38 38z', 'am') + sombra('M38 38H20c4-2 6-5 7-8.2z', 0.16) + risco('M8 31h7v7', '', 2.2) + bola(8, 38, 3.6, 'co')
    + bola(8, 15.5, 3.6, 'co') + bola(38, 38, 3.6, 'co') + risco('M11 13c6-8 10 3 15-3s9 0 14-4', 'br', 2.6),
  etiqueta: forma('M5 25L24 6h15a3 3 0 0 1 3 3v15L23 43z', 've') + sombra('M42 12v12L23 43l-5-5c12-6 20-15 24-26z', 0.18) + bola(35, 13, 3, 'br', 2)
    + letra(23.5, 31, '%', 18, 'br') + brilho('M12 21L24 9'),
  caixote,
  familia: pessoa(12, 17, 5, 'ci', 'ro') + pessoa(36, 17, 5, 'co', 've') + pessoa(24, 20, 6, 'am', 'la'),
  bilhete: forma('M4 13h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8z', 'am') + sombra('M34 13h10v7a4 4 0 0 0 0 8v7H28c4-6 6-14 6-22z', 0.16)
    + risco('M16 16v3M16 23v3M16 30v3', '', 2.2) + letra(30, 29.5, 'S-7', 14) + brilho('M8 16.5h4'),
  diario: caixa(9, 5, 30, 38, 'co', 4) + caixa(14, 5, 25, 38, 'br', 4) + sombra('M31 5h4a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4h-8c5-10 6-26 4-38z', 0.12)
    + risco('M20 15h13M20 22h13M20 29h7', 'cz', 2.6) + risco('M6 13h6M6 24h6M6 35h6', '', 2.6),
  dez: letra(18, 36, '10', 26, 'br') + letra(38, 23, 'n', 18, 'am'),
  raiz: risco('M5 26l5-3 7 15L25 9h18', 'br', 4) + letra(33, 36, '49', 20, 'am')
};

const eixo = 'M8 6v34h34';
const colunas = (alturas, cor) => alturas.map((a, i) => caixa(6 + i * 10, 42 - a, 7, a, cor, 1.5)).join('');
const COMPARA = {
  afim: risco(eixo, '', 2.4) + risco('M11 35L38 10', 'ro', 4),
  quadratica: risco(eixo, '', 2.4) + risco('M12 10c5 32 18 32 24 0', 'co', 4),
  simples: colunas([12, 18, 24, 30], 'ci'),
  compostos: colunas([12, 18, 26, 38], 'la'),
  media: forma('M24 27l6 12H18z', 'ro') + risco('M7 26h34', '', 3.2) + bola(13, 20, 4.2, 'ci') + bola(24, 20, 4.2, 'ci') + bola(35, 20, 4.2, 'ci'),
  mediana: bola(7, 24, 3, 'ci') + bola(15, 24, 4, 'ci') + bola(24, 24, 5.5, 'co') + bola(34, 24, 3.8, 'ci') + bola(42, 24, 3, 'ci') + risco('M24 10v5M24 33v5', 'co', 3),
  moda: caixa(6, 29, 10, 11, 'ci', 1.5) + caixa(19, 18, 10, 22, 'co', 1.5) + caixa(32, 24, 10, 16, 'ci', 1.5) + risco('M4 41h40', '', 2.6) + estrela(24, 9.5, 7.5, 'am', 2),
  perimetro: '<rect x="8" y="11" width="32" height="26" fill="none" stroke="var(--ic-coral)" stroke-width="4.5" stroke-dasharray="7 4"/>',
  area: caixa(8, 11, 32, 26, 'am', 2) + risco('M18.7 11v26M29.3 11v26M8 24h32', '', 1.8),
  volume: caixote
};

export const desenhoEstudo = (nome) => quadro(DESENHOS[nome]);
export const desenhoComparar = (nome) => quadro(COMPARA[nome]);
// Azulejo de céu (o mesmo dos blocos de Praticar e Estudar) com o desenho dentro.
export const azulejo = (svg, classe = '') => `<span class="bloco-aba__icone ${classe}" aria-hidden="true">${svg}</span>`;
