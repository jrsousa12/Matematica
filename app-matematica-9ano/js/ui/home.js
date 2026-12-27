// Tela inicial (P3g): números do aluno, stories do dia, "momento" e a trilha de habilidades em S.

import { resumoHome, resumoMapa } from '../motor/resumos.js';
import { montarTrilha } from '../motor/trilha.js';
import { montarStories, marcarVisto } from '../motor/stories.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';
import { desafiosAbertos } from '../motor/sessao-desafio.js';
import { hoje, formatarDiaBr } from '../util/datas.js';
import { situacaoPar } from '../db/desafio-repo.js';
import { lerStoriesVistos, gravarStoriesVistos, mostrarAvisoVisuais, marcarAvisoVisuais, mostrarAvisoPassagem, marcarAvisoPassagem } from '../db/preferencias.js';
import { htmlTopoTrilha, htmlMomento, htmlTrilha, htmlEstrelasFundo, botaoAgora, idDoNo } from './trilha.js';
import { abrirFolha } from './trilha-folha.js';
import { htmlFileiraStories, htmlBotoesStories, criarVisor } from './stories.js';
import { executarAcao } from './home-acoes.js';
import { situacaoFerias } from '../motor/sessao-ferias.js';
import { htmlFerias } from './ferias.js';
import { instalarEmAberto, emIphone, dispensarInstalar } from './aparelho.js';
import { mostrarCuriosidade } from './curiosidade.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { htmlFala, ligarMascote } from './home-mascote.js';
import { carregarFalas } from '../util/extras.js';
import { falaDaInicio } from '../motor/falas.js';
import { obterMissoesHoje } from '../db/missoes-repo.js';
import { montarMissoes, destinosDasMissoes } from './missoes.js';
import { mostrarBausPendentes } from './bau.js';

// Toques na trilha: abrir/fechar bimestre recolhido e a folha de cada bolinha.
function ligarTrilha(raiz, trilha, balao) {
  const nos = new Map(trilha.secoes.flatMap((s) => s.nos.map((n) => [idDoNo(n), n])));
  raiz.addEventListener('click', (e) => {
    const faixa = e.target.closest('.trilha-faixa--botao');
    if (faixa) {
      const aberto = faixa.getAttribute('aria-expanded') === 'true';
      faixa.setAttribute('aria-expanded', String(!aberto));
      faixa.nextElementSibling.hidden = aberto;
      return;
    }
    const no = e.target.closest('[data-no]');
    if (no) abrirFolha(raiz, nos.get(no.dataset.no), balao, no);
  });
}

// Fileira de stories e visor. Ao fechar um story ele vira "visto hoje" e vai para o fim da fileira.
function ligarStories(raiz, r, ctx, navegar) {
  let vistos = ctx.vistos;
  let lista = montarStories(r, ctx);
  const visor = criarVisor({
    buscar: (id) => lista.find((s) => s.id === id),
    aoAcionar: (cta) => executarAcao(cta.acao, cta.bimestre, navegar),
    aoDispensar: () => { dispensarInstalar(); },
    aoFechar: (story, origem) => {
      vistos = marcarVisto(vistos, story.id, ctx.dia);
      gravarStoriesVistos(vistos);
      if (story.id === 'visual') marcarAvisoVisuais();
      if (story.id === 'passagem') marcarAvisoPassagem();
      ctx.instalar = instalarEmAberto();
      lista = montarStories(r, { ...ctx, vistos });
      const fila = raiz.querySelector('.stories');
      const rolagem = fila.scrollLeft;
      fila.innerHTML = htmlBotoesStories(lista);
      fila.scrollLeft = rolagem;
      if (origem) raiz.querySelector(`[data-story="${origem}"]`)?.focus();
    }
  });
  raiz.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-story]');
    if (botao) visor.abrir(botao.dataset.story, botao.dataset.story);
  });
  return htmlFileiraStories(lista);
}

// Astronauta da bolinha de agora: a pose e a frase vêm do momento (js/motor/falas.js). Sem arquivo, a trilha fica sem ele.
async function montarMascote(r, dia, par) {
  const textos = await carregarFalas();
  if (!textos) return null;
  const fala = falaDaInicio(textos, r, { dia, hora: new Date().getHours(), nome: r.nome, par: Boolean(par) });
  const svg = htmlMascote(await carregarPose(fala.pose), 'mascote--respira');
  const rodape = par ? `Par ativo${par.fim ? ` até ${formatarDiaBr(par.fim)}` : ''}` : '';
  return svg ? { svg, par: fala.pose === 'par', fala: htmlFala({ ...fala, rodape: fala.pose === 'par' ? rodape : '' }) } : null;
}

export async function render(container, params, { navegar }) {
  const [r, miniLivre, mapa, desafios] = await Promise.all([resumoHome(), miniDaSemanaDisponivel(), resumoMapa(), desafiosAbertos()]);
  const dia = hoje();
  const ctx = {
    dia, miniLivre, desafios, vistos: lerStoriesVistos(dia), instalar: instalarEmAberto(), ios: emIphone(),
    novosVisuais: mostrarAvisoVisuais(), passagem: mostrarAvisoPassagem()
  };
  if (container.isConnected === false) return; // outra tela já abriu por cima
  document.getElementById('topo-extra').textContent = `Nível ${r.nivel.nivel}`;
  const trilha = montarTrilha(mapa.bimestres, r.habilidade, { chefoes: r.chefoes || [], trofeus: r.trofeus || [] });
  const balao = trilha.agora ? botaoAgora(r) : null;
  const par = (await situacaoPar().catch(() => ({ ativo: null }))).ativo;
  const mascote = trilha.agora ? await montarMascote(r, dia, par) : null;
  const ferias = htmlFerias(await situacaoFerias());
  // Daqui até o conteúdo entrar não pode haver espera: a tela ficaria só com o céu, vazia, em celular lento.
  container.innerHTML = `${htmlEstrelasFundo()}<div class="pilha inicio-trilha"><div data-stories></div></div>`;
  const raiz = container.querySelector('.inicio-trilha');
  const stories = ligarStories(raiz, r, ctx, navegar);
  raiz.innerHTML = `${htmlTopoTrilha(r)}${stories}${ferias}${htmlMomento(r, balao)}${htmlTrilha(trilha, balao, mascote)}`;

  // Os toques são ligados antes de qualquer espera: com o conteúdo grande, buscar as missões leva uns instantes
  // e um toque nesse intervalo se perdia (o botão já aparecia, mas ainda não respondia).
  let tocou = false;
  raiz.addEventListener('click', () => { tocou = true; }, { once: true, capture: true });
  ligarTrilha(raiz, trilha, balao);
  ligarMascote(raiz);
  raiz.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    botao.disabled = true;
    if (!await executarAcao(botao.dataset.acao, botao.dataset.bimestre, navegar)) botao.disabled = false;
  });
  const [missoes, destinos] = await Promise.all([obterMissoesHoje().catch(() => null), destinosDasMissoes(r.habilidade).catch(() => ({}))]);
  montarMissoes(raiz, missoes, destinos); // P5d
  container.querySelector('.no--agora')?.scrollIntoView({ block: 'center' });
  await mostrarBausPendentes(); // P5d: baú que ficou para abrir (ex.: app fechado no meio)
  await mostrarCuriosidade(raiz, r, () => tocou).catch(() => {}); // o astronauta nunca pode atrapalhar a Início
}
