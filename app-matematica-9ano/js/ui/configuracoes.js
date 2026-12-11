// Configurações (V6.2b e V6.8), aberta pela engrenagem do Perfil: letra, som, vibração, animações e alto contraste.
// Tudo vale só para este aparelho (js/db/preferencias.js). "Visual do app" entra na Etapa 2 (plano do visual V6).
import { lerPreferencia, gravarPreferencia } from '../db/preferencias.js';
import { cartaoAjustes, ligarAjustes, aplicarPreferencias } from './ajustes.js';
import { perguntarVersao } from './aviso-versao.js';

const ITENS = [
  ['som', 'Som', 'Sons de acerto e de erro. O simulado fica sempre em silêncio.'],
  ['vibracao', 'Vibração', 'Vibra de leve no acerto, no nível novo e na habilidade dominada. Só em celulares que vibram (Android).'],
  ['animacoes', 'Animações', 'Movimentos e transições. Desligue se incomodam.'],
  ['contraste', 'Alto contraste', 'Cores mais fortes e contornos mais grossos, para ler melhor.']
];

function cartaoItem([nome, titulo, ajuda]) {
  const ligado = lerPreferencia(nome);
  return `<section class="card pilha-sm">
    <h2>${titulo}</h2>
    <p class="pequeno suave">${ajuda}</p>
    <div class="opcoes-letra opcoes-2" role="group" aria-label="${titulo}">
      <button type="button" class="botao botao--secundario botao--compacto" data-pref="${nome}" data-valor="sim"
        aria-pressed="${ligado}">Ligado</button>
      <button type="button" class="botao botao--secundario botao--compacto" data-pref="${nome}" data-valor="nao"
        aria-pressed="${!ligado}">Desligado</button>
    </div>
  </section>`;
}

export async function render(container) {
  const versao = await perguntarVersao();
  container.innerHTML = `
    <div class="pilha grade-2">
      <div class="grade-2__inteiro"><a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar ao Perfil</a></div>
      <h1 class="grade-2__inteiro">Configurações</h1>
      ${cartaoAjustes()}
      ${ITENS.map(cartaoItem).join('')}
      <p class="pequeno suave grade-2__inteiro">Estes ajustes ficam guardados só neste aparelho.</p>
      ${versao ? `<p class="pequeno suave grade-2__inteiro" id="versao-app">Versão do app: ${versao}</p>` : ''}
    </div>`;
  ligarAjustes(container);
  container.querySelectorAll('[data-pref]').forEach((botao) => botao.addEventListener('click', () => {
    const { pref, valor } = botao.dataset;
    gravarPreferencia(pref, valor === 'sim');
    aplicarPreferencias();
    container.querySelectorAll(`[data-pref="${pref}"]`)
      .forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  }));
}
