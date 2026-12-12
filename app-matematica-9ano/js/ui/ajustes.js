// Cartão "Tamanho da letra" do Perfil e aplicação da escolha na página (atributo data-letra em <html>; tokens.css).
import { lerLetra, gravarLetra, lerPreferencia, lerTema, gravarTema } from '../db/preferencias.js';

const OPCOES = [['normal', 'Normal'], ['grande', 'Grande'], ['maior', 'Muito grande']];

export function aplicarLetra(valor = lerLetra()) {
  const raiz = document.documentElement;
  if (valor === 'normal') delete raiz.dataset.letra;
  else raiz.dataset.letra = valor;
}

// Marcas em <html> lidas por css/configuracoes.css: data-animacoes="off", data-contraste="alto" e data-espacamento="amplo" (tokens.css).
export function aplicarPreferencias() {
  const raiz = document.documentElement;
  if (lerPreferencia('animacoes')) delete raiz.dataset.animacoes;
  else raiz.dataset.animacoes = 'off';
  if (lerPreferencia('contraste')) raiz.dataset.contraste = 'alto';
  else delete raiz.dataset.contraste;
  if (lerPreferencia('espacamento')) raiz.dataset.espacamento = 'amplo';
  else delete raiz.dataset.espacamento;
}

// Tema (F1.2): os arquivos escuros (link[data-escuro] no index.html) seguem o celular, valem sempre ou nunca.
const MEDIA_TEMA = { auto: '(prefers-color-scheme: dark)', claro: 'not all', escuro: 'all' };
const OPCOES_TEMA = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']];

export function aplicarTema(valor = lerTema()) {
  document.querySelectorAll('link[data-escuro]').forEach((l) => { l.media = MEDIA_TEMA[valor] || MEDIA_TEMA.auto; });
}

export function cartaoTema() {
  const atual = lerTema();
  return `<section class="card pilha-sm">
    <h2>Tema</h2>
    <p class="pequeno suave">Automático segue o celular. Vale para todos os visuais.</p>
    <div class="opcoes-letra" role="group" aria-label="Tema">
      ${OPCOES_TEMA.map(([v, nome]) => `<button type="button" class="botao botao--secundario botao--compacto"
        data-tema="${v}" aria-pressed="${v === atual}">${nome}</button>`).join('')}
    </div>
  </section>`;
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
  const temas = container.querySelectorAll('[data-tema]');
  temas.forEach((botao) => botao.addEventListener('click', () => {
    aplicarTema(gravarTema(botao.dataset.tema));
    temas.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  }));
}
