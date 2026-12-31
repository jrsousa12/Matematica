// Atividades abertas no painel (F10.4): validador, quadro, correções que a importação não apaga, cópia, desfazer e aluno apagado.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const { validarSnapshot } = await import('../js/import/validator.js');
const { substituirSnapshot, lerAlunoCompleto, restaurarAluno, lerBase } = await import('../js/db/teacher-repo.js');
const c = await import('../js/db/abertas-repo.js');
const copia = await import('../js/db/backup.js');
const { apagarDaqui } = await import('../js/db/apagar-repo.js');
const { terminarMontagem } = await import('../js/db/turma-repo.js');
const { abertasDoAluno, quadroDasAbertas } = await import('../js/analytics/abertas.js');
const { montarDetalhe } = await import('../js/analytics/detalhe-aluno.js');

const exemplo = JSON.parse(readFileSync(new URL('exemplo-2.0.json', import.meta.url), 'utf8'));
const ID = '9N2.3_a01', H1 = '2027-03-10T14:10:00-03:00', H2 = '2027-03-11T09:00:00-03:00';
const envio = (texto = 'subiu 10%', enviada_em = H1, atividade = ID) => ({ atividade, texto, enviada_em });
const aluno = (abertas, ra = 'RA1') => { const s = structuredClone(exemplo); s.perfil.ra = ra; s.perfil.nome = `Aluno ${ra}`; if (abertas) s.abertas = abertas; return s; };
const valida = (abertas) => validarSnapshot(JSON.stringify(aluno(abertas)), { turma_codigo: exemplo.turma_codigo });
const corrigir = (marca, resposta_em = H1, ra = 'RA1') => c.guardarCorrecao({ ra, atividade: ID, marca, comentario: 'ok', resposta_em });
const minhas = async (ra = 'RA1') => (await db.correcoes.toArray()).filter((x) => x.ra === ra);

beforeEach(async () => { for (const t of Object.values(db.tabelas)) await t.clear(); });

test('validador: a lista é opcional; campo torto é recusado', () => {
  assert.ok(valida().ok); assert.ok(valida([]).ok); assert.ok(valida([envio('x'.repeat(1000))]).ok);
  for (const ruim of [envio('x'.repeat(1001)), envio(' '), envio('a', 'ontem'), envio('a', '2027-99-99T10:00:00'), envio('a', H1, '9N2.3_q01'), { ...envio(), texto: 5 }, 'x']) {
    assert.match(valida([ruim]).erros[0], /Atividade aberta 1/);
  }
  assert.match(valida('x').erros[0], /"abertas" deveria ser uma lista/);
});

test('quadro: o que falta corrigir vem primeiro; resposta nova volta para corrigir', async () => {
  await substituirSnapshot(aluno([envio('um'), envio('dois', H2)]), H2);
  await substituirSnapshot(aluno([envio('b')], 'RA2'), H2);
  await substituirSnapshot(aluno(null, 'RA3'), H2);
  await corrigir('parte', H1); await corrigir('certo', H1, 'RA2');
  const base = await lerBase();
  const [a, outra] = quadroDasAbertas([{ id: ID, titulo: 'T' }, { id: '9N1.5_a01' }], base);
  assert.deepEqual(a.alunos.map((x) => [x.ra, x.situacao, x.envios, x.ultimo.texto]), [['RA1', 'corrigir', 2, 'dois'], ['RA2', 'certo', 1, 'b']]);
  assert.deepEqual([a.paraCorrigir, outra.alunos.length, outra.paraCorrigir], [1, 0, 0]);
  assert.deepEqual(abertasDoAluno({}), []);
  const calc = { risco: {}, faixa: 'alta' };
  assert.equal(montarDetalhe(base.find((i) => i.aluno.ra === 'RA2'), calc).abertas[0].situacao, 'certo');
});

test('importar de novo troca as respostas e mantém a correção; desfazer a entrada do aluno leva tudo', async () => {
  await substituirSnapshot(aluno([envio()]), H1); await corrigir('parte');
  const foto = await lerAlunoCompleto('RA1');
  await substituirSnapshot(aluno([envio('a'), envio('b', H2)]), H2);
  assert.deepEqual([(await db.abertas.toArray()).length, (await minhas()).length], [2, 1]);
  await restaurarAluno('RA1', foto);
  assert.deepEqual([(await db.abertas.toArray()).length, (await minhas()).length], [1, 1]);
  const { abertas: _a, ...fotoAntiga } = foto; await restaurarAluno('RA1', fotoAntiga);
  assert.equal((await db.abertas.toArray()).length, 0, 'foto feita antes da tabela existir');
  await restaurarAluno('RA1', null);
  assert.equal((await minhas()).length, 0);
});

test('ida e volta com a nuvem: pendente só de quem tem o celular ligado', async () => {
  await corrigir('parte'); await corrigir('certo', H1, 'RA2'); await corrigir('certo', H1, 'RA3');
  await db.nuvem_alunos.bulkPut([{ numero: 1, ra: 'RA1' }, { numero: 2, ra: 'RA2', so_arquivo: true }, { numero: 4, ra: null }]);
  const [p, ...resto] = await c.correcoesPendentes();
  assert.deepEqual([p.numero, p.correcao.ra, resto.length], [1, 'RA1', 0]);
  await corrigir('certo'); await c.marcarEnviada(p.correcao);
  assert.equal((await minhas())[0].pendente, true, 'mudou enquanto ia: vai de novo');
  const deLa = { id: ID, marca: 'ainda', comentario: 'z', resposta_em: H2, corrigida_em: H2 };
  await c.guardarRecebidas('RA1', [deLa]); assert.equal((await minhas())[0].marca, 'certo', 'a daqui ainda não foi: fica');
  await c.marcarEnviada((await c.correcoesPendentes())[0].correcao); assert.deepEqual(await c.correcoesPendentes(), []);
  await c.guardarRecebidas('RA1', [deLa]); assert.equal((await minhas())[0].marca, 'ainda');
  await c.guardarCursor(1, H2); await c.guardarCursor(9, H2);
  assert.deepEqual([await c.lerCursor(1), await c.lerCursor(2), await c.lerCursor(9)], [H2, null, null]);
  await db.correcoes.clear(); await c.marcarEnviada(p.correcao); assert.equal((await minhas()).length, 0, 'apagada enquanto ia: não volta');
});

test('celular novo: as correções vão para o código novo', async () => {
  await substituirSnapshot(aluno([envio()]), H1); await corrigir('parte');
  await db.nuvem_alunos.put({ numero: 1, ra: 'RA1', montar: true });
  await db.notas.put({ ra: 'RA1', texto: 'senta na frente' });
  await terminarMontagem(1, 'RA9');
  assert.deepEqual([(await minhas()).length, (await minhas('RA9')).length], [0, 1]);
  assert.deepEqual([await db.notas.get('RA1'), (await db.notas.get('RA9')).texto], [undefined, 'senta na frente'], 'a anotação vai junto');
  await db.notas.put({ ra: 'RA10', texto: 'nova' });
  await terminarMontagem(1, 'RA10');
  assert.equal((await db.notas.get('RA10')).texto, 'senta na frente\nnova', 'com anotação nos dois, ficam as duas');
});

test('apagado só da nuvem: a correção já devolvida volta a ficar pendente, para quando ele ligar de novo', async () => {
  await substituirSnapshot(aluno([envio()]), H1); await corrigir('parte');
  await db.chamada.put({ numero: 1, nome: 'Aluno RA1' }); await db.nuvem_alunos.put({ numero: 1, ra: 'RA1' });
  await c.marcarEnviada((await minhas())[0]);
  await apagarDaqui({ turma: '9A-2027', numero: 1, onde: 'nuvem' });
  assert.deepEqual((await minhas()).map((x) => [x.marca, x.pendente]), [['parte', true]]);
});

test('apagar o aluno e limpar tudo levam as correções; a cópia guarda, e cópia antiga continua servindo', async () => {
  await substituirSnapshot(aluno([envio()]), H1); await corrigir('parte');
  const b = await copia.gerarBackup();
  assert.equal(b.tabelas.correcoes.length, 1);
  await db.chamada.put({ numero: 1, nome: 'Aluno RA1' });
  await apagarDaqui({ turma: '9A-2027', numero: 1, onde: 'tudo' });
  assert.deepEqual([(await minhas()).length, (await db.abertas.toArray()).length], [0, 0]);
  await copia.restaurarBackup(b); await corrigir('certo'); await copia.resetarDados();
  assert.deepEqual([(await minhas()).length, (await db.abertas.toArray()).length], [0, 0]);
  const antigo = structuredClone(b); delete antigo.tabelas.abertas; delete antigo.tabelas.correcoes;
  assert.deepEqual(copia.validarBackup(antigo), []);
});
