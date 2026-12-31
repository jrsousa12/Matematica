// A janela da busca (botão no alto ou Ctrl K): digitar, escolher com toque, setas ou Enter.
import { buscar } from '../analytics/busca.js';
import { db } from '../db/schema.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { esc } from './comum.js';

function htmlResultados(lista) {
  if (!lista.length) return '<p class="suave">Nada encontrado. Tente o nome do aluno, o código da habilidade ou uma palavra da questão.</p>';
  let grupo = '';
  return lista.map((r) => {
    const titulo = r.grupo === grupo ? '' : `<h3>${r.grupo}</h3>`;
    grupo = r.grupo;
    return `${titulo}<a class="busca-item" href="${esc(r.onde)}"><span>${esc(r.titulo)}</span>${r.detalhe ? `<span class="suave">${esc(r.detalhe)}</span>` : ''}</a>`;
  }).join('');
}

export function abrirBusca() {
  if (document.querySelector('.busca-janela')) return;
  const janela = document.createElement('dialog');
  janela.className = 'busca-janela';
  janela.setAttribute('aria-label', 'Buscar no painel');
  janela.innerHTML = `<div class="busca-topo"><input type="search" placeholder="Aluno, habilidade, questão ou o que fazer" aria-label="O que você procura" autocomplete="off">
    <button type="button" class="botao" data-fechar>Fechar</button></div><div class="busca-resultados" aria-live="polite"></div>`;
  document.body.appendChild(janela);
  const campo = janela.querySelector('input'), saida = janela.querySelector('.busca-resultados');
  janela.addEventListener('close', () => janela.remove());
  janela.addEventListener('click', (e) => { if (e.target === janela || e.target.closest('[data-fechar], a')) janela.close(); });
  janela.showModal();
  campo.focus();
  // As ações aparecem na hora; alunos, habilidades e questões entram quando o banco e o conteúdo chegam.
  let dados = {};
  const mostrar = () => { saida.innerHTML = htmlResultados(buscar(campo.value, dados)); };
  campo.addEventListener('input', mostrar);
  mostrar();
  Promise.all([db.alunos.toArray(), carregarConteudo()]).then(([alunos, conteudo]) => {
    dados = { alunos, habilidades: conteudo.habilidades, questoes: conteudo.questoes };
    mostrar();
  });
  janela.addEventListener('keydown', (e) => {
    const itens = [...saida.querySelectorAll('.busca-item')];
    const atual = itens.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prox = atual + (e.key === 'ArrowDown' ? 1 : -1);
      (itens[prox] ?? (prox < 0 ? campo : itens[itens.length - 1]))?.focus();
    } else if (e.key === 'Enter' && document.activeElement === campo) { e.preventDefault(); itens[0]?.click(); }
  });
}

export function ligarBusca() {
  document.getElementById('busca-abrir').addEventListener('click', abrirBusca);
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrirBusca(); } });
}
