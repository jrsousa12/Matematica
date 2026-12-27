// Jogo "Ordenar na reta" (Etapa 8, F8.8): toque nos números, um a um, na ordem pedida (menor ao maior ou o contrário).
// O número certo vai para a reta; o errado conta um erro. Usa a moldura comum (jogo-rodada.js).

import { abrirPartida } from './jogo-abertura.js';
import { cartaoErro } from './jogo-fim.js';
import { carregarExtra } from '../util/extras.js';
import { contarPorHabilidade } from '../motor/jogo-abertura.js';
import { htmlJogoFechado } from './estados.js';
import { montarPartida, conferirToque, aprovado, itemValido, NUMEROS_POR_ITEM, ITENS_POR_PARTIDA } from '../motor/jogo-reta.js';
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
        const erro = erros ? { treino: item, cartoes: [cartaoErro({
          titulo: `Ordem ${item.ordem}`, disse: semErro.replace('.', ''),
          extra: `<ol class="jogo-erro__ordem">${item.certa.map((id) => item.banco.find((n) => n.id === id))
            .map((n) => `<li><b>${esc(n.texto)}</b><small>${n.v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }).replace('-', '−')}</small></li>`).join('')}</ol>`
        })] } : null;
        responder(bom, `${semErro} ${bom ? '' : 'Passe tudo para decimal e compare de novo.'}`, erro);
      }
      return;
    }
    erros += 1; atualizar();
    b.classList.add('classif-ficha--errada');
    setTimeout(() => b.classList.remove('classif-ficha--errada'), 600);
  }));
}

export async function abrir(container, jogo) {
  const dados = await carregarExtra('jogos-reta.json');
  if (!dados) { container.innerHTML = htmlJogoFechado(jogo); return; }
  await abrirPartida(container, {
    jogo, porPartida: ITENS_POR_PARTIDA, rotulo: ['sequência', 'sequências'],
    regra: `Toque nos números na ordem pedida. São ${ITENS_POR_PARTIDA} por partida.`,
    contagem: contarPorHabilidade(dados.itens.filter(itemValido)),
    montar: (liberadas) => montarPartida(dados.itens, liberadas), desenharItem
  });
}
