// Apagar um aluno deste computador (Firebase N5): registros, dias recebidos, fotos do "desfazer" e histórico de importação.
// Fica só o número de quem foi apagado e a hora: serve para uma cópia de segurança antiga não o trazer de volta.
import { db } from './schema.js';
import { apagarDeVez, TABELAS } from './teacher-repo.js';
import { voltarAPendentes } from './abertas-repo.js';

const DO_APAGAR = [...TABELAS, 'chamada', 'nuvem_alunos', 'nuvem_dias', 'import_log', 'import_snapshot', 'config'];
const simples = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();

// Quem é este número no painel: o que veio da nuvem com ele e, para quem só manda arquivo, o registro com o mesmo nome
// (se na chamada só houver um com esse nome, e se o registro não for de outro número).
// listaDeAntes: a chamada de antes de restaurar, para a cópia que não tem este número na lista (ou não tem lista).
async function registrosDe(numero, listaDeAntes = []) {
  const [atual, recebidos, alunos] = await Promise.all([db.chamada.toArray(), db.nuvem_alunos.toArray(), db.alunos.toArray()]);
  const chamada = atual.some((a) => a.numero === numero) ? atual : listaDeAntes;
  const nome = simples(chamada.find((a) => a.numero === numero)?.nome);
  const unico = nome && chamada.filter((a) => simples(a.nome) === nome).length === 1;
  const meu = recebidos.find((r) => r.numero === numero)?.ra;
  const deOutros = new Set(recebidos.filter((r) => r.numero !== numero).map((r) => r.ra));
  return alunos.filter((a) => a.ra === meu || (unico && !deOutros.has(a.ra) && simples(a.nome) === nome));
}

// Para a janela do aluno: { dias: dias recebidos da nuvem, registros: [{ ra, nome }], temOutros: há mais alguém no painel }
export async function dadosDoAluno(numero) {
  const [registros, dias, total] = await Promise.all([registrosDe(numero), db.nuvem_dias.where('numero').equals(numero).count(), db.alunos.count()]);
  return { dias, registros: registros.map(({ ra, nome }) => ({ ra, nome })), temOutros: total > registros.length };
}

async function tirarDoHistorico(ras) {
  const eDele = (i) => ras.some((ra) => i.ra === ra || String(i.arquivo).includes(ra));
  for (const lote of await db.import_log.toArray()) await db.import_log.put({ ...lote, itens: (lote.itens ?? []).filter((i) => !eDele(i)) });
  for (const foto of await db.import_snapshot.toArray()) {
    const antes = Object.fromEntries(Object.entries(foto.antes ?? {}).filter(([ra]) => !ras.includes(ra)));
    if (Object.keys(antes).length) await db.import_snapshot.put({ ...foto, antes }); else await db.import_snapshot.delete(foto.lote_id);
  }
}

// O que a tela lembra da última resposta da nuvem: ligações, códigos e avisos com o nome.
async function tirarDaTela(numero, nome) {
  const { value } = (await db.config.get('nuvem_turma')) ?? {};
  if (!value) return;
  const deOutro = (x) => x.aluno !== String(numero);
  await db.config.put({ key: 'nuvem_turma', value: { ...value, vinculos: (value.vinculos ?? []).filter(deOutro), convites: (value.convites ?? []).filter(deOutro),
    novidades: (value.novidades ?? []).filter((n) => n !== nome), problemas: (value.problemas ?? []).filter((p) => !p.startsWith(`${nome}:`)) } });
}

// Dentro de uma transação. onde: 'tudo' ou 'nuvem' (o que veio da nuvem sai, e o aluno continua no painel, por arquivo).
export async function tirarAluno(numero, onde, listaDeAntes) {
  const registros = await registrosDe(numero, listaDeAntes);
  const naChamada = await db.chamada.get(numero);
  const elo = await db.nuvem_alunos.get(numero);
  await db.nuvem_dias.where('numero').equals(numero).delete();
  await db.nuvem_alunos.delete(numero);
  if (onde === 'nuvem') {
    if (elo?.ra) await db.nuvem_alunos.put({ numero, ra: elo.ra, so_arquivo: true }); // para achar o registro se um dia for apagar tudo
    for (const a of registros) { await db.alunos.put({ ...a, origem: 'arquivo' }); await voltarAPendentes(a.ra); }
  } else {
    for (const { ra } of registros) await apagarDeVez(ra);
    await tirarDoHistorico(registros.map((a) => a.ra));
  }
  if (naChamada) await db.chamada.put({ ...naChamada, termo: false });
  await tirarDaTela(numero, naChamada?.nome ?? `Número ${numero}`);
}

const valido = (a) => Number.isInteger(a?.numero) && typeof a.turma === 'string' && ['tudo', 'nuvem'].includes(a.onde) && Date.parse(a.em) > 0;
const listaDe = (value) => (Array.isArray(value) ? value.filter(valido) : []);
export const lerApagados = async () => listaDe((await db.config.get('apagados'))?.value);

// Junta sem repetir (a lista deste computador e a da cópia restaurada).
export async function guardarApagados(...listas) {
  const por = new Map(listas.flatMap(listaDe).map((a) => [`${a.turma} ${a.numero} ${a.em}`, a]));
  await db.config.put({ key: 'apagados', value: [...por.values()] });
}

export function apagarDaqui({ turma, numero, onde }) {
  return db.transaction('rw', DO_APAGAR.map((n) => db[n]), async () => {
    await tirarAluno(numero, onde);
    await guardarApagados(await lerApagados(), [{ turma, numero, onde, em: new Date().toISOString() }]);
  });
}
