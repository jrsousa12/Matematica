// Apagar um aluno deste computador e a cópia de segurança que não o traz de volta (Firebase N5).
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const { apagarDaqui, dadosDoAluno, lerApagados } = await import('../js/db/apagar-repo.js');
const copia = await import('../js/db/backup.js');
const { esquecerNuvem } = await import('../js/db/turma-repo.js');
const { situacaoDaTurma, juntarLista } = await import('../js/planejar/chamada.js');

const turma = '9A-2027';
const DO_ALUNO = ['alunos', 'progresso', 'export_log_aluno', 'liberacao_aluno', 'sessoes', 'respostas', 'dominio_habilidade', 'resumo_respostas', 'badges'];
const linhasDe = async (ra) => (await Promise.all(DO_ALUNO.map(async (t) => (await db[t].toArray()).filter((x) => x.ra === ra).length))).reduce((a, b) => a + b);
const tudoComo = async (texto) => (await Promise.all(Object.entries(db.tabelas).map(async ([n, t]) => (JSON.stringify(await t.toArray()).includes(texto) ? n : null)))).filter(Boolean);

async function porAluno(ra, nome, origem) {
  await db.alunos.put({ ra, nome, turma_codigo: turma, origem });
  for (const t of ['progresso', 'export_log_aluno', 'liberacao_aluno']) await db[t].put({ ra });
  for (const t of ['sessoes', 'respostas', 'badges']) await db[t].bulkPut([{ ra, id: '1' }, { ra, id: '2' }]);
  await db.dominio_habilidade.put({ ra, habilidade: '9N1.5' });
  await db.resumo_respostas.put({ ra, questao_id: 'q1' });
}

// Ana e Bia pela nuvem, Caio só por arquivo.
beforeEach(async () => {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await db.chamada.bulkPut([[1, 'Ana Lima'], [2, 'Bia Souza'], [3, 'Cáio  Reis'], [4, 'Davi Melo']].map(([numero, nome]) => ({ numero, nome, termo: true })));
  await porAluno('700001', 'Ana Lima', 'nuvem'); await porAluno('700002', 'Bia Souza', 'nuvem'); await porAluno('700003', 'caio reis', 'arquivo');
  await db.nuvem_alunos.bulkPut([1, 2].map((n) => ({ numero: n, ra: `70000${n}`, enviado_em: '2027-03-01T10:00:00Z', cursor: 'x', situacao: {} })));
  await db.nuvem_dias.bulkPut([{ numero: 1, dia: '2027-03-01' }, { numero: 1, dia: '2027-03-02' }, { numero: 2, dia: '2027-03-01' }]);
  await db.import_log.put({ id: 1, lote_id: 'l1', importados: 2, atualizados: 0, itens: [{ ra: '700001', arquivo: 'a.json', aluno: 'Ana Lima' }, { ra: null, arquivo: '9A_700001_x.json' }, { ra: '700003', arquivo: 'c.json' }] });
  await db.import_snapshot.put({ lote_id: 'l1', antes: { 700001: { alunos: { nome: 'Ana Lima' } }, 700003: null } });
  await db.config.put({ key: 'nuvem_turma', value: { recebido_em: 'x', vinculos: [{ id: 'c1', aluno: '1' }, { id: 'c2', aluno: '2' }], convites: [{ aluno: '1' }], novidades: ['Ana Lima', 'Bia Souza'], problemas: ['Ana Lima: defeito'] } });
});

test('apagar tudo: nada da Ana sobra, nem na foto do desfazer; o nome fica na lista, sem o termo; os outros não mudam', async () => {
  assert.deepEqual(await dadosDoAluno(1), { dias: 2, registros: [{ ra: '700001', nome: 'Ana Lima' }], temOutros: true });
  const [bia, caio] = [await linhasDe('700002'), await linhasDe('700003')];
  await apagarDaqui({ turma, numero: 1, onde: 'tudo' });
  assert.deepEqual(await tudoComo('700001'), []);
  assert.deepEqual(await tudoComo('Ana Lima'), ['chamada']);
  assert.equal((await db.chamada.get(1)).termo, false);
  assert.deepEqual([await linhasDe('700002'), await linhasDe('700003')], [bia, caio]);
  assert.equal((await db.nuvem_dias.toArray()).length, 1);
  const { value } = await db.config.get('nuvem_turma');
  assert.deepEqual([value.vinculos.length, value.convites.length, value.novidades, value.problemas], [1, 0, ['Bia Souza'], []]);
  assert.deepEqual((await db.import_snapshot.toArray())[0].antes, { 700003: null });
  assert.deepEqual((await lerApagados()).map(({ em, ...a }) => a), [{ turma, numero: 1, onde: 'tudo' }], 'fica só o número');
});

test('só da nuvem: o aluno continua no painel, por arquivo, e ainda pode ser apagado depois', async () => {
  await apagarDaqui({ turma, numero: 1, onde: 'nuvem' });
  assert.equal((await db.alunos.get('700001')).origem, 'arquivo');
  assert.equal(await db.nuvem_dias.where('numero').equals(1).count(), 0);
  const chamada = await db.chamada.toArray();
  const [ana] = situacaoDaTurma(chamada, {}, await db.nuvem_alunos.toArray());
  assert.deepEqual([ana.soArquivo, ana.enviado_em, ana.termo], [true, null, false]);
  assert.match(juntarLista(chamada, [{ numero: 1, nome: 'Outra Pessoa' }], new Set([1])).confirmar, /só correção do nome/);
  await db.chamada.put({ numero: 1, nome: 'Ana L. Alves', termo: false }); // o elo vale mesmo com o nome mudado
  await apagarDaqui({ turma, numero: 1, onde: 'tudo' });
  assert.equal(await linhasDe('700001'), 0);
});

test('quem só manda arquivo é achado pelo nome (sem acento nem maiúscula), nunca se houver dúvida', async () => {
  assert.deepEqual((await dadosDoAluno(3)).registros.map((r) => r.ra), ['700003']);
  await db.chamada.put({ numero: 5, nome: 'Caio Reis', termo: false });
  assert.deepEqual((await dadosDoAluno(3)).registros, [], 'dois com o mesmo nome na lista');
  await db.chamada.put({ numero: 5, nome: 'Ana Lima', termo: false }); await db.chamada.put({ numero: 1, nome: 'Ana', termo: false });
  assert.deepEqual((await dadosDoAluno(5)).registros, [], 'o registro é do número 1');
  assert.deepEqual(await dadosDoAluno(4), { dias: 0, registros: [], temOutros: true });
  await db.chamada.delete(5);
  await apagarDaqui({ turma, numero: 3, onde: 'tudo' });
  assert.equal(await linhasDe('700003'), 0);
  await apagarDaqui({ turma, numero: 1, onde: 'tudo' });
  assert.equal(await db.import_snapshot.count(), 0, 'foto vazia sai');
  await db.config.delete('nuvem_turma');
  await apagarDaqui({ turma, numero: 99, onde: 'nuvem' }); // número fora da lista não quebra
  await apagarDaqui({ turma, numero: 99, onde: 'tudo' });
  assert.equal(await linhasDe('700002') > 0, true);
});

test('restaurar uma cópia antiga não traz de volta quem foi apagado depois dela; uma cópia nova traz tudo', async () => {
  const antiga = await copia.gerarBackup('2026-03-10T10:00:00Z');
  await apagarDaqui({ turma, numero: 1, onde: 'tudo' });
  await apagarDaqui({ turma, numero: 2, onde: 'nuvem' });
  assert.deepEqual((await copia.apagadosDepois(antiga)).map((a) => a.numero), [1, 2]);
  await copia.restaurarBackup(structuredClone(antiga));
  assert.equal(await linhasDe('700001'), 0);
  assert.deepEqual([(await db.alunos.get('700002')).origem, (await db.chamada.get(2)).termo, (await db.chamada.get(3)).termo], ['arquivo', false, true]);
  assert.equal((await lerApagados()).length, 2, 'a lista de apagados continua para a próxima vez');
  await copia.restaurarBackup(structuredClone(antiga));
  assert.equal((await lerApagados()).length, 2, 'sem repetir');

  // A Ana voltou com novo termo: a cópia feita depois disso guarda a Ana
  await porAluno('700001', 'Ana Lima', 'nuvem');
  const nova = await copia.gerarBackup('2099-01-01T00:00:00Z');
  await copia.restaurarBackup(structuredClone(nova));
  assert.ok(await linhasDe('700001') > 0);
  // Outra turma com o mesmo número não é afetada; cópia sem data vale como antiga
  const outra = structuredClone(antiga); outra.tabelas.config = [{ key: 'turma_codigo', value: '9B-2028' }];
  assert.deepEqual(await copia.apagadosDepois(outra), []);
  assert.equal((await copia.apagadosDepois({ ...antiga, gerado_em: '<b>' })).length, 2);
});

test('cópia de antes da aba Turma, sem lista: quem foi apagado é achado pela lista de agora e não volta', async () => {
  const velha = await copia.gerarBackup('2026-03-10T10:00:00Z');
  for (const t of ['chamada', 'nuvem_alunos', 'nuvem_dias']) delete velha.tabelas[t];
  await apagarDaqui({ turma, numero: 1, onde: 'tudo' });
  await copia.restaurarBackup(structuredClone(velha));
  assert.deepEqual([await linhasDe('700001'), await linhasDe('700002') > 0], [0, true]);
});

test('turma nova: o que veio da nuvem da turma antiga sai, e os alunos do painel ficam', async () => {
  await esquecerNuvem();
  assert.deepEqual([await db.nuvem_alunos.count(), await db.nuvem_dias.count(), await db.config.get('nuvem_turma'), await db.alunos.count()], [0, 0, undefined, 3]);
});

test('lista de apagados mexida à mão numa cópia não quebra nem entra', async () => {
  await db.config.put({ key: 'apagados', value: [null, { numero: '1' }, { turma, numero: 1, onde: 'x', em: '2027-01-01' }, { turma, numero: 1, onde: 'tudo', em: 'ontem' }] });
  assert.deepEqual(await lerApagados(), []);
  await db.config.put({ key: 'apagados', value: 'x' });
  assert.deepEqual(await lerApagados(), []);
});

test('lembrete da cópia: só com alunos no painel, sem cópia ou depois de 7 dias', async () => {
  const ha = (n) => db.config.put({ key: 'ultima_copia', value: new Date(Date.now() - n * 86400000).toISOString() });
  assert.deepEqual(await copia.situacaoDaCopia(), { dias: null, lembrar: true });
  await ha(6); assert.deepEqual(await copia.situacaoDaCopia(), { dias: 6, lembrar: false });
  await ha(7); assert.deepEqual(await copia.situacaoDaCopia(), { dias: 7, lembrar: true });
  await ha(-3); assert.deepEqual(await copia.situacaoDaCopia(), { dias: 0, lembrar: false }, 'relógio adiantado');
  await db.alunos.clear(); await ha(30); assert.equal((await copia.situacaoDaCopia()).lembrar, false);
});
