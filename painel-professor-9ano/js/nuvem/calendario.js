// Publica a liberação (habilidades abertas, provas e pausas) para os celulares da turma. Não leva dado de aluno.
import { gravar } from './rede.js';
import { obterToken } from './entrada.js';

export async function publicarCalendario(turma, calendario) {
  await gravar(await obterToken(), [{ trocar: `turmas/${turma}/publico/calendario`, dados: { texto: JSON.stringify(calendario) }, hora: 'publicado_em' }]);
}
