// Cartão "Tamanho da letra" do Perfil e aplicação da escolha na página (atributo data-letra em <html>; tokens.css).
import { lerLetra, gravarLetra, lerPreferencia } from '../db/preferencias.js';

const OPCOES = [['normal', 'Normal'], ['grande', 'Grande'], ['maior', 'Muito grande']];

export function aplicarLetra(valor = lerLetra()) {
  const raiz = document.documentElement;
  if (valor === 'normal') delete raiz.dataset.letra;
  else raiz.dataset.letra = valor;
}

// Marcas em <html> lidas por css/configuracoes.css: data-animacoes="off" e data-contraste="alto".
export function aplicarPreferencias() {
  const raiz = document.documentElement;
  if (lerPreferencia('animacoes')) delete raiz.dataset.animacoes;
  else raiz.dataset.animacoes = 'off';
  if (lerPreferencia('contraste')) raiz.dataset.contraste = 'alto';
  else delete raiz.dataset.contraste;
}

export function cartaoAjustes() {
  const atual = lerLetra();
  return `<section class="card pilha-sm">
    <h2>Tamanho da letra</h2>
    <p class="pequeno suave">Vale só para este aparelho.</p>
    <div class="opcoes-letra" role="group" aria-label="Tamanho da letra">
      ${OPCOES.map(([v, nome]) => `<button type="button" class="botao botao--secundario botao--compacto"
        data-letra="${v}" aria-pressed="${v === atual}">${nome}</button>`).join('')}
    </div>
  </section>`;
}

export function ligarAjustes(container) {
  const botoes = container.querySelectorAll('[data-letra]');
  botoes.forEach((botao) => botao.addEventListener('click', () => {
    const v = gravarLetra(botao.dataset.letra);
    aplicarLetra(v);
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  }));
}
