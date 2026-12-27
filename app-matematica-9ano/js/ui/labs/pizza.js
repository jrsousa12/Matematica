// Laboratório "Pizza das frações" (F9.1, L1): arrastar em volta da pizza ou usar − e +, cortar as fatias ao meio e comparar
// duas pizzas. Contas e frases em motor/lab-pizza.js; abas, desafios e moedas na moldura (moldura.js).

import * as M from '../../motor/lab-pizza.js';

export { DESAFIOS } from '../../motor/lab-pizza.js';
export const INICIO = 'Arraste o dedo em volta da pizza, ou use os botões.';
export const estadoInicial = () => ({ p: { n: 3, d: 4 }, q: { n: 2, d: 3 }, duas: false });
export const comecar = (estado, i) => { estado.p = { ...M.DESAFIOS[i].comeco }; };

const C = 110; // centro do desenho (220 x 220)
const ponto = (a, r) => `${(C + r * Math.sin(a)).toFixed(1)} ${(C - r * Math.cos(a)).toFixed(1)}`;
const setor = (a, b, r) => `M${C} ${C}L${ponto(a, r)}A${r} ${r} 0 0 1 ${ponto(b, r)}Z`; // no mínimo 2 fatias: nunca passa de meia volta

function tomates(a, t, d) {
  const lugares = d > 8 ? [[0.5, 66, 7]] : [[0.28, 64, 9], [0.72, 64, 9], [0.5, 38, d > 5 ? 6 : 9]];
  return lugares.map(([f, r, raio]) => { const [x, y] = ponto(a + t * f, r).split(' '); return `<circle cx="${x}" cy="${y}" r="${raio}" fill="var(--lab-tomate)"/>`; }).join('');
}

function svgFatias({ n, d }) {
  const t = (2 * Math.PI) / d;
  const fatias = Array.from({ length: d }, (_, i) => {
    const [a, b] = [i * t, (i + 1) * t];
    if (i >= n) return `<path d="${setor(a, b, 98)}" fill="none" stroke="var(--lab-linha)" stroke-width="2" stroke-dasharray="6 5"/>`;
    return `<g data-fatia><path d="${setor(a, b, 98)}" fill="var(--lab-massa)"/><path d="${setor(a, b, 86)}" fill="var(--lab-queijo)"/>${tomates(a, t, d)}
      <path d="${setor(a, b, 98)}" fill="none" stroke="var(--lab-borda)" stroke-width="3" stroke-linejoin="round"/></g>`;
  });
  return `<circle cx="${C}" cy="${C}" r="106" fill="var(--lab-prato)" stroke="var(--lab-linha)" stroke-width="2"/>${fatias.join('')}`;
}

const htmlFracao = (p) => `<span class="lab-fracao" role="img" aria-label="${p.n} sobre ${p.d}"><b>${p.n}</b><i>${p.d}</i></span>`;

// k: 'p' (a pizza) ou 'q' (a segunda, para comparar)
const htmlPassos = (k, nome) => [['n', 'fatias com pizza', 'Tirar uma fatia', 'Pôr uma fatia'], ['d', 'total de fatias', 'Diminuir o total', 'Aumentar o total']]
  .map(([c, rotulo, menos, mais]) => `<div class="lab-passo"><span>${nome ? `${nome}: ${rotulo}` : rotulo[0].toUpperCase() + rotulo.slice(1)}</span>
    <button type="button" data-passo="${k}${c}-" aria-label="${nome} ${menos}">−</button><b data-valor="${k}${c}"></b><button type="button" data-passo="${k}${c}+" aria-label="${nome} ${mais}">+</button></div>`).join('');

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const duas = explorar && estado.duas;
  const pizza = (k) => `<svg class="lab-pizza" viewBox="0 0 220 220" data-pizza="${k}" role="img"></svg>`;
  palco.innerHTML = `<div class="lab-pizzas ${duas ? 'lab-pizzas--duas' : ''}">${pizza('p')}${duas ? `<span class="lab-sinal"></span>${pizza('q')}` : ''}</div>
    <div class="lab-valores"></div>${htmlPassos('p', duas ? '1ª' : '')}${duas ? htmlPassos('q', '2ª') : ''}`;
  extras.innerHTML = !explorar ? '' : `${duas ? '' : '<button type="button" class="botao botao--secundario" id="lab-cortar">Cortar cada fatia ao meio</button>'}
    <button type="button" class="botao botao--fantasma" id="lab-duas">${duas ? 'Voltar a uma pizza' : 'Comparar com outra pizza'}</button>`;
  const cortar = extras.querySelector('#lab-cortar');

  // Troca só o miolo do desenho e os números: o dedo que arrasta e o botão com foco continuam no lugar
  const pintar = () => {
    palco.querySelectorAll('[data-pizza]').forEach((s) => {
      const p = estado[s.dataset.pizza];
      s.innerHTML = svgFatias(p);
      s.setAttribute('aria-label', `Pizza com ${p.n} de ${p.d} fatias`);
    });
    palco.querySelectorAll('[data-valor]').forEach((b) => { b.textContent = estado[b.dataset.valor[0]][b.dataset.valor[1]]; });
    palco.querySelectorAll('[data-passo]').forEach((b) => {
      const [k, c, s] = b.dataset.passo; const { n, d } = estado[k];
      b.disabled = c === 'n' ? (s === '-' ? n === 0 : n === d) : (s === '-' ? d === M.MINIMO : d === M.MAXIMO);
    });
    const s = M.sinal(estado.p, estado.q);
    if (duas) palco.querySelector('.lab-sinal').textContent = s;
    palco.querySelector('.lab-valores').innerHTML = duas ? `${htmlFracao(estado.p)}<span>${s}</span>${htmlFracao(estado.q)}`
      : `${htmlFracao(estado.p)}<small>${M.emDecimal(estado.p)}</small><small>${M.emPorcento(estado.p)}</small>`;
    if (cortar) cortar.disabled = !M.podeCortar(estado.p);
  };
  const por = (k, n, d) => {
    const antes = estado[k];
    const p = M.ajustar(n, d);
    if (p.n === antes.n && p.d === antes.d) return;
    estado[k] = p;
    pintar();
    mexeu(duas ? M.fraseComparar(estado.p, estado.q) : M.fraseMudou(antes, p));
  };

  palco.querySelectorAll('[data-passo]').forEach((b) => b.addEventListener('click', () => {
    const [k, c, s] = b.dataset.passo; const { n, d } = estado[k]; const v = s === '+' ? 1 : -1;
    if (c === 'n') por(k, n + v, d); else por(k, n, d + v);
  }));
  palco.querySelectorAll('[data-pizza]').forEach((s) => {
    const k = s.dataset.pizza;
    let ultima = 0; // fatia em que o dedo está; 0 = sem arrastar
    const fatia = (e) => { const r = s.getBoundingClientRect(); return M.fatiaNoPonto(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, estado[k].d); };
    s.addEventListener('pointerdown', (e) => {
      s.setPointerCapture(e.pointerId); // o dedo pode sair da pizza sem soltar a fatia
      ultima = fatia(e);
      por(k, M.aoTocar(estado[k], ultima), estado[k].d);
    });
    s.addEventListener('pointermove', (e) => {
      const f = ultima && fatia(e);
      if (!f || f === ultima || M.salto(ultima, f, estado[k].d)) return;
      ultima = f;
      por(k, f, estado[k].d);
    });
    ['pointerup', 'pointercancel'].forEach((ev) => s.addEventListener(ev, () => { ultima = 0; }));
  });
  const remontar = (frase) => { montar(palco, extras, { estado, explorar, mexeu }); mexeu(frase); };
  cortar?.addEventListener('click', () => { const antes = estado.p; estado.p = M.cortarAoMeio(antes); pintar(); mexeu(M.fraseCorte(antes, estado.p)); });
  extras.querySelector('#lab-duas')?.addEventListener('click', () => { estado.duas = !estado.duas; remontar(estado.duas ? M.fraseComparar(estado.p, estado.q) : INICIO); });
  pintar();
}
