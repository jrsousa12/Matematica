// Navegação por hash entre as 4 abas. Cada aba é um módulo com renderizar(elemento, partes).
// partes = o que vem depois do nome da aba no endereço (ex.: #conteudo-juros → ['juros']).

import * as inicio from './ui/tela-inicio.js';
import * as conteudo from './ui/tela-conteudo.js';
import * as atividades from './ui/tela-atividades.js';
import * as jogos from './ui/tela-jogos.js';

const ABAS = {
  inicio: { titulo: 'Início', modulo: inicio },
  conteudo: { titulo: 'Conteúdo', modulo: conteudo },
  atividades: { titulo: 'Atividades', modulo: atividades },
  jogos: { titulo: 'Jogos', modulo: jogos }
};

let limparAnterior = null;

function renderizar() {
  const partes = location.hash.replace(/^#\/?/, '').split(/[-/]/);
  const nome = ABAS[partes[0]] ? partes[0] : 'inicio';
  const aba = ABAS[nome];
  document.querySelectorAll('.abas a').forEach((a) => {
    if (a.dataset.aba === nome) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${aba.titulo} · Revisão 7º Ano`;
  if (limparAnterior) limparAnterior();
  limparAnterior = null;
  const el = document.getElementById('conteudo');
  const area = document.createElement('div');
  try {
    limparAnterior = aba.modulo.renderizar(area, partes.slice(1)) || null;
  } catch (erro) {
    console.error(erro);
    area.innerHTML = '<p role="alert">Não foi possível montar esta tela.</p>';
  }
  el.replaceChildren(area);
  window.scrollTo(0, 0);
}

// Instalável e sem internet (GitHub Pages ou qualquer hospedagem estática).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update())
      .catch(() => { /* sem service worker o app segue funcionando online */ });
  });
  // Chegou versão nova do app: recarrega uma vez para o aluno já ver a atualizada.
  const tinhaVersao = Boolean(navigator.serviceWorker.controller);
  let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (tinhaVersao && !recarregou) { recarregou = true; location.reload(); }
  });
}

window.addEventListener('hashchange', renderizar);
if (!location.hash) location.replace('#inicio');
renderizar();
