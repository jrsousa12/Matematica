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

// A carta gira e mostra a resposta no verso (27/12/2026). "Já sei" e "Próxima" só aparecem depois de virar, para o aluno
// pensar antes. Só a face da frente fica para o leitor de tela.
export async function render(container) {
  let bim = 0;
  let idx = 0;
  const sabidas = new Set();

  const desenhar = (focar = false) => {
    const lista = bim ? BARALHO.filter((c) => c.b === bim) : BARALHO;
    idx = idx % lista.length;
    const carta = lista[idx];
    const face = (tras, rotulo, texto, dica) => `<span class="flashcard__face${tras ? ' flashcard__face--tras' : ''}" aria-hidden="${tras}">
      <span class="rotulo">${rotulo}</span><strong>${potencias(texto)}</strong><span class="pequeno suave">${dica}</span></span>`;
    container.innerHTML = `<div class="pilha">
      <h1 class="sr">Flashcards</h1>
      <div class="flashcard-filtros">${[0, 1, 2, 3, 4].map((n) => `<button type="button" class="botao botao--compacto ${bim === n ? '' : 'botao--fantasma'}" data-bim="${n}">${n ? `${n}º Bim.` : 'Todos'}</button>`).join('')}</div>
      <p class="pequeno suave centro" id="fc-conta">${carta.b}º Bimestre · Carta ${idx + 1} de ${lista.length}${sabidas.has(carta.f) ? ' · Já sei' : ''}</p>
      <button type="button" class="flashcard" id="fc-carta" aria-live="polite"><span class="flashcard__miolo">
        ${face(false, 'Pergunta', carta.f, 'Toque para virar')}${face(true, 'Resposta', carta.v, 'Toque para voltar à pergunta')}</span></button>
      <button type="button" class="botao" id="fc-virar">Virar a carta</button>
      <div class="linha linha--entre" id="fc-depois" hidden>
        <button type="button" class="botao botao--secundario" id="fc-sei">Já sei</button>
        <button type="button" class="botao" id="fc-prox">Próxima carta</button>
      </div></div>`;
    const el = (id) => container.querySelector(id);
    const virar = () => {
      const virada = el('#fc-carta').classList.toggle('flashcard--verso');
      container.querySelectorAll('.flashcard__face').forEach((f, i) => f.setAttribute('aria-hidden', String((i === 1) !== virada)));
      el('#fc-virar').hidden = virada;
      el('#fc-depois').hidden = !virada;
    };
    const avancar = () => { idx += 1; desenhar(true); };
    el('#fc-carta').onclick = virar;
    el('#fc-virar').onclick = () => { virar(); el('#fc-prox').focus({ preventScroll: true }); };
    el('#fc-prox').onclick = avancar;
    el('#fc-sei').onclick = () => { sabidas.add(carta.f); avancar(); };
    container.querySelectorAll('[data-bim]').forEach((b) => { b.onclick = () => { bim = +b.dataset.bim; idx = 0; desenhar(); }; });
    if (focar) el('#fc-virar').focus({ preventScroll: true });
  };
  desenhar();
}
