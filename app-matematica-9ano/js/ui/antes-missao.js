// "Antes da missão" (V6.4): tela curta, de uns 2,5 segundos e pulável, que mostra o plano do dia
// ("Hoje: ... · 8 questões · revisão de 2") para dar sensação de plano de estudo, não de sorteio.

import { resumoDoPlano } from '../motor/treinou.js';
import { minutosDe } from '../motor/continuar.js';
import { esc, plural } from './comum.js';

const vistas = new Set(); // sessões cujo plano já foi mostrado (se o aluno sair e voltar, não repete)

export const precisaAntes = (sessao) => sessao.tipo === 'missao' && sessao.itens.length === 0 && !vistas.has(sessao.id);

export function telaAntes(sessao, titulos) {
  const r = resumoDoPlano(sessao.plano);
  const nomes = r.habilidades.map((h) => esc(titulos.get(h) || h));
  const rev = r.revisao ? `<li>${plural(r.revisao, 'questão de revisão', 'questões de revisão')} do que você já viu</li>` : '';
  return `<div class="pilha antes tela-ceu">
    <div class="pilha-sm centro">
      <span class="rotulo">Plano de hoje</span>
      <h1>${nomes[0]}</h1>
      ${nomes.length > 1 ? `<p class="suave">e mais ${plural(nomes.length - 1, 'habilidade', 'habilidades')}</p>` : ''}
    </div>
    <ul class="lista-simples antes__lista">
      <li>${plural(r.total, 'questão', 'questões')}, cerca de ${minutosDe(r.total)} minutos</li>${rev}
      <li>Errar não tira nada: o erro volta amanhã para você rever</li>
    </ul>
    <button class="botao" id="comecar">Começar</button>
    <div class="antes__tempo" aria-hidden="true"><span></span></div>
  </div>`;
}

// Segue sozinho em 2,5 s, ou já ao tocar em "Começar". Com animações desligadas, espera o toque.
export function ligarAntes(container, sessao, aoSeguir) {
  let seguiu = false;
  const seguir = () => {
    if (seguiu) return;
    seguiu = true;
    vistas.add(sessao.id);
    aoSeguir();
  };
  container.querySelector('#comecar').addEventListener('click', seguir);
  const parado = document.documentElement.dataset.animacoes === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!parado) setTimeout(() => { if (container.isConnected && container.querySelector('#comecar')) seguir(); }, 2500);
}
