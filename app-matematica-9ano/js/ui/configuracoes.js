// Configurações (V6.2b e V6.8), aberta pela engrenagem do Perfil: letra, tema, som, vibração, animações, alto contraste,
// espaçamento amplo, ouvir o texto (voz e leitura sozinha, js/ui/voz-ajustes.js), instalar o app, tela cheia (Etapa 1 das funcionalidades, js/ui/aparelho.js) e zerar o progresso (js/ui/zerar.js).
// Desde a U5 da beleza uniforme (28/12/2026), em 6 grupos com desenho; as peças estão em js/ui/ajuste-peca.js.
// Tudo vale só para este aparelho (js/db/preferencias.js).
import { cartaoModoTeste, ligarModoTeste } from '../util/ambiente.js';
import { lerPreferencia, gravarPreferencia, visuaisLiberados } from '../db/preferencias.js';
import { grupo, linha, chaveLiga } from './ajuste-peca.js';
import { linhaLetra, linhaTema, ligarAjustes, aplicarPreferencias } from './ajustes.js';
import { linhaCeu, ligarCartaoCeu } from './ceu-dia.js';
import { linhaAparencia, ligarCartaoAparencia } from './aparencia.js';
import { linhaModoLeve, ligarModoLeve } from './modo-leve.js';
import { VISUAIS, visualAtual } from './visual.js';
import { linhasAparelho, ligarAparelho } from './aparelho.js';
import { cartaoZerar, ligarZerar } from './zerar.js';
import { cartaoCodigoProfessor, ligarCodigoProfessor } from './codigo-professor.js';
import { vozDisponivel } from './voz.js';
import { linhaVoz, ligarVoz } from './voz-ajustes.js';
import { perguntarVersao } from './aviso-versao.js';
import { notificacaoPossivel, notificacaoLigada, escolherNotificacao } from './notificacao-versao.js';

const ITENS = {
  som: ['som', 'Som', 'Acerto e erro. O simulado fica sempre em silêncio.'],
  vibracao: ['vibracao', 'Vibração', 'Vibra de leve no acerto e no nível novo. Só em celulares que vibram (Android).'],
  animacoes: ['animacoes', 'Animações', 'Movimentos e transições. Desligue se incomodam.'],
  contraste: ['contraste', 'Alto contraste', 'Cores mais fortes e contornos mais grossos, para ler melhor.'],
  espacamento: ['espacamento', 'Espaçamento amplo', 'Mais espaço entre letras, palavras e linhas. Ajuda na dislexia.']
};
const LER_SOZINHO = ['lerSozinho', 'Ler as perguntas sozinho',
  'Lê o enunciado assim que a questão abre. No simulado, só quando você toca no alto-falante.'];
const NOTIFICACAO = ['notificacao', 'Avisar versão nova',
  'O celular mostra um aviso quando sair versão nova. Ao ligar, ele pede permissão.'];

const chavePref = ([nome, titulo, texto], ligado = lerPreferencia(nome)) => chaveLiga(nome, titulo, texto, ligado);

// O Arquipélago só existe no app de teste: no principal, a linha não aparece.
const linhaVisual = () => (visuaisLiberados().length > 1 ? linha({ titulo: 'Visual do app',
  texto: `Atual: <strong>${VISUAIS[visualAtual()].nome}</strong>.`,
  corpo: '<a class="botao botao--secundario botao--compacto" href="#/visual">Escolher visual</a>' }) : '');

export async function render(container) {
  const versao = await perguntarVersao();
  container.innerHTML = `
    <div class="pilha grade-2">
            <h1 class="sr">Configurações</h1>
      ${cartaoModoTeste()}
      ${grupo('tela', 'Aparência', linhaLetra() + linhaTema() + linhaCeu(visualAtual()) + linhaAparencia() + linhaVisual())}
      ${grupo('som', 'Sons e voz', chavePref(ITENS.som) + chavePref(ITENS.vibracao) + linhaVoz() + (vozDisponivel() ? chavePref(LER_SOZINHO) : ''))}
      ${grupo('ler', 'Leitura e conforto', chavePref(ITENS.animacoes) + chavePref(ITENS.contraste) + chavePref(ITENS.espacamento) + linhaModoLeve())}
      ${grupo('celular', 'Este celular', linhasAparelho() + (notificacaoPossivel() ? chavePref(NOTIFICACAO, await notificacaoLigada()) : ''))}
      ${cartaoCodigoProfessor()}
      ${cartaoZerar()}
      <p class="pequeno suave grade-2__inteiro">Estes ajustes ficam guardados só neste aparelho.</p>
      ${versao ? `<p class="pequeno suave grade-2__inteiro" id="versao-app">Versão do app: ${versao}</p>` : ''}
    </div>`;
  ligarAjustes(container);
  ligarModoTeste(container);
  ligarCartaoCeu(container);
  ligarCartaoAparencia(container);
  ligarModoLeve(container);
  ligarAparelho(container);
  ligarZerar(container);
  ligarCodigoProfessor(container);
  ligarVoz(container);
  container.querySelectorAll('[data-pref]').forEach((botao) => botao.addEventListener('click', async () => {
    const { pref } = botao.dataset;
    const quer = botao.getAttribute('aria-checked') !== 'true';
    if (pref === 'notificacao') {
      const ligado = await escolherNotificacao(quer);
      botao.setAttribute('aria-checked', String(ligado));
      container.querySelector('#aviso-notificacao').textContent = quer && !ligado
        ? 'O celular não deixou mostrar notificações. Libere nas configurações do celular e tente de novo.' : '';
      return;
    }
    gravarPreferencia(pref, quer);
    aplicarPreferencias();
    botao.setAttribute('aria-checked', String(quer));
  }));
}
