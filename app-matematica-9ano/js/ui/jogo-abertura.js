// Abertura dos jogos rápidos (J3): astronauta com o recorde, desenho do jogo, escolha da habilidade e contagem 3, 2, 1.
// Cada jogo chama abrirPartida() no lugar de começar direto. A partida em si é a moldura de jogo-rodada.js.

import { jogarRodada } from './jogo-rodada.js';
import { htmlJogoFechado } from './estados.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { miniatura } from './miniaturas.js';
import { festaParada } from './festa.js';
import { ICONES } from './icones.js';
import { esc } from './comum.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { obterJogos } from '../db/jogos-repo.js';
import { partidasPagasRestantes, MOEDAS_POR_PARTIDA } from '../motor/jogo-rodada.js';
import { opcoesDeHabilidade, falaDoRecorde } from '../motor/jogo-abertura.js';
import { hoje } from '../util/datas.js';

const PASSO_MS = 660; // 3, 2, 1 em cerca de 2 segundos

// Contagem em cima de tudo; um toque pula. Com as animações desligadas ela não aparece.
function contar(container, depois) {
  if (festaParada()) return depois();
  const tela = document.createElement('button');
  tela.type = 'button';
  tela.className = 'jogo-conta';
  container.appendChild(tela);
  let resta = 3;
  let relogio = null;
  const seguir = () => { clearTimeout(relogio); if (tela.isConnected) { tela.remove(); depois(); } };
  const passo = () => {
    if (!tela.isConnected) return; // o aluno saiu da tela no meio da contagem
    if (!resta) { seguir(); return; }
    tela.innerHTML = `<strong>${resta}</strong><span>Toque para pular</span>`;
    resta -= 1;
    relogio = setTimeout(passo, PASSO_MS);
  };
  tela.addEventListener('click', seguir);
  passo();
  tela.focus({ preventScroll: true });
  return undefined;
}

// jogo: { id, titulo }; regra: frase; porPartida; rotulo: ['afirmação', 'afirmações'];
// contagem: unidades por habilidade; montar(liberadas): itens da partida; o resto vai para a moldura.
export async function abrirPartida(container, { jogo, regra, porPartida, rotulo, contagem, montar, ...moldura }) {
  const habilidades = await listarHabilidades();
  const hab = await liberadasHoje(habilidades);
  if (!montar(hab.liberadas).length) {
    container.innerHTML = htmlJogoFechado(jogo);
    return;
  }
  const nomes = new Map(habilidades.map((h) => [h.codigo, h.titulo]));
  const { total, sozinhas } = opcoesDeHabilidade(contagem, porPartida, hab.liberadas);
  let escolha = 'todas';
  const sortear = () => montar(escolha === 'todas' ? hab.liberadas : [escolha]);
  const comecar = () => contar(container, () => jogarRodada(container, {
    ...moldura, jogo: jogo.id, titulo: jogo.titulo, sortear,
    sair: mostrar, trocar: sozinhas.length ? mostrar : null, deNovo: comecar
  }));

  async function mostrar() {
    const [cfg, pose] = await Promise.all([obterJogos(), carregarPose('apontando')]);
    const fala = falaDoRecorde(cfg.recordes[jogo.id]?.pontos, porPartida);
    const restam = partidasPagasRestantes(cfg, hoje());
    const moedas = restam
      ? `${MOEDAS_POR_PARTIDA} moedas por partida. Hoje ainda ${restam === 1 ? 'vale 1 partida' : `valem ${restam} partidas`}.`
      : 'Você já ganhou as moedas dos jogos hoje. Pode continuar jogando pelo recorde.';
    const opcao = (valor, nome, sobre) => `<label><input type="radio" name="habilidade" value="${esc(valor)}" ${valor === escolha ? 'checked' : ''}>
      <span><b>${esc(nome)}</b><small>${esc(sobre)}</small></span></label>`;
    const escolher = sozinhas.length ? `<fieldset class="jogo-habs"><legend>O que você quer jogar?</legend>
      ${opcao('todas', 'Todas misturadas', `${total} habilidades`)}
      ${sozinhas.map((s) => opcao(s.codigo, nomes.get(s.codigo) || s.codigo, `${s.quantos} ${rotulo[s.quantos === 1 ? 0 : 1]}`)).join('')}</fieldset>` : '';
    container.innerHTML = `<div class="pilha jogo-abre">
      <h1 class="sr">${esc(jogo.titulo)}</h1>
      <div class="jogo-cena"><span class="jogo-cena__astro">${htmlMascote(pose, 'mascote--respira')}</span>
        <p class="fala-card__balao" data-jogo-fala><b>${esc(fala.titulo)}</b>${esc(fala.frase)}</p></div>
      <section class="card pilha-sm"><div class="jogo-desenho">${miniatura(jogo.id)}</div>
        <p class="centro">${esc(regra)}</p>${escolher}
        <button type="button" class="botao" data-comecar>Começar</button></section>
      <p class="pequeno suave jogo-aviso">${ICONES.moeda} <span data-jogo-paga>${moedas}</span></p>
    </div>`;
    window.scrollTo(0, 0);
    container.querySelectorAll('[name=habilidade]').forEach((r) => r.addEventListener('change', () => { escolha = r.value; }));
    container.querySelector('[data-comecar]').addEventListener('click', comecar);
  }

  await mostrar();
}
