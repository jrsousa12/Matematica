// Par no Perfil (P6e): cartão "Seu par" enquanto o tatu-bola está com o aluno e, depois do prazo, o selo "Desafio concluído" (em Minha coleção > Troféus).
// Devolve { cartao, concluidos }: dois trechos de HTML, cada um '' quando não se aplica (ou se o desenho falhar).

import { situacaoPar } from '../db/desafio-repo.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { formatarDiaBr } from '../util/datas.js';
import { esc } from './comum.js';

export async function htmlPar() {
  const { ativo, concluidos } = await situacaoPar().catch(() => ({ ativo: null, concluidos: [] }));
  let cartao = '';
  let selos = '';
  if (ativo) {
    const desenho = htmlMascote(await carregarPose('par'), 'mascote--respira');
    if (desenho) {
      cartao = `<section class="card pilha-sm perfil-par" data-par="ativo">
        <h2>Seu par</h2>
        <div class="perfil-par__desenho">${desenho}</div>
        <strong>Astronauta + tatu-bola</strong>
        <p class="pequeno suave">Desafio do ${ativo.bimestre}º bimestre vencido com ${ativo.nota}%.${ativo.fim ? ` O tatu-bola fica com você até ${formatarDiaBr(ativo.fim)}.` : ''}</p>
      </section>`;
    }
  }
  if (concluidos.length) {
    selos = `<section class="pilha-sm grade-2__inteiro" data-par="concluido"><h2>Desafios concluídos</h2><div class="grupo-badges">${concluidos.map((c) => `
      <div class="badge badge--conquistada" data-desafio-concluido="${c.bimestre}"><strong>Desafio concluído</strong>
        <span>${c.bimestre}º bimestre, melhor nota ${c.nota}%</span></div>`).join('')}</div></section>`;
  }
  return { cartao, concluidos: selos };
}
