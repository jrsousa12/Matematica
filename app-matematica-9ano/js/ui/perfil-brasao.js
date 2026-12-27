// Cartão do nível no Perfil: o brasão (tocar abre ele grande), a barra de XP e "Montar o meu brasão" (peças abertas por
// nível, em 3 abas). Na montagem o brasão fica preso no alto; "Diminuir" encolhe sem sumir (aprovado em 27/12/2026).

import { PECAS, GANHOS, normalizarBrasao } from '../motor/brasao.js';
import { lerBrasao, gravarBrasao } from '../db/brasao.js';
import { brasao, coresDoBrasao } from './brasao-desenho.js';
import { formatarNumero } from './comum.js';
import { abrirNoite } from './janela-noite.js';

const amostra = (tipo, id) => (tipo === 'cor'
  ? `<i class="peca__cor" style="background:linear-gradient(${coresDoBrasao(id)})" aria-hidden="true"></i>` : '');

function pecas(nivel, escolha) {
  const tipos = Object.entries(PECAS);
  const abas = tipos.map(([tipo, { titulo }], i) => `<button type="button" role="tab" id="aba-${tipo}" aria-controls="pecas-${tipo}"
    aria-selected="${i === 0}" data-aba-brasao="${tipo}">${titulo}</button>`).join('');
  return `<div class="brasao-abas" role="tablist" aria-label="Peças do brasão">${abas}</div>${tipos.map(([tipo, { itens }], i) =>
    `<div class="pecas" role="tabpanel" id="pecas-${tipo}" aria-labelledby="aba-${tipo}" ${i ? 'hidden' : ''}>${itens.map((p) =>
      `<button type="button" class="peca" data-peca="${tipo}" data-id="${p.id}" aria-pressed="${escolha[tipo] === p.id}" ${p.de > nivel ? 'disabled' : ''}>
      ${amostra(tipo, p.id)}${p.nome}${p.de > nivel ? `<small>nível ${p.de}</small>` : ''}</button>`).join('')}</div>`).join('')}`;
}

const textoXp = ({ nivel, faltam }) => (faltam ? `Faltam ${formatarNumero(faltam)} XP para o nível ${nivel + 1}: ${GANHOS[nivel]}` : 'Nível máximo!');

export function htmlBrasao(n, nome, textoSaldo) {
  const { nivel, percentual } = n;
  const escolha = normalizarBrasao(lerBrasao(), nivel);
  return `<div class="nivel-perfil" id="cartao-brasao">
    <div class="nivel-perfil__palco">
      <button type="button" class="nivel-perfil__brasao" data-brasao-grande aria-label="Ver o brasão grande">${brasao(nivel, nome, escolha)}</button>
      <button type="button" class="botao botao--secundario botao--compacto" data-diminuir hidden>Diminuir</button>
    </div>
    <strong class="nivel-perfil__nome">${nome} · nível ${nivel}</strong>
    <div class="barra-progresso" aria-hidden="true"><span style="width:${percentual}%"></span></div>
    <span class="pequeno">${textoXp(n)}</span>
    <span class="pequeno suave">${textoSaldo}</span>
    <details class="nivel-perfil__montar"><summary>Montar o meu brasão</summary>${pecas(nivel, escolha)}</details>
  </div>`;
}

export function ligarBrasao(container, n, nome) {
  const { nivel } = n;
  const cartao = container.querySelector('#cartao-brasao');
  const palco = cartao.querySelector('[data-brasao-grande]');
  const diminuir = cartao.querySelector('[data-diminuir]');
  const montar = cartao.querySelector('.nivel-perfil__montar');

  montar.addEventListener('toggle', () => {
    cartao.classList.toggle('nivel-perfil--monta', montar.open);
    diminuir.hidden = !montar.open;
  });
  diminuir.addEventListener('click', () => {
    diminuir.textContent = cartao.classList.toggle('nivel-perfil--menor') ? 'Mostrar' : 'Diminuir';
  });
  palco.addEventListener('click', () => abrirNoite('Brasão', `<div class="janela-noite__peca">${brasao(nivel, nome, normalizarBrasao(lerBrasao(), nivel))}</div>
    <h2>${nome}, nível ${nivel}</h2><p>${textoXp(n)}</p>`));
  cartao.addEventListener('click', (e) => {
    const aba = e.target.closest('[data-aba-brasao]');
    if (aba) {
      cartao.querySelectorAll('[data-aba-brasao]').forEach((b) => {
        b.setAttribute('aria-selected', String(b === aba));
        cartao.querySelector(`#pecas-${b.dataset.abaBrasao}`).hidden = b !== aba;
      });
      return;
    }
    const botao = e.target.closest('[data-peca]');
    if (!botao) return;
    const escolha = { ...normalizarBrasao(lerBrasao(), nivel), [botao.dataset.peca]: botao.dataset.id };
    gravarBrasao(escolha);
    palco.innerHTML = brasao(nivel, nome, escolha);
    cartao.querySelectorAll(`[data-peca="${botao.dataset.peca}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  });
}
