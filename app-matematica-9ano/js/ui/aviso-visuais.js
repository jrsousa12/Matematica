// Aviso único na Início sobre os visuais. App de teste: "Novos visuais: quer conhecer?" (Etapa 2 do V6, parte C), que some
// depois de "Conhecer" ou "Agora não". Principal (P1e): quem usava Caderno ou Arquipélago vê uma vez que agora é a Constelação.
import { mostrarAvisoVisuais, marcarAvisoVisuais, mostrarAvisoPassagem, marcarAvisoPassagem } from '../db/preferencias.js';
import { VISUAIS } from './visual.js';
import { previaVisualSvg } from './visuais-ilustra.js';

// No principal (P1e), quem usava Caderno ou Arquipélago vê, uma vez, que agora o app é a Constelação.
function cartaoPassagem() {
  return `<section class="card pilha-sm" data-aviso-passagem aria-label="Visual novo">
    <strong>O app ganhou um visual novo: a Constelação</strong>
    <p class="pequeno suave">Seu progresso, suas moedas e suas medalhas continuam iguais.</p>
    <div class="linha"><button type="button" class="botao botao--compacto" data-aviso-passagem-ok>Entendi</button></div>
  </section>`;
}

export function cartaoNovosVisuais() {
  if (mostrarAvisoPassagem()) return cartaoPassagem();
  if (!mostrarAvisoVisuais()) return '';
  const previas = Object.entries(VISUAIS).map(([id, v]) =>
    `<figure>${previaVisualSvg(id)}<figcaption>${v.nome}</figcaption></figure>`).join('');
  return `<section class="card pilha-sm" data-aviso-visuais aria-label="Novos visuais">
    <strong>Novos visuais: quer conhecer?</strong>
    <p class="pequeno suave">Agora o app tem dois visuais. Você pode trocar quando quiser; seus pontos e seu progresso continuam iguais.</p>
    <div class="aviso-visuais__previas">${previas}</div>
    <div class="linha">
      <a class="botao botao--compacto" href="#/visual" data-aviso-visuais-conhecer>Conhecer</a>
      <button type="button" class="botao botao--fantasma botao--compacto" data-aviso-visuais-dispensa>Agora não</button>
    </div>
  </section>`;
}

export function ligarAvisoVisuais(container) {
  const passagem = container.querySelector('[data-aviso-passagem]');
  passagem?.querySelector('[data-aviso-passagem-ok]').addEventListener('click', () => { marcarAvisoPassagem(); passagem.remove(); });
  const cartao = container.querySelector('[data-aviso-visuais]');
  if (!cartao) return;
  cartao.querySelector('[data-aviso-visuais-conhecer]').addEventListener('click', () => marcarAvisoVisuais());
  cartao.querySelector('[data-aviso-visuais-dispensa]').addEventListener('click', () => {
    marcarAvisoVisuais();
    cartao.remove();
  });
}
