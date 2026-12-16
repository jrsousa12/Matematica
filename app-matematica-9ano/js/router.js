// Navegacao por hash: Onboarding, Home, Mapa, Habilidade, Licao, Ficha, Pratica, Resultado, Perfil.

import * as onboarding from './ui/onboarding.js';
import * as home from './ui/home.js';
import * as mapa from './ui/mapa.js';
import * as habilidade from './ui/habilidade.js';
import * as ficha from './ui/ficha.js';
import * as licao from './ui/licao.js';
import * as pratica from './ui/pratica.js';
import * as resultado from './ui/resultado.js';
import * as perfil from './ui/perfil.js';
import * as configuracoes from './ui/configuracoes.js';
import * as caderno from './ui/caderno.js';
import * as loja from './ui/loja.js';
import * as glossario from './ui/glossario.js';
import * as colinhas from './ui/colinhas.js';
import * as sobre from './ui/sobre.js';
import * as vespera from './ui/vespera.js';
import * as tabelas from './ui/tabelas.js';
import * as tour from './ui/tour.js';
import * as escolherVisual from './ui/escolher-visual.js';
import * as album from './ui/album.js';
import * as labs from './ui/labs.js';
import * as jogos from './ui/jogos.js';
import * as cartas from './ui/cartas.js';
import * as flashcards from './ui/flashcards.js';
import * as extras from './ui/extras.js';
import { htmlCarregando, htmlErro } from './ui/estados.js';
import { obterPerfil } from './db/progress-repo.js';

const ROTAS = {
  onboarding: { modulo: onboarding, titulo: 'Bem-vindo', barra: false },
  tour: { modulo: tour, titulo: 'Bem-vindo', barra: false },
  home: { modulo: home, titulo: 'Início', barra: true, aba: 'home' },
  mapa: { modulo: mapa, titulo: 'Mapa do ano', barra: true, aba: 'mapa' },
  habilidade: { modulo: habilidade, titulo: 'Habilidade', barra: true, aba: 'mapa' },
  ficha: { modulo: ficha, titulo: 'Ficha-resumo', barra: false },
  licao: { modulo: licao, titulo: 'Lição', barra: false },
  pratica: { modulo: pratica, titulo: 'Prática', barra: false },
  resultado: { modulo: resultado, titulo: 'Resultado', barra: false },
  loja: { modulo: loja, titulo: 'Loja', barra: true, aba: 'loja' },
  perfil: { modulo: perfil, titulo: 'Perfil', barra: true, aba: 'perfil' },
  caderno: { modulo: caderno, titulo: 'Caderno de erros', barra: true, aba: 'perfil' },
  glossario: { modulo: glossario, titulo: 'Glossário', barra: true, aba: 'perfil' },
  colinhas: { modulo: colinhas, titulo: 'Minhas colinhas', barra: true, aba: 'perfil' },
  tabelas: { modulo: tabelas, titulo: 'Tabelas', barra: true, aba: 'perfil' },
  vespera: { modulo: vespera, titulo: 'Plano da véspera', barra: true, aba: 'home' },
  album: { modulo: album, titulo: 'Álbum de figurinhas', barra: true, aba: 'perfil' },
  jogos: { modulo: jogos, titulo: 'Jogos e laboratórios', barra: true, aba: 'perfil' },
  labs: { modulo: labs, titulo: 'Laboratórios interativos', barra: true, aba: 'perfil' },
  cartas: { modulo: { render: cartas.renderCartas }, titulo: 'Cartas colecionáveis', barra: true, aba: 'perfil' },
  ranking: { modulo: { render: cartas.renderRanking }, titulo: 'Recordes no aparelho', barra: true, aba: 'perfil' },
  flashcards: { modulo: flashcards, titulo: 'Flashcards', barra: true, aba: 'perfil' },
  extras: { modulo: extras, titulo: 'Materiais extras', barra: true, aba: 'perfil' },
  sobre: { modulo: sobre, titulo: 'Sobre o app', barra: true, aba: 'perfil' },
  configuracoes: { modulo: configuracoes, titulo: 'Configurações', barra: true, aba: 'perfil' },
  visual: { modulo: escolherVisual, titulo: 'Visual do app', barra: true, aba: 'perfil' }
};

let renderizando = 0;

function lerHash() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { nome: partes[0] || 'home', params: partes.slice(1) };
}

export function navegar(caminho) {
  const alvo = `#/${caminho}`;
  if (location.hash === alvo) renderizar();
  else location.hash = alvo;
}

function marcarAba(aba) {
  document.querySelectorAll('.barra-inferior a').forEach((a) => {
    if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

export async function renderizar() {
  const execucao = ++renderizando;
  let { nome, params } = lerHash();
  const temPerfil = Boolean(await obterPerfil());
  if (!temPerfil && nome !== 'onboarding') nome = 'onboarding';
  if (temPerfil && nome === 'onboarding') nome = 'home';
  const rota = ROTAS[nome] || ROTAS.home;

  const container = document.getElementById('conteudo');
  document.body.classList.toggle('sem-barra', !rota.barra);
  document.getElementById('titulo-pagina').textContent = rota.titulo;
  document.getElementById('topo-extra').textContent = '';
  marcarAba(rota.aba);
  container.innerHTML = htmlCarregando();
  try {
    if (execucao !== renderizando) return;
    await rota.modulo.render(container, params, { navegar });
    window.scrollTo(0, 0);
    container.focus({ preventScroll: true });
  } catch (erro) {
    console.error(erro);
    container.innerHTML = htmlErro();
  }
}

export function iniciarRouter() {
  window.addEventListener('hashchange', renderizar);
  renderizar();
}
