// Flashcards de estudo rápido do 9º ano (F4.3).

import { esc } from './comum.js';

const BARALHO = [
  { b: 1, f: 'Potência com expoente negativo: a^(-n)', v: 'Inverte a base: 1 / a^n (com a ≠ 0).' },
  { b: 1, f: 'Notação científica', v: 'Forma a × 10^n, com 1 ≤ |a| < 10 e n inteiro.' },
  { b: 1, f: 'Porcentagem de aumento (+p%)', v: 'Multiplique o valor por (1 + p/100).' },
  { b: 1, f: 'Porcentagem de desconto (-p%)', v: 'Multiplique o valor por (1 - p/100).' },
  { b: 2, f: 'Função afim: f(x) = ax + b', v: 'Gráfico é uma reta. "a" é a inclinação e "b" é onde corta o eixo y.' },
  { b: 2, f: 'Equação do 2º grau: Δ (discriminante)', v: 'Δ = b² - 4ac. Se Δ > 0 há 2 raízes reais; Δ = 0 há 1; Δ < 0 nenhuma real.' },
  { b: 2, f: 'Fórmula de Bhaskara', v: 'x = (-b ± √Δ) / (2a).' },
  { b: 3, f: 'Teorema de Pitágoras', v: 'No triângulo retângulo: hipotenusa² = cateto1² + cateto2².' },
  { b: 3, f: 'Soma dos ângulos internos de um triângulo', v: 'Sempre igual a 180°.' },
  { b: 3, f: 'Área do círculo', v: 'A = π × r² (e comprimento C = 2 × π × r).' },
  { b: 4, f: 'Volume do cilindro', v: 'V = π × r² × h (área da base × altura).' },
  { b: 4, f: 'Probabilidade de um evento', v: 'P(E) = casos favoráveis / total de casos possíveis.' }
];

// "a^(-n)" e "10^n" viram expoente de verdade (depois de escapar o texto)
export const potencias = (t) => esc(t).replace(/\^(?:\(([^)]*)\)|([\w-]+))/g, (_, comParenteses, solto) => `<sup>${(comParenteses ?? solto).replace(/-/g, '−')}</sup>`);

export async function render(container) {
  let bim = 0;
  let idx = 0;
  let virada = false;
  const sabidas = new Set();

  const desenhar = () => {
    const lista = bim ? BARALHO.filter((c) => c.b === bim) : BARALHO;
    idx = idx % lista.length;
    const carta = lista[idx];
    container.innerHTML = `<div class="pilha">
      <h1 class="sr">Flashcards</h1>
      <div class="linha">${[0, 1, 2, 3, 4].map((n) => `<button type="button" class="botao botao--compacto ${bim === n ? '' : 'botao--fantasma'}" data-bim="${n}">${n ? `${n}º Bim.` : 'Todos'}</button>`).join('')}</div>
      <section class="card flashcard ${virada ? 'flashcard--verso' : ''}" id="fc-carta" tabindex="0">
        <span class="rotulo">${carta.b}º Bimestre · Carta ${idx + 1} de ${lista.length}${sabidas.has(carta.f) ? ' · Já sei' : ''}</span>
        <h2>${potencias(virada ? carta.v : carta.f)}</h2>
        <p class="pequeno suave">${virada ? 'Toque para voltar à pergunta' : 'Toque para ver a resposta'}</p>
      </section>
      <div class="linha linha--entre">
        <button type="button" class="botao botao--secundario" id="fc-sei">Já sei</button>
        <button type="button" class="botao" id="fc-prox">Próxima carta</button>
      </div></div>`;
    container.querySelector('#fc-carta').onclick = () => { virada = !virada; desenhar(); };
    container.querySelector('#fc-prox').onclick = () => { idx = (idx + 1) % lista.length; virada = false; desenhar(); };
    container.querySelector('#fc-sei').onclick = () => { sabidas.add(carta.f); idx = (idx + 1) % lista.length; virada = false; desenhar(); };
    container.querySelectorAll('[data-bim]').forEach((b) => { b.onclick = () => { bim = +b.dataset.bim; idx = 0; virada = false; desenhar(); }; });
  };
  desenhar();
}
