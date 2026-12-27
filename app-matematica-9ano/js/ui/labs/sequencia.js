// Laboratório "Pitágoras em ordem" (F9.11, L5): arrastar a ponta do triângulo e ver os quadrados dos lados; nos desafios, pôr
// as etapas em ordem com as setas. Contas, etapas e frases em motor/lab-pitagoras.js.

import * as M from '../../motor/lab-pitagoras.js';
import { copiar } from '../../motor/lab-numeros.js';
import { esc } from '../comum.js';
import { arrastar, htmlPasso, ligarPassos, porValor } from './pecas.js';

export { DESAFIOS } from '../../motor/lab-pitagoras.js';
export const INICIO = 'Arraste a ponta do triângulo, ou use os botões.';
export const inicio = (estado) => (estado.demonstrar ? 'O quadrado grande e os 4 triângulos são os mesmos nos dois desenhos. O que sobra é igual: a² = b² + c².' : INICIO);
export const estadoInicial = () => ({ p: { b: 4, c: 3 }, demonstrar: false });
export const comecar = (estado, i) => { estado.desafio = M.DESAFIOS[i]; estado.p = copiar(M.DESAFIOS[i].comeco); };

const poligono = (pontos, cor, extra = '') => `<path d="M${pontos.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="var(${cor})" ${extra}/>`;
const rotulo = (x, y, t, cor = '--lab-sobre') => `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(${cor})">${t}</text>`;

// Triângulo no meio e um quadrado em cada lado. Lados grandes encolhem a escala para caber
function svgTriangulo({ b, c }) {
  const u = Math.min(14, 300 / (b + 2 * c), 282 / (2 * b + c));
  const [B, C] = [b * u, c * u];
  const [x0, y0] = [(320 - B - 2 * C) / 2 + C, (290 - 2 * B - C) / 2 + B + C]; // ângulo reto: b para a direita, c para cima
  const [P, Q] = [[x0 + B, y0], [x0, y0 - C]]; // pontas de b e de c
  const hip = [P, Q, [Q[0] + C, Q[1] - B], [P[0] + C, P[1] - B]];
  return `${poligono([[x0, y0], P, [x0 + B, y0 + B], [x0, y0 + B]], '--lab-a')}${poligono([[x0, y0], Q, [x0 - C, y0 - C], [x0 - C, y0]], '--lab-c')}${poligono(hip, '--lab-b')}
    ${poligono([[x0, y0], P, Q], '--cor-superficie', 'stroke="var(--cor-texto)" stroke-width="3" stroke-linejoin="round"')}
    <path d="M${x0 + 9} ${y0}v-9h-9" fill="none" stroke="var(--cor-texto)" stroke-width="2"/>
    ${B < 22 ? '' : rotulo(x0 + B / 2, y0 + B / 2, b * b)}${C < 22 ? '' : rotulo(x0 - C / 2, y0 - C / 2, c * c)}${rotulo((P[0] + Q[0] + C) / 2, (P[1] + Q[1] - B) / 2, b * b + c * c)}`;
}

// A demonstração: o mesmo quadrado de lado b + c com os mesmos 4 triângulos, arrumados de dois jeitos
function svgDemonstracao() {
  const [b, c] = [84, 52]; const l = b + c;
  const quadro = (x, miolo) => `<g transform="translate(${x} 8)"><rect width="${l}" height="${l}" fill="var(--cor-superficie)"/>${miolo}<rect width="${l}" height="${l}" fill="none" stroke="var(--cor-texto)" stroke-width="2.5"/></g>`;
  const tri = (pontos) => poligono(pontos, '--lab-prato', 'stroke="var(--cor-texto)" stroke-width="1.5"');
  const um = poligono([[b, 0], [l, b], [c, l], [0, c]], '--lab-b') + tri([[0, 0], [b, 0], [0, c]]) + tri([[l, 0], [l, b], [b, 0]]) + tri([[l, l], [c, l], [l, b]]) + tri([[0, l], [0, c], [c, l]]) + rotulo(l / 2, l / 2, 'a²');
  const dois = poligono([[0, 0], [b, 0], [b, b], [0, b]], '--lab-a') + poligono([[b, b], [l, b], [l, l], [b, l]], '--lab-c')
    + tri([[b, 0], [l, 0], [l, b]]) + tri([[b, 0], [l, b], [b, b]]) + tri([[0, b], [b, b], [b, l]]) + tri([[0, b], [b, l], [0, l]]) + rotulo(b / 2, b / 2, 'b²') + rotulo(b + c / 2, b + c / 2, 'c²');
  return `${quadro(14, um)}${quadro(170, dois)}`;
}

// Triângulo do problema, com a medida que falta marcada com "?"
function svgProblema(qual) {
  const [lb, lc, la] = qual === 'hipotenusa' ? ['8 cm', '6 cm', '?'] : ['?', '5 cm', '13 cm'];
  return `<path d="M100 130H232L100 34Z" fill="var(--lab-prato)" stroke="var(--cor-texto)" stroke-width="3" stroke-linejoin="round"/><path d="M112 130v-12h-12" fill="none" stroke="var(--cor-texto)" stroke-width="2"/>
    ${rotulo(166, 146, lb, '--cor-texto')}${rotulo(74, 82, lc, '--cor-texto')}${rotulo(190, 72, la, '--cor-texto')}`;
}

function montarOrdem(palco, estado, mexeu) {
  const { desenho, etapas } = estado.desafio;
  const nomes = { hipotenusa: 'Triângulo retângulo com catetos de 6 cm e 8 cm', cateto: 'Triângulo retângulo com hipotenusa de 13 cm e um cateto de 5 cm', demonstracao: 'O mesmo quadrado arrumado de dois jeitos, com os mesmos 4 triângulos' };
  palco.innerHTML = `<svg class="lab-desenho" viewBox="0 0 320 156" role="img" aria-label="${nomes[desenho]}">${desenho === 'demonstracao' ? svgDemonstracao() : svgProblema(desenho)}</svg><ol class="lab-ordem"></ol>`;
  const lista = palco.querySelector('ol');
  const pintar = () => {
    lista.innerHTML = estado.p.ordem.map((e, i) => `<li><span>${i + 1}. ${esc(etapas[e])}</span>
      <button type="button" class="lab-tecla" data-mover="${i}" data-v="-1" aria-label="Subir a ${i + 1}ª etapa" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="lab-tecla" data-mover="${i}" data-v="1" aria-label="Descer a ${i + 1}ª etapa" ${i === etapas.length - 1 ? 'disabled' : ''}>↓</button></li>`).join('');
  };
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mover]');
    if (!b) return;
    const [i, v] = [Number(b.dataset.mover), Number(b.dataset.v)];
    estado.p = { ordem: M.trocar(estado.p.ordem, i, v) };
    pintar();
    // O foco acompanha a etapa que andou; na ponta, passa para a outra seta
    const [mesma, outra] = [v, -v].map((s) => lista.querySelector(`[data-mover="${i + v}"][data-v="${s}"]`));
    (mesma.disabled ? outra : mesma).focus();
    mexeu('');
  });
  pintar();
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  if (!explorar) { montarOrdem(palco, estado, mexeu); return; }
  if (!estado.p.b) estado.p = { b: 4, c: 3 }; // voltou dos desafios
  palco.innerHTML = estado.demonstrar ? `<svg class="lab-desenho" viewBox="0 0 320 156" role="img" aria-label="O mesmo quadrado arrumado de dois jeitos, com os mesmos 4 triângulos">${svgDemonstracao()}</svg>`
    : `<svg class="lab-desenho lab-arrasta" viewBox="0 0 320 290" role="img"></svg><p class="lab-conta"></p>${htmlPasso('b', 'Cateto b')}${htmlPasso('c', 'Cateto c')}`;
  extras.innerHTML = `<button type="button" class="botao botao--secundario" id="lab-porque">${estado.demonstrar ? 'Voltar ao triângulo' : 'Ver por que funciona'}</button>`;
  extras.querySelector('#lab-porque').addEventListener('click', () => {
    estado.demonstrar = !estado.demonstrar;
    montar(palco, extras, { estado, explorar, mexeu });
    mexeu(inicio(estado));
    extras.querySelector('#lab-porque').focus();
  });
  if (estado.demonstrar) return;
  const svg = palco.querySelector('svg');
  const pintar = () => {
    const { p } = estado;
    svg.innerHTML = svgTriangulo(p);
    svg.setAttribute('aria-label', `Triângulo retângulo com catetos ${p.b} e ${p.c} e um quadrado em cada lado`);
    palco.querySelector('.lab-conta').textContent = `a = √${M.quadrado(p)} ${M.hipotenusa(p)}`;
    ['b', 'c'].forEach((k) => porValor(palco, k, p[k], p[k] === M.CATETO.min, p[k] === M.CATETO.max));
  };
  const por = (b, c) => {
    const novo = M.ajustar(b, c);
    if (novo.b === estado.p.b && novo.c === estado.p.c) return;
    estado.p = novo;
    pintar();
    mexeu(M.fraseMudou(novo));
  };
  ligarPassos(palco, (k, v) => por(estado.p.b + (k === 'b' ? v : 0), estado.p.c + (k === 'c' ? v : 0)));
  // O que conta é quanto o dedo andou desde o toque: para a direita cresce b, para cima cresce c
  let base;
  arrastar(svg, (x, y, comeco) => {
    if (comeco) base = { x, y, ...estado.p };
    por(base.b + Math.round((x - base.x) / 14), base.c - Math.round((y - base.y) / 14));
  });
  pintar();
}
