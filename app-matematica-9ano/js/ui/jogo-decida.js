// Jogo "Decida rápido" (Etapa 8, F8.3): um toque entre duas opções, em partidas de 10 itens.
// O "Mito ou verdade" (F8.5) usa o mesmo desenho com outro arquivo de dados (`jogo.arquivo`).
// Usa a moldura comum (jogo-rodada.js); aqui só ficam os dados, o sorteio e o desenho do item.

import { abrirPartida } from './jogo-abertura.js';
import { cartaoErro } from './jogo-fim.js';
import { carregarExtra } from '../util/extras.js';
import { contarPorHabilidade } from '../motor/jogo-abertura.js';
import { htmlJogoFechado } from './estados.js';
import { montarPartida, conferirOpcao, itensDosModos, ITENS_POR_PARTIDA } from '../motor/jogo-decida.js';
import { esc } from './comum.js';

function desenharItem(palco, item, responder) {
  palco.innerHTML = `<p class="rotulo" data-decida-pergunta>${esc(item.pergunta)}</p>
    <p class="decida-texto" data-decida-texto>${esc(item.texto)}</p>
    <div class="decida-opcoes">${item.opcoes.map((o) => `<button type="button" class="botao botao--secundario" data-opcao="${o.id}">${esc(o.rotulo)}</button>`).join('')}</div>`;
  palco.querySelectorAll('[data-opcao]').forEach((b) => b.addEventListener('click', () => {
    const certa = item.opcoes.find((o) => o.id === item.certa)?.rotulo ?? '';
    const acertou = conferirOpcao(item, b.dataset.opcao);
    b.classList.add(acertou ? 'decida-opcao--certa' : 'decida-opcao--errada');
    const disse = item.opcoes.find((o) => o.id === b.dataset.opcao)?.rotulo ?? '';
    const mito = item.pergunta === 'Mito ou verdade?';
    const erro = acertou ? null : { treino: item, cartoes: [cartaoErro({
      acima: mito ? '' : item.pergunta, titulo: item.texto, porque: item.porque,
      disse: mito ? `Você disse ${disse.toLowerCase()}` : `Você marcou: ${disse}`,
      certo: mito ? `É ${certa.toLowerCase()}` : `Certo: ${certa}`
    })] };
    responder(acertou, `${acertou ? '' : `A resposta era “${esc(certa)}”. `}${esc(item.porque)}`, erro);
  }));
}

export async function abrir(container, jogo) {
  const dados = await carregarExtra(jogo.arquivo || 'jogos-decida.json');
  if (!dados) { container.innerHTML = htmlJogoFechado(jogo); return; }
  const mitos = jogo.id === 'mitos';
  await abrirPartida(container, {
    jogo, porPartida: ITENS_POR_PARTIDA, rotulo: mitos ? ['afirmação', 'afirmações'] : ['item', 'itens'],
    regra: mitos ? `Leia a afirmação e decida: é verdade ou é mito? São ${ITENS_POR_PARTIDA} por partida.` : `Leia e toque na opção certa. São ${ITENS_POR_PARTIDA} por partida.`,
    contagem: contarPorHabilidade(itensDosModos(dados.modos)),
    montar: (liberadas) => montarPartida(dados.modos, liberadas), desenharItem
  });
}
