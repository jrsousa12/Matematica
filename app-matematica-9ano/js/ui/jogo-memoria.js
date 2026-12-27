// Jogo da memória (Etapa 8, F8.1): vire duas cartas e ache os pares. Um tabuleiro por item da moldura
// (jogo-rodada.js); o tabuleiro termina quando todos os pares forem achados.

import { abrirPartida } from './jogo-abertura.js';
import { cartaoErro } from './jogo-fim.js';
import { carregarExtra } from '../util/extras.js';
import { contarPorHabilidade } from '../motor/jogo-abertura.js';
import { htmlJogoFechado } from './estados.js';
import { montarPartida, formamPar, aprovado, conjuntosValidos, PARES_POR_TABULEIRO, TABULEIROS_POR_PARTIDA } from '../motor/jogo-memoria.js';
import { esc } from './comum.js';
import { embaralhar } from '../motor/missao.js';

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
        const erro = bom ? null : { treino: { ...item, cartas: embaralhar(item.cartas, Math.random) }, cartoes: [cartaoErro({
          titulo: item.titulo, disse: `${erros} erros`, extra: `<ul class="jogo-erro__pares">${item.cartas.filter((c) => c.lado === 'a')
            .map((c) => `<li>${esc(c.texto)} = ${esc(item.cartas.find((d) => d.par === c.par && d.lado === 'b').texto)}</li>`).join('')}</ul>`
        })] };
        responder(bom, `${erros === 0 ? 'Sem nenhum erro!' : `${erros} ${erros === 1 ? 'erro' : 'erros'}.`} ${bom ? '' : 'Tente guardar a posição das cartas antes de virar a segunda.'}`, erro);
      }
      return;
    }
    erros += 1; atualizar(); trava = true;
    setTimeout(() => { fechar(abertas); abertas = []; trava = false; }, PAUSA_ERRO_MS);
  };
  botoes.forEach((b, id) => b.addEventListener('click', () => tocar(id)));
}

export async function abrir(container, jogo) {
  const dados = await carregarExtra('jogos-memoria.json');
  if (!dados) { container.innerHTML = htmlJogoFechado(jogo); return; }
  await abrirPartida(container, {
    jogo, porPartida: PARES_POR_TABULEIRO * TABULEIROS_POR_PARTIDA, rotulo: ['par', 'pares'], semErro: 'Nada para rever!',
    regra: `Vire duas cartas e ache os pares. São ${TABULEIROS_POR_PARTIDA} tabuleiros por partida.`,
    contagem: contarPorHabilidade(conjuntosValidos(dados.conjuntos), (c) => c.pares.length),
    montar: (liberadas) => montarPartida(dados.conjuntos, liberadas), desenharItem
  });
}
