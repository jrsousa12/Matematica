// Banco da aba Turma (Firebase N3): lista da chamada, pacotes recebidos da nuvem e a última resposta dela.
import { db } from './schema.js';
import { mudarDeAluno } from './abertas-repo.js';
import { apagarDeVez } from './teacher-repo.js';

export const lerChamada = () => db.chamada.orderBy('numero').toArray();
export const lerRecebidos = () => db.nuvem_alunos.toArray();

// Última resposta da nuvem: { recebido_em, novidades: [nomes], problemas: [textos], vinculos, convites }.
export const lerNuvemTurma = async () => (await db.config.get('nuvem_turma'))?.value ?? {};
export const guardarNuvemTurma = (value) => db.config.put({ key: 'nuvem_turma', value });

// Troca a lista e leva a correção do nome para os alunos que vieram da nuvem.
export async function salvarChamada(alunos) {
  await db.transaction('rw', [db.chamada, db.alunos, db.nuvem_alunos], async () => {
    await db.chamada.clear();
    await db.chamada.bulkPut(alunos);
    const nomes = new Map(alunos.map((a) => [a.numero, a.nome]));
    for (const { numero, ra } of await db.nuvem_alunos.toArray()) {
      const aluno = ra && await db.alunos.get(ra);
      if (aluno && nomes.has(numero)) await db.alunos.put({ ...aluno, nome: nomes.get(numero) });
    }
  });
}

// Mudou o código da turma: o que veio da nuvem é da turma antiga, e o número 1 de uma não é o número 1 da outra.
// Quem já está no painel continua; a turma nova é recebida do começo.
export async function esquecerNuvem() {
  await db.transaction('rw', [db.config, db.nuvem_alunos, db.nuvem_dias], async () => {
    await Promise.all([db.nuvem_alunos.clear(), db.nuvem_dias.clear(), db.config.delete('nuvem_turma')]);
  });
}

export async function marcarTermo(numero, termo) {
  await db.chamada.put({ ...(await db.chamada.get(numero)), termo });
}

export const lerRecebido = (numero) => db.nuvem_alunos.get(numero);
export const lerDias = (numero) => db.nuvem_dias.where('numero').equals(numero).toArray();

// Guarda o que chegou, tudo ou nada. "montar" fica ligado até o aluno entrar no painel: se fechar no meio, refaz.
export async function guardarPacotes(numero, { dias, situacao, cursor }) {
  await db.transaction('rw', [db.nuvem_alunos, db.nuvem_dias], async () => {
    const antes = (await db.nuvem_alunos.get(numero)) ?? { numero, ra: null };
    await db.nuvem_dias.bulkPut(dias.map(({ id, sessoes, respostas }) => ({ numero, dia: id, sessoes, respostas })));
    await db.nuvem_alunos.put({ ...antes, situacao, enviado_em: situacao.enviado_em, cursor, montar: true, so_arquivo: false });
  });
}

// Se o registro novo já tem anotação, ficam as duas.
async function levarNota(de, para) {
  const [antiga, nova] = [await db.notas.get(de), await db.notas.get(para)];
  if (antiga) await db.notas.put({ ...antiga, ra: para, texto: [antiga.texto, nova?.texto].filter(Boolean).join('\n') });
}

// O aluno entrou no painel. Trocou de celular (código interno novo)? O registro antigo sai: os dias já vieram juntos,
// e as correções das atividades abertas e a anotação do professor passam para o novo.
export async function terminarMontagem(numero, ra) {
  const atual = await db.nuvem_alunos.get(numero);
  if (ra && atual.ra && atual.ra !== ra) { await mudarDeAluno(atual.ra, ra); await levarNota(atual.ra, ra); await apagarDeVez(atual.ra); }
  await db.nuvem_alunos.put({ ...atual, ra: ra ?? atual.ra, montar: false });
}

// Respostas que o celular marcou como certas e o gabarito diz que não: [{ ra, nome, respostas }].
export async function respostasParaConferir() {
  const [respostas, alunos] = await Promise.all([db.respostas.toArray(), db.alunos.toArray()]);
  const nome = new Map(alunos.map((a) => [a.ra, a.nome]));
  const por = new Map();
  respostas.filter((r) => r.celular_disse_certa).forEach((r) => por.set(r.ra, [...(por.get(r.ra) ?? []), r]));
  return [...por].map(([ra, lista]) => ({ ra, nome: nome.get(ra), respostas: lista })).sort((a, b) => b.respostas.length - a.respostas.length);
}
