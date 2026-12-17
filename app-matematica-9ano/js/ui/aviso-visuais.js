// Aviso único "Novos visuais: quer conhecer?" na Início (Etapa 2 do V6, parte C; materiais/plano-visual-v6-escolha.md).
// Quem já usa o app continua na Constelação; o cartão mostra os três visuais e some depois de "Conhecer" ou "Agora não".
import { mostrarAvisoVisuais, marcarAvisoVisuais } from '../db/preferencias.js';
import { VISUAIS } from './visual.js';
import { previaVisualSvg } from './visuais-ilustra.js';

export function cartaoNovosVisuais() {
  if (!mostrarAvisoVisuais()) return '';
  const previas = Object.entries(VISUAIS).map(([id, v]) =>
    `<figure>${previaVisualSvg(id)}<figcaption>${v.nome}</figcaption></figure>`).join('');
  return `<section class="card pilha-sm" data-aviso-visuais aria-label="Novos visuais">
    <strong>Novos visuais: quer conhecer?</strong>
    <p class="pequeno suave">Agora o app tem três visuais. Você pode trocar quando quiser; seus pontos e seu progresso continuam iguais.</p>
    <div class="aviso-visuais__previas">${previas}</div>
    <div class="linha">
      <a class="botao botao--compacto" href="#/visual" data-aviso-visuais-conhecer>Conhecer</a>
      <button type="button" class="botao botao--fantasma botao--compacto" data-aviso-visuais-dispensa>Agora não</button>
    </div>
  </section>`;
}

export function ligarAvisoVisuais(container) {
  const cartao = container.querySelector('[data-aviso-visuais]');
  if (!cartao) return;
  cartao.querySelector('[data-aviso-visuais-conhecer]').addEventListener('click', () => marcarAvisoVisuais());
  cartao.querySelector('[data-aviso-visuais-dispensa]').addEventListener('click', () => {
    marcarAvisoVisuais();
    cartao.remove();
  });
}
