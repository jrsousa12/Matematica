// Avisos de erro do aluno (motor/avisos.js), guardados na configuração do banco de cada aluno.
import { definirConfig, obterConfig } from './progress-repo.js';
import { normalizarAvisos } from '../motor/avisos.js';
import { isoLocal } from '../util/datas.js';

export const obterAvisos = async () => normalizarAvisos(await obterConfig('avisos'));
export const jaAvisou = async (questaoId) => (await obterAvisos()).some((a) => a.questao_id === questaoId);

export async function avisarErro(questaoId, motivo) {
  await definirConfig('avisos', normalizarAvisos([...(await obterAvisos()), { questao_id: questaoId, motivo, em: isoLocal() }]));
}
