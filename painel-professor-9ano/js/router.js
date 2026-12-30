// Navegação por hash entre as 12 abas: Painel, Turma, Habilidades, Contas, Questões, Abertas, Liberação, Simulados, Importar, Exportar,
// Documentos e Configurações.
// Cada aba é um módulo com renderizar(elemento).

import * as painel from './ui/tab-painel.js';
import * as turma from './ui/tab-turma.js';
import * as habilidades from './ui/tab-habilidades.js';
import * as contas from './ui/tab-contas.js';
import * as questoes from './ui/tab-questoes.js';
import * as abertas from './ui/tab-abertas.js';
import * as liberacao from './ui/tab-liberacao.js';
import * as simulados from './ui/tab-simulados.js';
import * as importar from './ui/tab-importar.js';
import * as exportar from './ui/tab-exportar.js';
import * as config from './ui/tab-config.js';
import * as documentos from './ui/tab-documentos.js';
import { EM_TESTE } from './util/ambiente.js';

const ABAS = {
  painel: { titulo: 'Painel', modulo: painel },
  turma: { titulo: 'Turma', modulo: turma },
  habilidades: { titulo: 'Habilidades', modulo: habilidades },
  contas: { titulo: 'Contas do dia', modulo: contas },
  questoes: { titulo: 'Questões', modulo: questoes },
  abertas: { titulo: 'Atividades abertas', modulo: abertas },
  liberacao: { titulo: 'Liberação', modulo: liberacao },
  simulados: { titulo: 'Simulados', modulo: simulados },
  importar: { titulo: 'Importar', modulo: importar },
  exportar: { titulo: 'Exportar', modulo: exportar },
  documentos: { titulo: 'Documentos', modulo: documentos },
  config: { titulo: 'Configurações', modulo: config }
};

const ABA_INICIAL = 'painel';
let versao = 0;

function abaAtual() {
  const resto = location.hash.replace(/^#\/?/, '');
  const nome = resto.split(/[/?]/)[0];
  if (!nome && resto.startsWith('?r=')) return 'importar'; // link do relatório do aluno (F11.2): abre onde é lido
  return ABAS[nome] ? nome : ABA_INICIAL;
}

async function renderizar() {
  const minha = ++versao;
  const nome = abaAtual();
  const aba = ABAS[nome];
  const el = document.getElementById('conteudo');
  document.querySelectorAll('.abas a').forEach((a) => {
    if (a.dataset.aba === nome) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${EM_TESTE ? 'TESTE · ' : ''}${aba.titulo} · Painel do Professor`;
  const area = document.createElement('div');
  try {
    await aba.modulo.renderizar(area);
  } catch (erro) {
    console.error(erro);
    area.innerHTML = '<p role="alert">Não foi possível montar esta tela. Veja o console do navegador.</p>';
  }
  if (minha === versao) el.replaceChildren(area);
}

export function iniciarRouter() {
  window.addEventListener('hashchange', renderizar);
  if (!location.hash) location.replace(`#/${ABA_INICIAL}`);
  renderizar();
}
