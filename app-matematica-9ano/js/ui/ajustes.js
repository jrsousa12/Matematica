// Linhas "Tamanho da letra" e "Tema" de Configurações e aplicação da escolha na página (atributo data-letra em <html>; tokens.css).
import { lerLetra, gravarLetra, lerPreferencia, lerTema, gravarTema } from '../db/preferencias.js';
import { linha, barra } from './ajuste-peca.js';

const OPCOES = [['normal', 'Normal', '--texto-xs'], ['grande', 'Grande', '--texto-sm'], ['maior', 'Maior', '--texto-md']];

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

export const linhaTema = () => linha({ titulo: 'Tema', texto: 'Automático segue o celular.', corpo: barra('data-tema', 'Tema', OPCOES_TEMA, lerTema()) });

// Cada nome aparece no tamanho que ele dá.
export const linhaLetra = () => linha({ titulo: 'Tamanho da letra',
  corpo: barra('data-letra', 'Tamanho da letra', OPCOES.map(([v, nome, tamanho]) => [v, `<span style="font-size:var(${tamanho})">${nome}</span>`]), lerLetra()) });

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
