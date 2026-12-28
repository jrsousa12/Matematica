// Correções das atividades abertas (F10.4). Ficam numa tabela própria: importar o arquivo do aluno de novo não as apaga.
// { ra, atividade, marca, comentario, resposta_em (hora do envio corrigido), corrigida_em, pendente: falta ir para a nuvem }
import { db } from './schema.js';
import { isoLocal } from '../util/datas.js';

export const guardarCorrecao = ({ ra, atividade, marca, comentario, resposta_em }) =>
  db.correcoes.put({ ra, atividade, marca, comentario, resposta_em, corrigida_em: isoLocal(), pendente: true });

// Quem tem o celular ligado: Map(ra -> número na chamada).
export async function alunosLigados() {
  return new Map((await db.nuvem_alunos.toArray()).filter((a) => a.ra && !a.so_arquivo).map((a) => [a.ra, a.numero]));
}

// [{ numero, correcao }] que ainda não foram para a nuvem (só de quem tem o celular ligado).
export async function correcoesPendentes() {
  const [ligados, todas] = await Promise.all([alunosLigados(), db.correcoes.toArray()]);
  return todas.filter((c) => c.pendente && ligados.has(c.ra)).map((correcao) => ({ numero: ligados.get(correcao.ra), correcao }));
}

const mesma = (a, b) => ['marca', 'comentario', 'resposta_em'].every((k) => a?.[k] === b[k]);

// Mudou de novo enquanto ia para a nuvem? Continua pendente, para ir outra vez.
export const marcarEnviada = (c) => db.transaction('rw', [db.correcoes], async () => {
  const atual = await db.correcoes.get([c.ra, c.atividade]);
  if (mesma(atual, c)) await db.correcoes.put({ ...atual, pendente: false });
});

// Feitas em outro computador: [{ id: atividade, marca, comentario, resposta_em, corrigida_em }]. A que está por ir daqui fica.
export const guardarRecebidas = (ra, lista) => db.transaction('rw', [db.correcoes], async () => {
  for (const { id, marca, comentario, resposta_em, corrigida_em } of lista) {
    if (!(await db.correcoes.get([ra, id]))?.pendente) await db.correcoes.put({ ra, atividade: id, marca, comentario, resposta_em, corrigida_em, pendente: false });
  }
});

// O aluno trocou de código interno (celular novo): as correções vão com ele.
export async function mudarDeAluno(de, para) {
  await db.correcoes.bulkPut((await db.correcoes.where('ra').equals(de).toArray()).map((c) => ({ ...c, ra: para })));
}
