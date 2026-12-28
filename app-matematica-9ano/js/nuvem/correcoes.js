// Correções das atividades abertas (F10.4): o professor grava em turmas/{turma}/alunos/{aluno}/correcoes, o aluno só lê.
// Pergunta só pelo que é novo, e só se este aluno já enviou alguma atividade.
import { listarCorrecoes } from './rede.js';
import { raizDe } from './receber.js';
import { mudarNuvem } from '../db/nuvem-repo.js';
import { guardarCorrecoes, obterEnvios } from '../db/abertas-repo.js';

export const CORRIGIU = 'mat9-corrigiu'; // evento na janela: chegou correção; detail = ids das atividades

export async function buscarCorrecoes({ nuvem, token }) {
  if (!(await obterEnvios()).length) return;
  const novas = await listarCorrecoes(token, raizDe(nuvem), nuvem.correcoes);
  if (!novas.length) return;
  const ids = await guardarCorrecoes(novas);
  const ultima = novas.map((c) => c.corrigida_em).reduce((a, b) => (Date.parse(b) >= Date.parse(a) ? b : a));
  await mudarNuvem(nuvem.uid, { correcoes: ultima });
  if (ids.length) window.dispatchEvent(new CustomEvent(CORRIGIU, { detail: ids }));
}
