// Curiosidade do dia (F4.5): um fato curto de Matemática, trocado a cada dia, que vira um dos stories da Início.
// Da habilidade atual ou do bimestre dela; sem arquivo ou sem texto, o story simplesmente não aparece.

import { carregarCuriosidades } from '../util/extras.js';
import { escolherCurioso } from '../motor/curiosidade.js';
import { hoje } from '../util/datas.js';

export async function textoCuriosidade(r) {
  const c = escolherCurioso(await carregarCuriosidades(), { dia: hoje(), habilidade: r.habilidade?.codigo, bimestre: r.habilidade?.bimestre });
  return c ? c.texto : null;
}
