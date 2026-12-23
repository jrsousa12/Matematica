// Trilha adaptada no detalhe do aluno: situação no último arquivo e o código T-XXXX para ligar ou desligar.
// Só o professor vê: a seção não sai na folha impressa. O código não leva nome nem dado do aluno.
import { criarCodigoTrilha, MAX_SORTEIO } from '../compartilhado/motor/trilha-adaptada.js';

export function htmlTrilhaAdaptada(ligada) {
  return `<section class="nao-imprimir" id="trilha-adaptada"><h3>Trilha adaptada</h3>
    <p class="suave">Missão de 5 questões (4 fáceis e 1 média), para aluno com plano individual. No último arquivo deste aluno: <strong>${ligada ? 'ligada' : 'desligada'}</strong>.</p>
    <p><button type="button" class="botao botao--secundario" data-trilha="${ligada ? 'desligar' : 'ligar'}">Gerar código para ${ligada ? 'desligar' : 'ligar'}</button>
      <output class="codigo-trilha" aria-live="polite"></output></p></section>`;
}

// Clique no botão: sorteia o código e mostra como usar.
export function mostrarCodigoTrilha(botao, sorteio = Math.floor(Math.random() * (MAX_SORTEIO + 1))) {
  const codigo = criarCodigoTrilha(botao.dataset.trilha === 'ligar', sorteio);
  botao.parentElement.querySelector('output').innerHTML =
    `<strong>${codigo}</strong> <span class="suave">Entregue só a este aluno: Perfil, engrenagem, "Código do professor". Vale na próxima missão.</span>`;
}
