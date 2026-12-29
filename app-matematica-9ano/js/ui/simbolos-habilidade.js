// Símbolos das 59 habilidades (U3 da beleza uniforme, 27/12/2026): azulejo na cor da área (--area-*) e o desenho do assunto.
// Quadro de 48 x 48, só com as cores dos tokens. Desenhos em simbolos-<área>.js, peças em simbolos-pecas.js; prévias aprovadas: materiais/pranchas-simbolos-detalhados/.
import { esc } from './comum.js';
import { COR } from './icones-ilustrados.js';
import { nomeCurto } from './nomes-curtos.js';
import { SIMBOLOS_ALGEBRA } from './simbolos-algebra.js';
import { SIMBOLOS_ESTATISTICA } from './simbolos-estatistica.js';
import { SIMBOLOS_GEOMETRIA } from './simbolos-geometria.js';
import { SIMBOLOS_NUMEROS } from './simbolos-numeros.js';
import { txt } from './simbolos-pecas.js';
import { afinar } from './traco-fino.js';

const K = COR[''];
const JUNTA = 'stroke-linejoin="round" stroke-linecap="round"';

const SIMBOLOS = {
  ...SIMBOLOS_NUMEROS,
  ...SIMBOLOS_ALGEBRA,
  ...SIMBOLOS_GEOMETRIA,
  ...SIMBOLOS_ESTATISTICA
};

export const CODIGOS_COM_SIMBOLO = Object.keys(SIMBOLOS);

// Código sem desenho (habilidade nova): azulejo com "?", e o teste acusa a falta.
export function simboloHabilidade(codigo, classe = '') {
  const area = /^9[NAGME]/.test(codigo) ? codigo[1].toLowerCase() : 'n';
  return afinar(`<svg class="simbolo ${classe}" viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="5.5" width="42" height="41" rx="12" fill="${K}"/><rect class="simbolo__fundo" x="3" y="2" width="42" height="41" rx="12" fill="var(--area-${area})" stroke="${K}" stroke-width="2.4"/><path d="M7.5 12.5a7 7 0 0 1 5.5-6" fill="none" stroke="${COR.br}" stroke-width="2.2" stroke-linecap="round" stroke-opacity=".85"/>${SIMBOLOS[codigo] || txt(24, 31.5, '?', 26)}</svg>`);
}

// Símbolo, nome curto e código: o começo de cada linha em Lições, Colinhas e Treino relâmpago.
export const cabecaHabilidade = (codigo, titulo) => `<span class="hab-cabeca">${simboloHabilidade(codigo)}
  <span class="hab-cabeca__texto"><span class="hab-cabeca__nome">${esc(nomeCurto(codigo, titulo))}</span><small>${esc(codigo)}</small></span></span>`;

const SELO = {
  ouro: ['am', `<path d="m12 5.5 2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="${K}"/>`],
  feito: ['ve', `<path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="${K}" stroke-width="3" ${JUNTA}/>`],
  pratica: ['br', `<path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="${COR.ro}"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="${COR.ro}" stroke-width="2"/>`],
  fechada: ['br', `<path d="M9 11V9a3 3 0 0 1 6 0v2" fill="none" stroke="${K}" stroke-width="2"/><rect x="7" y="11" width="10" height="7" rx="1.5" fill="${K}"/>`]
};

// Selo no canto do símbolo na trilha: estrela (medalha de ouro), certo (dominada), meia volta (em prática), cadeado (fechada).
export function seloDoEstado(estado) {
  if (!SELO[estado]) return '';
  const [cor, desenho] = SELO[estado];
  return afinar(`<svg class="no__selo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.8" fill="${COR[cor]}" stroke="${K}" stroke-width="2.2"/>${desenho}</svg>`);
}
