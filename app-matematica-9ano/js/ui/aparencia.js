// Escolha de pele e cabelo do astronauta (P4c): o mesmo bloco serve ao passo 3 do cadastro e ao cartão de Configurações.
// Cada toque grava no aparelho e repinta o astronauta de prévia na hora.
import { PELES, CABELOS } from '../motor/aparencia.js';
import { lerAparencia, gravarAparencia } from '../db/aparencia.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { esc } from './comum.js';

const bolinhas = (lista, tipo, atual) => lista.map((o) => `<button type="button" class="apar__cor" data-apar="${tipo}" data-id="${o.id}"
  style="background:${o.cor}" aria-label="${esc(o.nome)}" aria-pressed="${o.id === atual}"></button>`).join('');

// Pele e cabelo, com títulos ligados aos grupos (leitor de tela). sufixo evita ids repetidos se houver dois blocos na tela.
export function htmlEscolhaAparencia(sufixo = '') {
  const a = lerAparencia();
  return `<div class="apar__grupo"><b id="apar-pele${sufixo}">Pele</b>
      <div class="apar__cores" role="group" aria-labelledby="apar-pele${sufixo}">${bolinhas(PELES, 'pele', a.pele)}</div></div>
    <div class="apar__grupo"><b id="apar-cabelo${sufixo}">Cabelo</b>
      <div class="apar__cores" role="group" aria-labelledby="apar-cabelo${sufixo}">${bolinhas(CABELOS, 'cabelo', a.cabelo)}</div></div>`;
}

// Desenha o astronauta de prévia (pose, classe do tamanho) dentro de `onde` e o repinta a cada escolha em `raiz`.
export async function ligarAparencia(raiz, onde, pose = 'feliz') {
  const texto = await carregarPose(pose);
  const pintar = () => { onde.innerHTML = htmlMascote(texto, 'mascote--respira', lerAparencia()); };
  pintar();
  raiz.querySelectorAll('[data-apar]').forEach((botao) => botao.addEventListener('click', () => {
    gravarAparencia({ ...lerAparencia(), [botao.dataset.apar]: botao.dataset.id });
    raiz.querySelectorAll(`[data-apar="${botao.dataset.apar}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    pintar();
  }));
}

// Cartão de Configurações.
export const cartaoAparencia = () => `<section class="card pilha-sm" aria-labelledby="titulo-aparencia">
  <h2 id="titulo-aparencia">Aparência do astronauta</h2>
  <div class="apar__linha"><div class="apar__astro apar__astro--pequeno" data-apar-previa></div>
    <p class="pequeno suave">Troque a pele e o cabelo quando quiser. O astronauta aparece na Início, na correção e no resultado.</p></div>
  ${htmlEscolhaAparencia('-cfg')}
</section>`;

export const ligarCartaoAparencia = (container) => ligarAparencia(container.querySelector('#titulo-aparencia').closest('section'),
  container.querySelector('[data-apar-previa]'));
