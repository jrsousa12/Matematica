// Navegação por hash. 4 áreas: Hoje, Turma (Alunos, Habilidades, Contas, Chamada), Aula (Liberar, Códigos, Questões,
// Abertas) e Ajustes (Arquivos, Configurações). Os endereços e as áreas estão em util/rotas.js.
// Cada aba é um módulo com renderizar(elemento).

import * as inicio from './ui/tab-hoje.js';
import * as painel from './ui/tab-painel.js';
import * as turma from './ui/tab-turma.js';
import * as habilidades from './ui/tab-habilidades.js';
import * as contas from './ui/tab-contas.js';
import * as questoes from './ui/tab-questoes.js';
import * as abertas from './ui/tab-abertas.js';
import * as liberacao from './ui/tab-liberacao.js';
import * as codigos from './ui/tab-codigos.js';
import * as arquivos from './ui/tab-arquivos.js';
import * as config from './ui/tab-config.js';
import { EM_TESTE } from './util/ambiente.js';
import { AREAS, areaDe, lerRota } from './util/rotas.js';

const ABAS = {
  hoje: { titulo: 'Hoje', modulo: inicio },
  painel: { titulo: 'Alunos', modulo: painel },
  turma: { titulo: 'Chamada', modulo: turma },
  habilidades: { titulo: 'Habilidades', modulo: habilidades },
  contas: { titulo: 'Contas do dia', modulo: contas },
  questoes: { titulo: 'Questões', modulo: questoes },
  abertas: { titulo: 'Atividades abertas', modulo: abertas },
  liberacao: { titulo: 'Liberar', modulo: liberacao },
  codigos: { titulo: 'Códigos', modulo: codigos },
  arquivos: { titulo: 'Arquivos', modulo: arquivos },
  config: { titulo: 'Configurações', modulo: config }
};

const ABA_INICIAL = 'hoje';
let versao = 0;
let anterior = null;

// A área acesa e, dentro dela, as telas (a área Hoje tem uma só: a fileira some).
function marcarNavegacao(nome) {
  const area = areaDe(nome);
  document.querySelectorAll('.areas a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.area === area)));
  const fileira = document.querySelector('.abas');
  fileira.toggleAttribute('data-vazia', AREAS[area].length === 1);
  fileira.querySelectorAll('a').forEach((a) => {
    a.hidden = !AREAS[area].includes(a.dataset.aba);
    if (a.dataset.aba === nome) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  fileira.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

async function renderizar() {
  const minha = ++versao;
  const nome = lerRota(location.hash).aba;
  const aba = ABAS[nome];
  const el = document.getElementById('conteudo');
  marcarNavegacao(nome);
  document.title = `${EM_TESTE ? 'TESTE · ' : ''}${aba.titulo} · Painel do Professor`;
  const area = document.createElement('div');
  try {
    await aba.modulo.renderizar(area);
  } catch (erro) {
    console.error(erro);
    area.innerHTML = '<p role="alert">Não foi possível montar esta tela. Veja o console do navegador.</p>';
  }
  if (minha === versao) { el.replaceChildren(area); if (nome !== anterior) window.scrollTo(0, 0); anterior = nome; }
}

export function iniciarRouter() {
  window.addEventListener('hashchange', renderizar);
  if (!location.hash) location.replace(`#/${ABA_INICIAL}`);
  renderizar();
}
