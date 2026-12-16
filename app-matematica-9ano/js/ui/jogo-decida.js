// Jogo "Decida rápido" (Etapa 8, F8.3): um toque entre duas opções, em partidas de 10 itens.
// O "Mito ou verdade" (F8.5) usa o mesmo desenho com outro arquivo de dados (`jogo.arquivo`).
// Usa a moldura comum (jogo-rodada.js); aqui só ficam os dados, o sorteio e o desenho do item.

import { jogarRodada } from './jogo-rodada.js';
import { carregarExtra } from '../util/extras.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { montarPartida, conferirOpcao } from '../motor/jogo-decida.js';
import { esc } from './comum.js';

function desenharItem(palco, item, responder) {
  palco.innerHTML = `<p class="rotulo" data-decida-pergunta>${esc(item.pergunta)}</p>
    <p class="decida-texto" data-decida-texto>${esc(item.texto)}</p>
    <div class="decida-opcoes">${item.opcoes.map((o) => `<button type="button" class="botao botao--secundario" data-opcao="${o.id}">${esc(o.rotulo)}</button>`).join('')}</div>`;
  palco.querySelectorAll('[data-opcao]').forEach((b) => b.addEventListener('click', () => {
    const certa = item.opcoes.find((o) => o.id === item.certa)?.rotulo ?? '';
    const acertou = conferirOpcao(item, b.dataset.opcao);
    b.classList.add(acertou ? 'decida-opcao--certa' : 'decida-opcao--errada');
    responder(acertou, `${acertou ? '' : `A resposta era “${esc(certa)}”. `}${esc(item.porque)}`);
  }));
}

export async function abrir(container, jogo) {
  const [dados, hab] = await Promise.all([carregarExtra(jogo.arquivo || 'jogos-decida.json'), listarHabilidades().then(liberadasHoje)]);
  const sortear = () => montarPartida(dados?.modos, hab.liberadas);
  if (!dados || !sortear().length) {
    container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>${esc(jogo.titulo)}</h1>
      <p>Este jogo usa o que você já estudou, e ainda não há nada liberado para ele. Volte quando o professor liberar mais habilidades.</p>
      <a class="botao" href="#/jogos">Voltar aos jogos</a></section></div>`;
    return;
  }
  jogarRodada(container, { jogo: jogo.id, titulo: jogo.titulo, sortear, desenharItem });
}
