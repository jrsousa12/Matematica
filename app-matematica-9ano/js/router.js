// Navegacao por hash: Onboarding, Home, Mapa, Habilidade, Licao, Ficha, Pratica, Resultado, Perfil.

import * as home from './ui/home.js';
import { htmlCarregando, htmlFalha, prepararEstados } from './ui/estados.js';
import { obterPerfil, obterProgresso } from './db/progress-repo.js';
import { liberarTudo } from './db/tudo-liberado.js';
import { ICONES } from './ui/icones.js';
import { formatarNumero } from './ui/comum.js';
import { mostrarVoltar } from './ui/topo-voltar.js';
import { CHEGOU } from './nuvem/envio.js';
import { marcarAbaDoSimulado } from './ui/aviso-simulado.js';
import { avisarCorrecoes } from './ui/aviso-correcao.js';
import { versaoTrocou } from './ui/aviso-versao.js';
import { prepararRolagem, trocouDeTela, manterLugar, reporRolagem, voltando } from './ui/rolagem.js';

// A Início vem com a abertura; cada outra tela (com seus desenhos) só é lida quando o aluno a abre.
const ROTAS = {
  onboarding: { abrir: () => import('./ui/onboarding.js'), titulo: 'Bem-vindo', barra: false },
  tour: { abrir: () => import('./ui/tour.js'), titulo: 'Bem-vindo', barra: false },
  home: { abrir: () => home, titulo: 'Início', barra: true, aba: 'home' },
  mapa: { abrir: () => import('./ui/mapa.js'), titulo: 'Mapa do ano', barra: true, aba: 'mapa' },
  habilidade: { abrir: () => import('./ui/habilidade.js'), titulo: 'Habilidade', barra: true, aba: 'mapa' },
  ficha: { abrir: () => import('./ui/ficha.js'), titulo: 'Ficha-resumo', barra: false },
  licao: { abrir: () => import('./ui/licao.js'), titulo: 'Lição', barra: false },
  explicar: { abrir: () => import('./ui/explicar.js'), titulo: 'Explicar', barra: false, moedas: true },
  pratica: { abrir: () => import('./ui/pratica.js'), titulo: 'Prática', barra: false },
  desafio: { abrir: () => import('./ui/desafio.js'), titulo: 'Desafio', barra: false },
  resultado: { abrir: () => import('./ui/resultado.js'), titulo: 'Resultado', barra: false },
  praticar: { abrir: () => import('./ui/praticar.js'), titulo: 'Praticar', barra: true, aba: 'praticar' },
  estudar: { abrir: () => import('./ui/estudar.js'), titulo: 'Estudar', barra: true, aba: 'estudar' },
  loja: { abrir: () => import('./ui/loja.js'), titulo: 'Loja', barra: true, aba: 'perfil' },
  perfil: { abrir: () => import('./ui/perfil.js'), titulo: 'Perfil', barra: true, aba: 'perfil' },
  colecao: { abrir: () => import('./ui/colecao-tela.js'), titulo: 'Minha coleção', barra: true, aba: 'perfil' },
  caderno: { abrir: () => import('./ui/caderno.js'), titulo: 'Caderno de erros', barra: true, aba: 'praticar' },
  contas: { abrir: () => import('./ui/contas.js'), titulo: 'Contas do dia', barra: true, aba: 'praticar' },
  'fazer-contas': { abrir: () => import('./ui/contas-fazer.js'), titulo: 'Contas do dia', barra: false },
  olimpiadas: { abrir: () => import('./ui/olimpiadas.js'), titulo: 'Olimpíadas', barra: true, aba: 'praticar' },
  'fazer-olimpiada': { abrir: () => import('./ui/olimpiada-treino.js'), titulo: 'Olimpíadas', barra: false },
  glossario: { abrir: () => import('./ui/glossario.js'), titulo: 'Glossário', barra: true, aba: 'estudar' },
  colinhas: { abrir: () => import('./ui/colinhas.js'), titulo: 'Minhas colinhas', barra: true, aba: 'estudar' },
  tabelas: { abrir: () => import('./ui/tabelas.js'), titulo: 'Tabelas', barra: true, aba: 'estudar' },
  vespera: { abrir: () => import('./ui/vespera.js'), titulo: 'Plano da véspera', barra: true, aba: 'home' },
  album: { abrir: () => import('./ui/album.js'), titulo: 'Álbum de figurinhas', barra: true, aba: 'perfil' },
  jogos: { abrir: () => import('./ui/jogos.js'), titulo: 'Jogos e laboratórios', barra: true, aba: 'praticar' },
  labs: { abrir: () => import('./ui/labs.js'), titulo: 'Laboratórios interativos', barra: true, aba: 'praticar' },
  cartas: { abrir: async () => ({ render: (await import('./ui/cartas.js')).renderCartas }), titulo: 'Cartas colecionáveis', barra: true, aba: 'perfil' },
  ranking: { abrir: async () => ({ render: (await import('./ui/cartas.js')).renderRanking }), titulo: 'Recordes no aparelho', barra: true, aba: 'perfil' },
  flashcards: { abrir: () => import('./ui/flashcards.js'), titulo: 'Flashcards', barra: true, aba: 'praticar' },
  extras: { abrir: () => import('./ui/extras.js'), titulo: 'Materiais extras', barra: true, aba: 'estudar' },
  sobre: { abrir: () => import('./ui/sobre.js'), titulo: 'Sobre o app', barra: true, aba: 'perfil' },
  configuracoes: { abrir: () => import('./ui/configuracoes.js'), titulo: 'Configurações', barra: true, aba: 'perfil' },
  ligar: { abrir: () => import('./ui/ligar.js'), titulo: 'Ligar ao professor', barra: true, aba: 'perfil' },
  'adicionar-aluno': { abrir: () => import('./ui/alunos-adicionar.js'), titulo: 'Outro aluno', barra: false },
  'sair-do-celular': { abrir: () => import('./ui/alunos-sair.js'), titulo: 'Sair deste celular', barra: false },
  visual: { abrir: () => import('./ui/escolher-visual.js'), titulo: 'Visual do app', barra: true, aba: 'perfil' }
};

let renderizando = 0;
const lidas = new Set(['home']); // telas que esta página já leu

// Com versão nova no controle, uma tela ainda não lida viria da versão nova e se misturaria com esta página: recarrega.
async function lerTela(nome) {
  if (!lidas.has(nome) && versaoTrocou()) { location.reload(); return null; }
  const tela = await ROTAS[nome].abrir();
  lidas.add(nome);
  return tela;
}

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
  if (!Object.hasOwn(ROTAS, nome)) nome = 'home';
  const rota = ROTAS[nome];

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
    const tela = await lerTela(nome);
    if (!tela || execucao !== renderizando) return; // vai recarregar, ou o aluno já pediu outra tela
    await tela.render(container, params, { navegar: irPara, voltando: voltando() });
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
    if (['home', 'mapa', 'perfil', 'colecao'].includes(lerHash().nome) && !document.querySelector('dialog[open], [role="dialog"]')) { manterLugar(); renderizar(); }
  });
  avisarCorrecoes(() => { manterLugar(); renderizar(); });
  return renderizar();
}
