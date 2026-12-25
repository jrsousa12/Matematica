// Cartão do nível no Perfil: o brasão grande, a barra de XP e "Montar o meu brasão" (peças abertas por nível).

import { PECAS, GANHOS, normalizarBrasao } from '../motor/brasao.js';
import { lerBrasao, gravarBrasao } from '../db/brasao.js';
import { brasao, coresDoBrasao } from './brasao-desenho.js';
import { formatarNumero } from './comum.js';

const amostra = (tipo, id) => (tipo === 'cor'
  ? `<i class="peca__cor" style="background:linear-gradient(${coresDoBrasao(id)})" aria-hidden="true"></i>` : '');

function pecas(nivel, escolha) {
  return Object.entries(PECAS).map(([tipo, { titulo, itens }]) => `<strong>${titulo}</strong><div class="pecas">${itens.map((p) =>
    `<button type="button" class="peca" data-peca="${tipo}" data-id="${p.id}" aria-pressed="${escolha[tipo] === p.id}" ${p.de > nivel ? 'disabled' : ''}>
      ${amostra(tipo, p.id)}${p.nome}${p.de > nivel ? `<small>nível ${p.de}</small>` : ''}</button>`).join('')}</div>`).join('');
}

export function htmlBrasao({ nivel, percentual, faltam }, nome, textoSaldo) {
  const escolha = normalizarBrasao(lerBrasao(), nivel);
  return `<div class="nivel-perfil" id="cartao-brasao">
    <div class="nivel-perfil__brasao">${brasao(nivel, nome, escolha)}</div>
    <strong class="nivel-perfil__nome">${nome} · nível ${nivel}</strong>
    <div class="barra-progresso" aria-hidden="true"><span style="width:${percentual}%"></span></div>
    <span class="pequeno">${faltam ? `Faltam ${formatarNumero(faltam)} XP para o nível ${nivel + 1}: ${GANHOS[nivel]}` : 'Nível máximo!'}</span>
    <span class="pequeno suave">${textoSaldo}</span>
    <details class="nivel-perfil__montar"><summary>Montar o meu brasão</summary>${pecas(nivel, escolha)}</details>
  </div>`;
}

export function ligarBrasao(container, nivel, nome) {
  const cartao = container.querySelector('#cartao-brasao');
  cartao.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-peca]');
    if (!botao) return;
    const escolha = { ...normalizarBrasao(lerBrasao(), nivel), [botao.dataset.peca]: botao.dataset.id };
    gravarBrasao(escolha);
    cartao.querySelector('.nivel-perfil__brasao').innerHTML = brasao(nivel, nome, escolha);
    cartao.querySelectorAll(`[data-peca="${botao.dataset.peca}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  });
}
