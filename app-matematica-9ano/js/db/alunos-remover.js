// Celular compartilhado: "Sair deste celular". Apaga o banco e os ajustes do aluno que está usando o app e o tira da lista.
// Só mexe no aluno ativo; os bancos e os ajustes dos outros nem são abertos.
import { db } from './schema.js';
import { gravarAlunos, lerAlunos, marcarAtivo, sairDoAluno } from './alunos-aparelho.js';
import { tirarAluno } from '../motor/alunos-aparelho.js';
import { CHAVES_DO_ALUNO, NUMERO_ATIVO, chaveDoAluno } from '../util/aluno-ativo.js';

// O banco vai primeiro: se algo falhar no meio, o aluno continua na lista e pode repetir. Na ordem contrária, sobraria
// um banco sem dono, e o próximo aluno a receber este número encontraria o progresso de outra pessoa.
export async function sairDesteCelular() {
  const resto = tirarAluno(lerAlunos(), NUMERO_ATIVO);
  if (!resto.length) throw new Error('é o único aluno deste celular');
  await db.delete();
  for (const nome of CHAVES_DO_ALUNO) localStorage.removeItem(chaveDoAluno(nome));
  gravarAlunos(resto);
  marcarAtivo(resto[0].n);
  sairDoAluno();
}
