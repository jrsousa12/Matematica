// Acabamento que o aluno escolheu para cada figurinha ou carta, na config "acabamentos": { '9N1.5': 'vitral', c01: 'vibrante' }.
// Sem escolha, a tela mostra o maior que ele já ganhou (js/motor/acabamentos.js).

import * as repo from './progress-repo.js';
import { normalizarEscolhas } from '../motor/acabamentos.js';

export const obterEscolhas = async () => normalizarEscolhas(await repo.obterConfig('acabamentos'));

export async function escolherAcabamento(chave, id) {
  await repo.definirConfig('acabamentos', { ...await obterEscolhas(), [chave]: id });
}
