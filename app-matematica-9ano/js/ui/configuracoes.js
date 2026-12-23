// Configurações (V6.2b e V6.8), aberta pela engrenagem do Perfil: letra, tema, som, vibração, animações, alto contraste,
// espaçamento amplo, ouvir o texto (voz e leitura sozinha, js/ui/voz-ajustes.js), instalar o app, tela cheia (Etapa 1 das funcionalidades, js/ui/aparelho.js) e zerar o progresso (js/ui/zerar.js).
// Tudo vale só para este aparelho (js/db/preferencias.js). "Visual do app" entra na Etapa 2 (plano do visual V6).
import { lerPreferencia, gravarPreferencia, visuaisLiberados } from '../db/preferencias.js';
import { cartaoAjustes, cartaoTema, ligarAjustes, aplicarPreferencias } from './ajustes.js';
import { cartaoCeu, ligarCartaoCeu } from './ceu-dia.js';
import { cartaoAparencia, ligarCartaoAparencia } from './aparencia.js';
import { cartaoModoLeve, ligarModoLeve } from './modo-leve.js';
import { VISUAIS, visualAtual } from './visual.js';
import { cartoesAparelho, ligarAparelho } from './aparelho.js';
import { cartaoZerar, ligarZerar } from './zerar.js';
import { cartaoCodigoProfessor, ligarCodigoProfessor } from './codigo-professor.js';
import { vozDisponivel } from './voz.js';
import { cartaoVoz, ligarCartaoVoz } from './voz-ajustes.js';
import { perguntarVersao } from './aviso-versao.js';
import { notificacaoPossivel, notificacaoLigada, escolherNotificacao } from './notificacao-versao.js';

const ITENS = [
  ['som', 'Som', 'Sons de acerto e de erro. O simulado fica sempre em silêncio.'],
  ['vibracao', 'Vibração', 'Vibra de leve no acerto, no nível novo e na habilidade dominada. Só em celulares que vibram (Android).'],
  ['animacoes', 'Animações', 'Movimentos e transições. Desligue se incomodam.'],
  ['contraste', 'Alto contraste', 'Cores mais fortes e contornos mais grossos, para ler melhor.'],
  ['espacamento', 'Espaçamento amplo', 'Mais espaço entre letras, palavras e linhas. Ajuda quem tem dificuldade de leitura, como na dislexia.']
];
const LER_SOZINHO = ['lerSozinho', 'Ler as perguntas sozinho',
  'Lê o enunciado em voz alta assim que a questão abre. No simulado, só lê quando você toca no alto-falante.'];
const NOTIFICACAO = ['notificacao', 'Avisar versão nova por notificação',
  'Quando sair versão nova, o celular mostra um aviso na barra de notificações. Ao ligar, o celular pede permissão.'];

function cartaoItem([nome, titulo, ajuda], ligado = lerPreferencia(nome)) {
  return `<section class="card pilha-sm">
    <h2>${titulo}</h2>
    <p class="pequeno suave">${ajuda}</p>
    <div class="opcoes-letra opcoes-2" role="group" aria-label="${titulo}">
      <button type="button" class="botao botao--secundario botao--compacto" data-pref="${nome}" data-valor="sim"
        aria-pressed="${ligado}">Ligado</button>
      <button type="button" class="botao botao--secundario botao--compacto" data-pref="${nome}" data-valor="nao"
        aria-pressed="${!ligado}">Desligado</button>
    </div>
    ${nome === 'notificacao' ? '<p class="pequeno suave" id="aviso-notificacao" role="status"></p>' : ''}
  </section>`;
}

export async function render(container) {
  const versao = await perguntarVersao();
  container.innerHTML = `
    <div class="pilha grade-2">
      <div class="grade-2__inteiro"><a class="botao botao--fantasma botao--compacto" href="#/perfil">Voltar ao Perfil</a></div>
      <h1 class="grade-2__inteiro">Configurações</h1>
      ${cartaoAjustes()}
      ${visuaisLiberados().length > 1 ? `<section class="card pilha-sm"><h2>Visual do app</h2>
        <p class="pequeno suave">Atual: <strong>${VISUAIS[visualAtual()].nome}</strong>. Troque entre Constelação, Caderno e Arquipélago.</p>
        <a class="botao botao--secundario botao--compacto" href="#/visual">Escolher visual</a>
      </section>` : ''}
      ${cartaoTema()}
      ${cartaoCeu(visualAtual())}
      ${cartaoAparencia()}
      ${ITENS.map((item) => cartaoItem(item)).join('')}
      ${cartaoModoLeve()}
      ${cartaoVoz()}
      ${vozDisponivel() ? cartaoItem(LER_SOZINHO) : ''}
      ${notificacaoPossivel() ? cartaoItem(NOTIFICACAO, await notificacaoLigada()) : ''}
      ${cartoesAparelho()}
      ${cartaoCodigoProfessor()}
      ${cartaoZerar()}
      <p class="pequeno suave grade-2__inteiro">Estes ajustes ficam guardados só neste aparelho.</p>
      ${versao ? `<p class="pequeno suave grade-2__inteiro" id="versao-app">Versão do app: ${versao}</p>` : ''}
    </div>`;
  ligarAjustes(container);
  ligarCartaoCeu(container);
  ligarCartaoAparencia(container);
  ligarModoLeve(container);
  ligarAparelho(container);
  ligarZerar(container);
  ligarCodigoProfessor(container);
  ligarCartaoVoz(container);
  const marcar = (pref, ligado) => container.querySelectorAll(`[data-pref="${pref}"]`)
    .forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.valor === 'sim') === ligado)));
  container.querySelectorAll('[data-pref]').forEach((botao) => botao.addEventListener('click', async () => {
    const { pref, valor } = botao.dataset;
    if (pref === 'notificacao') {
      const ligado = await escolherNotificacao(valor === 'sim');
      marcar(pref, ligado);
      container.querySelector('#aviso-notificacao').textContent = valor === 'sim' && !ligado
        ? 'O celular não deixou mostrar notificações. Libere nas configurações do celular e tente de novo.' : '';
      return;
    }
    gravarPreferencia(pref, valor === 'sim');
    aplicarPreferencias();
    marcar(pref, valor === 'sim');
  }));
}
