// Cartões de "Ouvir o texto" nas Configurações (F2.1): escolher a voz (lista das vozes em português do aparelho)
// e ouvir um exemplo. "Ler as perguntas sozinho" é um Ligado/Desligado comum (configuracoes.js).
// Sem voz no aparelho, mostra só um aviso.

import { vozDisponivel, falar, pararVoz } from './voz.js';
import { notaDaVoz, escolherVoz } from '../motor/fala.js';
import { lerNomeVoz, gravarNomeVoz } from '../db/preferencias.js';
import { esc } from './comum.js';

const EXEMPLO = 'Quanto é 2 ao quadrado mais 3 sobre 4? Esta é a voz que vai ler as questões.';

export function cartaoVoz() {
  if (!vozDisponivel()) {
    return `<section class="card pilha-sm"><h2>Ouvir o texto</h2>
      <p class="pequeno suave">Este navegador não tem voz para ler o texto. No celular, use o Chrome atualizado.</p></section>`;
  }
  return `<section class="card pilha-sm" id="cartao-voz">
    <h2>Voz da leitura</h2>
    <p class="pequeno suave">O botão de alto-falante lê o enunciado das questões e os textos da lição. Escolha a voz que soa melhor.</p>
    <div class="campo"><label class="sr" for="escolha-voz">Voz da leitura</label><select id="escolha-voz"></select></div>
    <button type="button" class="botao botao--secundario botao--compacto" id="ouvir-exemplo">Ouvir um exemplo</button>
  </section>`;
}

function preencher(select) {
  const lista = window.speechSynthesis.getVoices().filter((v) => notaDaVoz(v) >= 0)
    .sort((a, b) => notaDaVoz(b) - notaDaVoz(a) || a.name.localeCompare(b.name));
  const atual = escolherVoz(lista, lerNomeVoz());
  select.innerHTML = lista.length
    ? lista.map((v) => `<option value="${esc(v.name)}" ${v === atual ? 'selected' : ''}>${esc(v.name)}</option>`).join('')
    : '<option value="">Voz padrão do aparelho</option>';
}

export function ligarCartaoVoz(container) {
  const select = container.querySelector('#escolha-voz');
  if (!select) return;
  preencher(select);
  const atualizar = () => { if (select.isConnected) preencher(select); };
  window.speechSynthesis.addEventListener?.('voiceschanged', atualizar, { once: true });
  select.addEventListener('change', () => { gravarNomeVoz(select.value); pararVoz(); });
  container.querySelector('#ouvir-exemplo').addEventListener('click', (e) => falar(EXEMPLO, e.currentTarget, select.value));
}
