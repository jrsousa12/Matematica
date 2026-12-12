// Meta de treino (F5.3) lida e gravada no banco. As regras puras estão em meta.js.

import * as repo from '../db/progress-repo.js';
import { hoje } from '../util/datas.js';
import { METAS_TREINO, feitasNoDia, progressoMeta } from './meta.js';

export async function resumoMetaTreino() {
  const [meta, respostas] = await Promise.all([repo.obterConfig('meta_treino'), repo.listarRespostas()]);
  return progressoMeta(meta, feitasNoDia(respostas, hoje()));
}

export const definirMetaTreino = (meta) => repo.definirConfig('meta_treino', METAS_TREINO.includes(meta) ? meta : null);
