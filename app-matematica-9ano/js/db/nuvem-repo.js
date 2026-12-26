// Ligação com a nuvem guardada no banco do aluno (config "nuvem"): cada aluno do celular tem a sua, e ela some com
// "Zerar progresso" e "Sair deste celular". Não entra no arquivo de exportação.
// { uid, renovar, turma, aluno, estado: 'login' | 'ligado' | 'desligado', ultimo_envio, enviados }
import { db } from './schema.js';
import { obterConfig, definirConfig } from './progress-repo.js';

const CHAVE = 'nuvem';

export const lerNuvem = async () => (await obterConfig(CHAVE)) || null;
export const criarNuvem = (dados) => definirConfig(CHAVE, dados);

// Só muda se ainda for a mesma ligação: um envio que termina depois de "Zerar progresso" não a traz de volta.
export const mudarNuvem = (uid, mudancas) => db.transaction('rw', [db.config], async () => {
  const atual = await lerNuvem();
  if (atual?.uid !== uid) return null;
  const nova = { ...atual, ...mudancas };
  await criarNuvem(nova);
  return nova;
});
