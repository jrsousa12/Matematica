// Leva as correções das atividades abertas (F10.4) para a nuvem, onde o app do aluno as lê, e traz as feitas em outro computador.
import { nuvemExiste } from './config.js';
import { buscar, gravar } from './rede.js';
import { entrou, obterToken } from './entrada.js';
import { lerConfig } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { alunosLigados, correcoesPendentes, guardarCursor, guardarRecebidas, lerCursor, marcarEnviada } from '../db/abertas-repo.js';
import { abertasDoAluno } from '../analytics/abertas.js';
import { correcaoValida } from '../compartilhado/motor/abertas.js';

const pasta = (turma, numero) => `turmas/${turma}/alunos/${numero}/correcoes`;
// Uma recusa (aluno apagado da nuvem, por exemplo) não segura as outras; sem internet, para e tenta no próximo recebimento.
const seNaoRecusar = (tarefa) => tarefa.catch((erro) => { if (erro.tipo !== 'negado') throw erro; });

async function levar(token, turma) {
  for (const { numero, correcao } of await correcoesPendentes()) {
    const { atividade, marca, comentario, resposta_em } = correcao;
    await seNaoRecusar(gravar(token, [{ trocar: `${pasta(turma, numero)}/${atividade}`, dados: { marca, comentario, resposta_em }, hora: 'corrigida_em' }])
      .then(() => marcarEnviada(correcao)));
  }
}

// Quem tem resposta por corrigir aqui: pergunta por todas. Os outros que já enviaram: só pelas mudadas em outro computador.
async function trazer(token, turma) {
  const ligados = await alunosLigados();
  for (const item of (await lerBase()).filter((i) => ligados.has(i.aluno.ra))) {
    const { ra } = item.aluno;
    const numero = ligados.get(ra);
    const enviadas = abertasDoAluno(item);
    if (!enviadas.length) continue;
    const cursor = enviadas.some((x) => x.situacao === 'corrigir') ? null : await lerCursor(numero);
    await seNaoRecusar((async () => {
      const lista = await buscar(token, pasta(turma, numero), cursor ? { campo: 'corrigida_em', depoisDe: cursor } : {});
      if (!lista.length) return;
      await guardarRecebidas(ra, lista.filter(correcaoValida));
      await guardarCursor(numero, lista.map((c) => c.corrigida_em).reduce((a, b) => (Date.parse(b) >= Date.parse(a) ? b : a)));
    })());
  }
}

export async function acertarCorrecoes(token, turma) {
  await levar(token, turma);
  await trazer(token, turma);
}

// O professor tocou em "Devolver ao aluno". true: já está na nuvem; false: fica guardada e vai no próximo recebimento.
export async function devolver() {
  if (!nuvemExiste() || !entrou()) return false;
  try {
    await levar(await obterToken(), (await lerConfig()).turma_codigo);
  } catch (erro) { if (!erro.tipo) console.error(erro); }
  return !(await correcoesPendentes()).length;
}
