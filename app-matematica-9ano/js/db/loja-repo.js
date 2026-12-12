// Loja (V6.7): estoque e temas em config "loja"; moedas no progresso. A compra grava os dois juntos.
// O tema do céu vira a marca <html data-tema-ceu="..."> (cores em tokens-ceu.css).

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { comprar, escolherTema, escolherAvatar, normalizarLoja, creditarGratis, gastarDica } from '../motor/loja.js';
import { nivelPorXp } from '../motor/gamification.js';
import { hoje, isoLocal } from '../util/datas.js';

export const obterLoja = async () => normalizarLoja(await repo.obterConfig('loja'));
// Loja com as dicas grátis do dia já creditadas (grava só quando muda).
export async function lojaDoDia() {
  const antes = await obterLoja();
  const loja = creditarGratis(antes, hoje());
  if (loja !== antes && loja.gratis_em !== antes.gratis_em) await repo.definirConfig('loja', loja);
  return loja;
}

export function aplicarTema(tema) {
  if (tema) document.documentElement.dataset.temaCeu = tema;
  else delete document.documentElement.dataset.temaCeu;
}

export async function aplicarTemaGuardado() {
  aplicarTema((await obterLoja()).tema);
}

// Compra um item: desconta as moedas e guarda no estoque, numa só gravação.
export async function comprarItem(item) {
  return db.transaction('rw', [db.config, db.progresso, db.eventos], async () => {
    const progresso = await repo.obterProgresso();
    const r = comprar(item, progresso, await obterLoja(), { nivel: nivelPorXp(progresso.xp_total || 0), dia: hoje(), quando: isoLocal() });
    await repo.salvarProgresso(r.progresso);
    await repo.definirConfig('loja', r.loja);
    await repo.registrarEvento('loja_compra', { item: item.id, preco: r.loja.compras.at(-1).preco });
    if (item.tipo === 'tema') aplicarTema(r.loja.tema);
    return r;
  });
}

export async function usarTema(tema) {
  const loja = escolherTema(await obterLoja(), tema);
  await repo.definirConfig('loja', loja);
  aplicarTema(loja.tema);
  return loja;
}

// Usa uma dica (questão difícil): tira 1 (grátis primeiro, depois comprada) e registra.
export async function usarDica(questaoId) {
  const antes = await lojaDoDia();
  const gratis = antes.dicas_gratis > 0;
  await repo.definirConfig('loja', gastarDica(antes));
  await repo.registrarEvento('dica_usada', { questao_id: questaoId, gratis });
}

export async function usarAvatar(id) {
  const loja = escolherAvatar(await obterLoja(), id);
  await repo.definirConfig('loja', loja);
  return loja;
}
