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
import * as praticar from './ui/praticar.js';
import * as estudar from './ui/estudar.js';
import * as desafio from './ui/desafio.js';
import * as adicionarAluno from './ui/alunos-adicionar.js';
import * as sairDoCelular from './ui/alunos-sair.js';
import * as ligar from './ui/ligar.js';
import * as explicar from './ui/explicar.js';
import * as contas from './ui/contas.js';
import * as fazerContas from './ui/contas-fazer.js';
import * as olimpiadas from './ui/olimpiadas.js';
import * as fazerOlimpiada from './ui/olimpiada-treino.js';
import { htmlCarregando, htmlFalha, prepararEstados } from './ui/estados.js';
import { obterPerfil, obterProgresso } from './db/progress-repo.js';
import { liberarTudo } from './db/tudo-liberado.js';
import { ICONES } from './ui/icones.js';
import { formatarNumero } from './ui/comum.js';
import { mostrarVoltar } from './ui/topo-voltar.js';
import { CHEGOU } from './nuvem/envio.js';
import { marcarAbaDoSimulado } from './ui/aviso-simulado.js';
import { prepararRolagem, trocouDeTela, manterLugar, reporRolagem, voltando } from './ui/rolagem.js';

const ROTAS = {
  onboarding: { modulo: onboarding, titulo: 'Bem-vindo', barra: false },
  tour: { modulo: tour, titulo: 'Bem-vindo', barra: false },
  home: { modulo: home, titulo: 'Início', barra: true, aba: 'home' },
  mapa: { modulo: mapa, titulo: 'Mapa do ano', barra: true, aba: 'mapa' },
  habilidade: { modulo: habilidade, titulo: 'Habilidade', barra: true, aba: 'mapa' },
  ficha: { modulo: ficha, titulo: 'Ficha-resumo', barra: false },
  licao: { modulo: licao, titulo: 'Lição', barra: false },
  explicar: { modulo: explicar, titulo: 'Explicar', barra: false, moedas: true },
  pratica: { modulo: pratica, titulo: 'Prática', barra: false },
  desafio: { modulo: desafio, titulo: 'Desafio', barra: false },
  resultado: { modulo: resultado, titulo: 'Resultado', barra: false },
  praticar: { modulo: praticar, titulo: 'Praticar', barra: true, aba: 'praticar' },
  estudar: { modulo: estudar, titulo: 'Estudar', barra: true, aba: 'estudar' },
  loja: { modulo: loja, titulo: 'Loja', barra: true, aba: 'perfil' },
  perfil: { modulo: perfil, titulo: 'Perfil', barra: true, aba: 'perfil' },
  caderno: { modulo: caderno, titulo: 'Caderno de erros', barra: true, aba: 'praticar' },
  contas: { modulo: contas, titulo: 'Contas do dia', barra: true, aba: 'praticar' },
  'fazer-contas': { modulo: fazerContas, titulo: 'Contas do dia', barra: false },
  olimpiadas: { modulo: olimpiadas, titulo: 'Olimpíadas', barra: true, aba: 'praticar' },
  'fazer-olimpiada': { modulo: fazerOlimpiada, titulo: 'Olimpíadas', barra: false },
  glossario: { modulo: glossario, titulo: 'Glossário', barra: true, aba: 'estudar' },
  colinhas: { modulo: colinhas, titulo: 'Minhas colinhas', barra: true, aba: 'estudar' },
  tabelas: { modulo: tabelas, titulo: 'Tabelas', barra: true, aba: 'estudar' },
  vespera: { modulo: vespera, titulo: 'Plano da véspera', barra: true, aba: 'home' },
  album: { modulo: album, titulo: 'Álbum de figurinhas', barra: true, aba: 'perfil' },
  jogos: { modulo: jogos, titulo: 'Jogos e laboratórios', barra: true, aba: 'praticar' },
  labs: { modulo: labs, titulo: 'Laboratórios interativos', barra: true, aba: 'praticar' },
  cartas: { modulo: { render: cartas.renderCartas }, titulo: 'Cartas colecionáveis', barra: true, aba: 'perfil' },
  ranking: { modulo: { render: cartas.renderRanking }, titulo: 'Recordes no aparelho', barra: true, aba: 'perfil' },
  flashcards: { modulo: flashcards, titulo: 'Flashcards', barra: true, aba: 'praticar' },
  extras: { modulo: extras, titulo: 'Materiais extras', barra: true, aba: 'estudar' },
  sobre: { modulo: sobre, titulo: 'Sobre o app', barra: true, aba: 'perfil' },
  configuracoes: { modulo: configuracoes, titulo: 'Configurações', barra: true, aba: 'perfil' },
  ligar: { modulo: ligar, titulo: 'Ligar ao professor', barra: true, aba: 'perfil' },
  'adicionar-aluno': { modulo: adicionarAluno, titulo: 'Outro aluno', barra: false },
  'sair-do-celular': { modulo: sairDoCelular, titulo: 'Sair deste celular', barra: false },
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

// Moedas no topo das telas com a barra (repaginação P2a): tocar abre a Loja, que agora fica no Perfil.
async function mostrarMoedas(mostrar, execucao) {
  const el = document.getElementById('topo-moedas');
  if (!mostrar) { el.hidden = true; return; }
  const { moedas } = await obterProgresso();
  if (execucao !== renderizando) return; // outra tela já abriu por cima
  el.innerHTML = `${ICONES.moeda}<span>${formatarNumero(moedas)}</span>`;
  el.setAttribute('aria-label', `${formatarNumero(moedas)} moedas: abrir a Loja`);
  el.hidden = false;
}

export async function renderizar() {
  const execucao = ++renderizando;
  let { nome, params } = lerHash();
  const temPerfil = Boolean(await obterPerfil());
  if (temPerfil) await liberarTudo(); // só no app de teste
  if (execucao !== renderizando) return; // o aluno já pediu outra tela
  if (!temPerfil && nome !== 'onboarding') nome = 'onboarding';
  if (temPerfil && nome === 'onboarding') nome = 'home';
  const rota = ROTAS[nome] || ROTAS.home;

  // Cada abertura ganha uma área nova: a tela que atrasar escreve numa área que já saiu da página, sem cobrir a atual.
  const anterior = document.getElementById('conteudo');
  const container = anterior.cloneNode(false);
  anterior.replaceWith(container);
  let pronta = false;
  const irPara = (caminho) => { if (pronta || execucao === renderizando) navegar(caminho); }; // tela atrasada não puxa o aluno
  document.body.classList.toggle('sem-barra', !rota.barra);
  document.getElementById('titulo-pagina').textContent = rota.titulo;
  marcarAba(rota.aba);
  mostrarVoltar(nome, params);
  mostrarMoedas((rota.barra && nome !== 'loja') || rota.moedas, execucao);
  container.innerHTML = htmlCarregando();
  try {
    await rota.modulo.render(container, params, { navegar: irPara, voltando: voltando() });
    pronta = true;
    if (execucao !== renderizando) return;
    reporRolagem(container); // no topo, ou onde o aluno estava se ele voltou
    if (rota.barra && temPerfil) marcarAbaDoSimulado().catch((e) => console.error(e));
    // Tela que termina de carregar depois de um toque não tira o foco de onde o aluno já está (ex.: um story aberto).
    const foco = document.activeElement;
    if (!container.contains(foco) && !foco?.closest('[role="dialog"]')) container.focus({ preventScroll: true });
  } catch (erro) {
    console.error(erro);
    container.innerHTML = htmlFalha();
  }
}

export function iniciarRouter() {
  prepararEstados();
  prepararRolagem();
  window.addEventListener('hashchange', (e) => { trocouDeTela(e); renderizar(); });
  window.addEventListener(CHEGOU, () => { // chegou estudo do outro celular: os números da tela mudam
    if (['home', 'mapa', 'perfil'].includes(lerHash().nome) && !document.querySelector('dialog[open], [role="dialog"]')) { manterLugar(); renderizar(); }
  });
  explicar.avisarCorrecoes(() => { manterLugar(); renderizar(); });
  return renderizar();
}
