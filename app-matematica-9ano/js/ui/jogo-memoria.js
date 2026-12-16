// Jogo da memória (Etapa 8, F8.1): vire duas cartas e ache os pares. Um tabuleiro por item da moldura
// (jogo-rodada.js); o tabuleiro termina quando todos os pares forem achados.

import { jogarRodada } from './jogo-rodada.js';
import { carregarExtra } from '../util/extras.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { montarPartida, formamPar, aprovado, PARES_POR_TABULEIRO } from '../motor/jogo-memoria.js';
import { esc } from './comum.js';

const PAUSA_ERRO_MS = 900;

function desenharItem(palco, item, responder) {
  palco.innerHTML = `<p class="rotulo" data-memoria-titulo>${esc(item.titulo)}</p>
    <p class="pequeno suave" data-memoria-dica>${esc(item.dica)}</p>
    <div class="memoria-grade">${item.cartas.map((c) => `<button type="button" class="memoria-carta" data-carta="${c.id}" aria-pressed="false">${esc(c.texto)}</button>`).join('')}</div>
    <p class="pequeno suave" data-memoria-placar>Pares achados: 0 de ${PARES_POR_TABULEIRO} · erros: 0</p>`;
  const botoes = new Map([...palco.querySelectorAll('[data-carta]')].map((b) => [b.dataset.carta, b]));
  const cartas = new Map(item.cartas.map((c) => [c.id, c]));
  const placar = palco.querySelector('[data-memoria-placar]');
  let abertas = [];
  let achados = 0;
  let erros = 0;
  let trava = false;

  const atualizar = () => { placar.textContent = `Pares achados: ${achados} de ${PARES_POR_TABULEIRO} · erros: ${erros}`; };
  const fechar = (ids) => ids.forEach((id) => { botoes.get(id).classList.remove('memoria-carta--aberta'); botoes.get(id).setAttribute('aria-pressed', 'false'); });

  const tocar = (id) => {
    if (trava || abertas.includes(id) || botoes.get(id).disabled) return;
    abertas.push(id);
    botoes.get(id).classList.add('memoria-carta--aberta');
    botoes.get(id).setAttribute('aria-pressed', 'true');
    if (abertas.length < 2) return;
    const [x, y] = abertas;
    if (formamPar(cartas.get(x), cartas.get(y))) {
      [x, y].forEach((i) => { botoes.get(i).classList.add('memoria-carta--par'); botoes.get(i).disabled = true; });
      abertas = []; achados += 1; atualizar();
      if (achados === PARES_POR_TABULEIRO) {
        const bom = aprovado(erros);
        responder(bom, `${erros === 0 ? 'Sem nenhum erro!' : `${erros} ${erros === 1 ? 'erro' : 'erros'}.`} ${bom ? '' : 'Tente guardar a posição das cartas antes de virar a segunda.'}`);
      }
      return;
    }
    erros += 1; atualizar(); trava = true;
    setTimeout(() => { fechar(abertas); abertas = []; trava = false; }, PAUSA_ERRO_MS);
  };
  botoes.forEach((b, id) => b.addEventListener('click', () => tocar(id)));
}

export async function abrir(container, jogo) {
  const [dados, hab] = await Promise.all([carregarExtra('jogos-memoria.json'), listarHabilidades().then(liberadasHoje)]);
  const sortear = () => montarPartida(dados?.conjuntos, hab.liberadas);
  if (!dados || !sortear().length) {
    container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>${esc(jogo.titulo)}</h1>
      <p>Este jogo usa o que você já estudou, e ainda não há nada liberado para ele. Volte quando o professor liberar mais habilidades.</p>
      <a class="botao" href="#/jogos">Voltar aos jogos</a></section></div>`;
    return;
  }
  jogarRodada(container, { jogo: jogo.id, titulo: jogo.titulo, sortear, desenharItem });
}
