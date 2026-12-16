// Jogo "Classifique" (Etapa 8, F8.7): toque no item e depois na caixa certa (funciona com o dedo e com o teclado).
// Um tabuleiro por item da moldura (jogo-rodada.js); termina quando todos os itens estiverem nas caixas.

import { jogarRodada } from './jogo-rodada.js';
import { carregarExtra } from '../util/extras.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { montarPartida, conferirColocacao, aprovado } from '../motor/jogo-classifique.js';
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
        responder(bom, `${erros === 0 ? 'Sem nenhum erro!' : `${erros} ${erros === 1 ? 'erro' : 'erros'}.`} ${bom ? '' : 'Releia a dica no alto antes de escolher a caixa.'}`);
      }
      return;
    }
    erros += 1; atualizar();
    ficha.classList.add('classif-ficha--errada');
    setTimeout(() => ficha.classList.remove('classif-ficha--errada'), 600);
  }));
}

export async function abrir(container, jogo) {
  const [dados, hab] = await Promise.all([carregarExtra('jogos-classifique.json'), listarHabilidades().then(liberadasHoje)]);
  const sortear = () => montarPartida(dados?.conjuntos, hab.liberadas);
  if (!dados || !sortear().length) {
    container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>${esc(jogo.titulo)}</h1>
      <p>Este jogo usa o que você já estudou, e ainda não há nada liberado para ele. Volte quando o professor liberar mais habilidades.</p>
      <a class="botao" href="#/jogos">Voltar aos jogos</a></section></div>`;
    return;
  }
  jogarRodada(container, { jogo: jogo.id, titulo: jogo.titulo, sortear, desenharItem });
}
