// Curiosidade do dia (F4.5): um fato curto de Matemática no fim da tela inicial, trocado a cada dia.
// Da habilidade atual ou do bimestre dela; sem arquivo ou sem texto, o cartão simplesmente não aparece.

import { carregarCuriosidades } from '../util/extras.js';
import { escolherCurioso } from '../motor/curiosidade.js';
import { hoje } from '../util/datas.js';

export async function cardCuriosidade(r) {
  const c = escolherCurioso(await carregarCuriosidades(), { dia: hoje(), habilidade: r.habilidade?.codigo, bimestre: r.habilidade?.bimestre });
  if (!c) return '';
  return `<section class="card pilha-sm curiosidade" aria-label="Curiosidade do dia">
    <span class="rotulo">Curiosidade do dia</span><p>${c.texto}</p></section>`;
}
