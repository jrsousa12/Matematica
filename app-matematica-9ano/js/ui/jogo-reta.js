// Jogo "Ordenar na reta" (Etapa 8, F8.8): toque nos números, um a um, na ordem pedida (menor ao maior ou o contrário).
// O número certo vai para a reta; o errado conta um erro. Usa a moldura comum (jogo-rodada.js).

import { jogarRodada } from './jogo-rodada.js';
import { carregarExtra } from '../util/extras.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';
import { montarPartida, conferirToque, aprovado, NUMEROS_POR_ITEM } from '../motor/jogo-reta.js';
import { esc } from './comum.js';

function desenharItem(palco, item, responder) {
  const crescente = item.ordem === 'crescente';
  const [inicio, fim] = crescente ? ['menor', 'maior'] : ['maior', 'menor'];
  palco.innerHTML = `<p class="rotulo" data-reta-titulo>Ponha os números em ordem ${item.ordem}</p>
    <p class="pequeno suave">${esc(item.dica)}</p>
    <div class="reta-eixo" aria-hidden="true"><span>${inicio}</span><span class="reta-seta"></span><span>${fim}</span></div>
    <ol class="reta-linha" data-reta-linha aria-label="Números na ordem ${item.ordem}">${item.banco.map((_, k) => `<li class="reta-casa" data-casa="${k}"><span class="reta-pos">${k + 1}º</span></li>`).join('')}</ol>
    <p class="pequeno suave" data-reta-placar></p>
    <div class="classif-banco" data-reta-banco>${item.banco.map((n) => `<button type="button" class="classif-ficha" data-numero="${n.id}">${esc(n.texto)}</button>`).join('')}</div>`;
  const placar = palco.querySelector('[data-reta-placar]');
  let colocados = 0;
  let erros = 0;
  const atualizar = () => { placar.textContent = `Na reta: ${colocados} de ${NUMEROS_POR_ITEM} · erros: ${erros}`; };
  atualizar();

  palco.querySelectorAll('[data-numero]').forEach((b) => b.addEventListener('click', () => {
    if (conferirToque(item, colocados, b.dataset.numero)) {
      const casa = palco.querySelector(`[data-casa="${colocados}"]`);
      casa.classList.add('reta-casa--cheia');
      casa.insertAdjacentHTML('beforeend', `<span class="classif-ficha classif-ficha--certa" data-posto>${esc(b.textContent)}</span>`);
      b.remove();
      colocados += 1; atualizar();
      if (colocados === NUMEROS_POR_ITEM) {
        const bom = aprovado(erros);
        const semErro = erros === 0 ? 'Sem nenhum erro!' : `${erros} ${erros === 1 ? 'erro' : 'erros'}.`;
        responder(bom, `${semErro} ${bom ? '' : 'Passe tudo para decimal e compare de novo.'}`);
      }
      return;
    }
    erros += 1; atualizar();
    b.classList.add('classif-ficha--errada');
    setTimeout(() => b.classList.remove('classif-ficha--errada'), 600);
  }));
}

export async function abrir(container, jogo) {
  const [dados, hab] = await Promise.all([carregarExtra('jogos-reta.json'), listarHabilidades().then(liberadasHoje)]);
  const sortear = () => montarPartida(dados?.itens, hab.liberadas);
  if (!dados || !sortear().length) {
    container.innerHTML = `<div class="pilha"><section class="card pilha-sm"><h1>${esc(jogo.titulo)}</h1>
      <p>Este jogo usa o que você já estudou, e ainda não há nada liberado para ele. Volte quando o professor liberar mais habilidades.</p>
      <a class="botao" href="#/jogos">Voltar aos jogos</a></section></div>`;
    return;
  }
  jogarRodada(container, { jogo: jogo.id, titulo: jogo.titulo, sortear, desenharItem });
}
