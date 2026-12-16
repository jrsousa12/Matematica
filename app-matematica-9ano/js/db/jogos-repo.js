// Jogos rápidos (Etapa 8): recordes e partidas pagas do dia em config "jogos"; moedas no progresso.
// O fim da partida grava os dois juntos. Os recordes ficam só no aparelho (como o recorde do relâmpago).

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { fecharPartida, normalizarJogos } from '../motor/jogo-rodada.js';
import { hoje, isoLocal } from '../util/datas.js';

export const obterJogos = async () => normalizarJogos(await repo.obterConfig('jogos'));

export async function gravarPartida({ jogo, pontos, total }) {
  return db.transaction('rw', [db.config, db.progresso, db.eventos], async () => {
    const r = fecharPartida(await repo.obterConfig('jogos'), { jogo, pontos, total, dia: hoje(), quando: isoLocal() });
    if (r.moedas) {
      const p = await repo.obterProgresso();
      await repo.salvarProgresso({ ...p, moedas: (p.moedas || 0) + r.moedas });
    }
    await repo.definirConfig('jogos', r.jogos);
    await repo.registrarEvento('jogo_partida', { jogo, pontos, total, moedas: r.moedas, recorde: r.recorde });
    return r;
  });
}
