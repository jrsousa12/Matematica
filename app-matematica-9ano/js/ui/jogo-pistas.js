// Jogo "Qual é?" (Etapa 8, F8.6): até 3 pistas para adivinhar o número, a figura ou a função.
// Começa com 1 pista; "Mais uma pista" ou uma opção errada mostram a seguinte. Usa a moldura comum (jogo-rodada.js).

import { jogarRodada } from './jogo-rodada.js';
import { carregarExtra } from '../util/extras.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { montarPartida, conferirOpcao, pistasVisiveis, acabouAsPistas, PISTAS_POR_ITEM } from '../motor/jogo-pistas.js';
import { esc } from './comum.js';

function desenharItem(palco, item, responder) {
  let erros = 0;
  let pedidas = 0;
  palco.innerHTML = `<p class="rotulo" data-pistas-pergunta>${esc(item.pergunta)}</p>
    <ol class="pistas-lista" data-pistas-lista></ol>
    <div class="decida-opcoes pistas-opcoes">${item.opcoes.map((o) => `<button type="button" class="botao botao--secundario" data-opcao="${o.id}">${esc(o.rotulo)}</button>`).join('')}</div>
    <button type="button" class="botao botao--fantasma botao--compacto" data-mais-pista>Mais uma pista</button>`;
  const lista = palco.querySelector('[data-pistas-lista]');
  const mais = palco.querySelector('[data-mais-pista]');

  const mostrar = () => {
    const n = pistasVisiveis(erros, pedidas);
    lista.innerHTML = item.pistas.slice(0, n).map((p, k) => `<li class="pistas-pista" data-pista="${k + 1}"><span class="pistas-num">Pista ${k + 1}</span> ${esc(p)}</li>`).join('');
    mais.hidden = acabouAsPistas(n);
    return n;
  };
  mostrar();

  mais.addEventListener('click', () => { pedidas += 1; mostrar(); });
  palco.querySelectorAll('[data-opcao]').forEach((b) => b.addEventListener('click', () => {
    const certa = item.opcoes.find((o) => o.id === item.certa)?.rotulo ?? '';
    if (conferirOpcao(item, b.dataset.opcao)) {
      const usadas = pistasVisiveis(erros, pedidas);
      b.classList.add('decida-opcao--certa');
      responder(true, `Achou com ${usadas} ${usadas === 1 ? 'pista' : 'pistas'}. ${esc(item.porque)}`);
      return;
    }
    const visiveis = pistasVisiveis(erros, pedidas);
    b.classList.add('decida-opcao--errada');
    if (acabouAsPistas(visiveis)) {
      palco.querySelector(`[data-opcao="${item.certa}"]`)?.classList.add('decida-opcao--certa');
      responder(false, `Com as ${PISTAS_POR_ITEM} pistas, a resposta era “${esc(certa)}”. ${esc(item.porque)}`);
      return;
    }
    b.disabled = true; // opção já descartada; a pista seguinte aparece
    erros += 1; mostrar();
  }));
}

export async function abrir(container, jogo) {
  const [dados, hab] = await Promise.all([carregarExtra('jogos-pistas.json'), listarHabilidades().then(liberadasHoje)]);
  const sortear = () => montarPartida(dados?.itens, hab.liberadas);
  if (!dados || !sortear().length) {
    container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>${esc(jogo.titulo)}</h1>
      <p>Este jogo usa o que você já estudou, e ainda não há nada liberado para ele. Volte quando o professor liberar mais habilidades.</p>
      <a class="botao" href="#/jogos">Voltar aos jogos</a></section></div>`;
    return;
  }
  jogarRodada(container, { jogo: jogo.id, titulo: jogo.titulo, sortear, desenharItem });
}
