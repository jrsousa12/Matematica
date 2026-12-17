// Navegação por hash entre as 9 abas: Painel, Habilidades, Questões, Liberação, Simulados, Importar, Exportar,
// Documentos e Configurações.
// Cada aba é um módulo com renderizar(elemento). Abas ainda sem módulo mostram um aviso.

import * as painel from './ui/tab-painel.js';
import * as habilidades from './ui/tab-habilidades.js';
import * as questoes from './ui/tab-questoes.js';
import * as liberacao from './ui/tab-liberacao.js';
import * as simulados from './ui/tab-simulados.js';
import * as importar from './ui/tab-importar.js';
import * as exportar from './ui/tab-exportar.js';
import * as config from './ui/tab-config.js';
import * as documentos from './ui/tab-documentos.js';
import { esc } from './ui/comum.js';
import { EM_TESTE } from './util/ambiente.js';

const ABAS = {
  painel: { titulo: 'Painel', modulo: painel },
  habilidades: { titulo: 'Habilidades', modulo: habilidades },
  questoes: { titulo: 'Questões', modulo: questoes },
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
  const nome = location.hash.replace(/^#\/?/, '').split('/')[0];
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
  if (!aba.modulo) {
    el.innerHTML = `<h1>${esc(aba.titulo)}</h1><section class="cartao"><p class="suave">${esc(aba.aviso)}</p></section>`;
    return;
  }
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
