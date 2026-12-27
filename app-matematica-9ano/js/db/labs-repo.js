// Desafios dos laboratórios: o que foi feito fica na config "feitos" (campo labs), que já vai na exportação e na troca de
// celular; as moedas entram no progresso. Os dois são gravados juntos.

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { anotarFeito } from './conquistas-repo.js';
import { idDesafio, MOEDAS_POR_DESAFIO } from '../motor/lab-desafios.js';

// Devolve as moedas ganhas: 2 na primeira vez, 0 se o desafio já tinha sido feito.
export async function concluirDesafio(lab, i) {
  return db.transaction('rw', [db.config, db.progresso], async () => {
    if (!await anotarFeito('labs', idDesafio(lab, i))) return 0;
    const p = await repo.obterProgresso();
    await repo.salvarProgresso({ ...p, moedas: (p.moedas || 0) + MOEDAS_POR_DESAFIO });
    return MOEDAS_POR_DESAFIO;
  });
}
