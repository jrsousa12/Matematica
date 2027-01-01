// Navegação por hash. 4 áreas: Hoje, Turma (Alunos, Chamada, Habilidades, Contas), Aula (Liberação, Simulados, Questões,
// Abertas) e Ajustes (Importar, Exportar, Documentos, Configurações).
// Cada aba é um módulo com renderizar(elemento).

import * as inicio from './ui/tab-hoje.js';
import * as painel from './ui/tab-painel.js';
import * as turma from './ui/tab-turma.js';
import * as habilidades from './ui/tab-habilidades.js';
import * as contas from './ui/tab-contas.js';
import * as questoes from './ui/tab-questoes.js';
import * as abertas from './ui/tab-abertas.js';
import * as liberacao from './ui/tab-liberacao.js';
import * as simulados from './ui/tab-simulados.js';
import * as revisao from './ui/tab-revisao.js';
import * as importar from './ui/tab-importar.js';
import * as exportar from './ui/tab-exportar.js';
import * as config from './ui/tab-config.js';
import * as documentos from './ui/tab-documentos.js';
import { EM_TESTE } from './util/ambiente.js';

const AREAS = {
  hoje: ['hoje'], turma: ['painel', 'turma', 'habilidades', 'contas'],
  aula: ['liberacao', 'simulados', 'revisao', 'questoes', 'abertas'], ajustes: ['importar', 'exportar', 'documentos', 'config']
};
const areaDe = (aba) => Object.keys(AREAS).find((a) => AREAS[a].includes(aba));

const ABAS = {
  hoje: { titulo: 'Hoje', modulo: inicio },
  painel: { titulo: 'Alunos', modulo: painel },
  turma: { titulo: 'Chamada', modulo: turma },
  habilidades: { titulo: 'Habilidades', modulo: habilidades },
  contas: { titulo: 'Contas do dia', modulo: contas },
  questoes: { titulo: 'Questões', modulo: questoes },
  abertas: { titulo: 'Atividades abertas', modulo: abertas },
  liberacao: { titulo: 'Liberação', modulo: liberacao },
  simulados: { titulo: 'Simulados', modulo: simulados },
  revisao: { titulo: 'Revisão', modulo: revisao },
  importar: { titulo: 'Importar', modulo: importar },
  exportar: { titulo: 'Exportar', modulo: exportar },
  documentos: { titulo: 'Documentos', modulo: documentos },
  config: { titulo: 'Configurações', modulo: config }
};

const ABA_INICIAL = 'hoje';
let versao = 0;
let anterior = null;

function abaAtual() {
  const resto = location.hash.replace(/^#\/?/, '');
  const nome = resto.split(/[/?]/)[0];
  if (!nome && resto.startsWith('?r=')) return 'importar'; // link do relatório do aluno (F11.2): abre onde é lido
  return ABAS[nome] ? nome : ABA_INICIAL;
}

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
  const nome = abaAtual();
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
