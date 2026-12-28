// Jogo "Qual é?" (Etapa 8, F8.6): até 3 pistas para adivinhar o número, a figura ou a função.
// Começa com 1 pista; "Mais uma pista" ou uma opção errada mostram a seguinte. Usa a moldura comum (jogo-rodada.js).

import { abrirPartida } from './jogo-abertura.js';
import { cartaoErro } from './jogo-fim.js';
import { carregarExtra } from '../util/extras.js';
import { contarPorHabilidade } from '../motor/jogo-abertura.js';
import { htmlJogoFechado } from './estados.js';
import { montarPartida, conferirOpcao, pistasVisiveis, acabouAsPistas, itemValido, PISTAS_POR_ITEM, ITENS_POR_PARTIDA } from '../motor/jogo-pistas.js';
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
      const disse = item.opcoes.find((o) => o.id === b.dataset.opcao)?.rotulo ?? '';
      responder(false, `Com as ${PISTAS_POR_ITEM} pistas, a resposta era “${esc(certa)}”. ${esc(item.porque)}`, { treino: item, cartoes: [cartaoErro({
        titulo: item.pergunta, extra: `<ol class="jogo-erro__pares">${item.pistas.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>`,
        disse: `Você marcou: ${disse}`, certo: `Certo: ${certa}`, porque: item.porque
      })] });
      return;
    }
    b.disabled = true; // opção já descartada; a pista seguinte aparece
    erros += 1; mostrar();
  }));
}

export async function abrir(container, jogo) {
  const dados = await carregarExtra('jogos-pistas.json');
  if (!dados) { container.innerHTML = htmlJogoFechado(jogo); return; }
  await abrirPartida(container, {
    jogo, porPartida: ITENS_POR_PARTIDA, rotulo: ['item', 'itens'],
    regra: `Adivinhe com o menor número de pistas. São ${ITENS_POR_PARTIDA} por partida.`,
    contagem: contarPorHabilidade(dados.itens.filter(itemValido)),
    montar: (liberadas) => montarPartida(dados.itens, liberadas), desenharItem
  });
}
