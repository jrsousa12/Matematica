// Jogo "Classifique" (Etapa 8, F8.7): toque no item e depois na caixa certa (funciona com o dedo e com o teclado).
// Um tabuleiro por item da moldura (jogo-rodada.js); termina quando todos os itens estiverem nas caixas.

import { abrirPartida } from './jogo-abertura.js';
import { cartaoErro } from './jogo-fim.js';
import { carregarExtra } from '../util/extras.js';
import { contarPorHabilidade } from '../motor/jogo-abertura.js';
import { htmlJogoFechado } from './estados.js';
import { montarPartida, conferirColocacao, aprovado, conjuntosValidos, ITENS_POR_TABULEIRO, TABULEIROS_POR_PARTIDA } from '../motor/jogo-classifique.js';
import { esc } from './comum.js';

function desenharItem(palco, item, responder) {
  palco.innerHTML = `<p class="rotulo" data-classif-titulo>${esc(item.titulo)}</p>
    <p class="pequeno suave">${esc(item.dica)}</p>
    <div class="classif-caixas" style="--n-caixas:${item.caixas.length}">${item.caixas.map((c) => `<button type="button" class="classif-caixa" data-caixa="${c.id}" aria-label="Caixa ${esc(c.rotulo)}">
      <strong>${esc(c.rotulo)}</strong><span class="classif-dentro" data-dentro="${c.id}"></span></button>`).join('')}</div>
    <p class="pequeno suave" data-classif-placar></p>
    <div class="classif-banco" data-classif-banco>${item.itens.map((i) => `<button type="button" class="classif-ficha" data-ficha="${i.id}" aria-pressed="false">${esc(i.texto)}</button>`).join('')}</div>`;
  const placar = palco.querySelector('[data-classif-placar]');
  const porId = new Map(item.itens.map((i) => [i.id, i]));
  let escolhida = null;
  let colocados = 0;
  let erros = 0;
  const trocados = new Map(); // ficha posta na caixa errada -> caixa em que o aluno pôs da 1ª vez
  const atualizar = () => { placar.textContent = `Colocados: ${colocados} de ${item.itens.length} · erros: ${erros}`; };
  atualizar();

  const marcar = (id) => {
    escolhida = id;
    palco.querySelectorAll('[data-ficha]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ficha === id)));
  };
  palco.querySelectorAll('[data-ficha]').forEach((b) => b.addEventListener('click', () => marcar(b.dataset.ficha === escolhida ? null : b.dataset.ficha)));
  palco.querySelectorAll('[data-caixa]').forEach((caixa) => caixa.addEventListener('click', () => {
    if (!escolhida) { placar.textContent = 'Primeiro toque num item, depois na caixa.'; return; }
    const ficha = palco.querySelector(`[data-ficha="${escolhida}"]`);
    if (conferirColocacao(porId.get(escolhida), caixa.dataset.caixa)) {
      // Dentro da caixa vira um rótulo simples (botão dentro de botão não é válido e engoliria o toque).
      const posto = document.createElement('span');
      posto.className = 'classif-ficha classif-ficha--certa';
      posto.textContent = ficha.textContent;
      caixa.querySelector('[data-dentro]').appendChild(posto);
      ficha.remove();
      colocados += 1; marcar(null); atualizar();
      if (colocados === item.itens.length) {
        const bom = aprovado(erros);
        const nome = (id) => item.caixas.find((c) => c.id === id).rotulo;
        const fichas = [...trocados.keys()].map((id) => porId.get(id));
        const erro = fichas.length ? { treino: { ...item, itens: fichas }, cartoes: [...trocados].map(([id, caixaId]) => cartaoErro({
          acima: item.titulo, titulo: porId.get(id).texto, disse: `Você pôs em ${nome(caixaId)}`, certo: `É ${nome(porId.get(id).caixa)}`
        })) } : null;
        responder(bom, `${erros === 0 ? 'Sem nenhum erro!' : `${erros} ${erros === 1 ? 'erro' : 'erros'}.`} ${bom ? '' : 'Releia a dica no alto antes de escolher a caixa.'}`, erro);
      }
      return;
    }
    erros += 1; atualizar();
    if (!trocados.has(escolhida)) trocados.set(escolhida, caixa.dataset.caixa);
    ficha.classList.add('classif-ficha--errada');
    setTimeout(() => ficha.classList.remove('classif-ficha--errada'), 600);
  }));
}

export async function abrir(container, jogo) {
  const dados = await carregarExtra('jogos-classifique.json');
  if (!dados) { container.innerHTML = htmlJogoFechado(jogo); return; }
  await abrirPartida(container, {
    jogo, porPartida: ITENS_POR_TABULEIRO * TABULEIROS_POR_PARTIDA, rotulo: ['item', 'itens'],
    regra: `Toque num item e depois na caixa certa. São ${TABULEIROS_POR_PARTIDA} tabuleiros por partida.`,
    contagem: contarPorHabilidade(conjuntosValidos(dados.conjuntos), (c) => c.itens.length),
    montar: (liberadas) => montarPartida(dados.conjuntos, liberadas), desenharItem
  });
}
