// Desafio do bimestre guardado por aluno (P6b): config "desafios" com banco falso, sem tabela nova.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
globalThis.document = { documentElement: { dataset: {} } };
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const d = await import('../js/db/desafio-repo.js');
const { zerarProgresso } = await import('../js/db/zerar.js');
const { criarCodigoDesafio, lerCodigoDesafio } = await import('../js/motor/desafio.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const codigo = criarCodigoDesafio({ bimestre: 1, mascara: 3, quantidade: 10, semente: 5 });
const lido = lerCodigoDesafio(codigo);

test.beforeEach(async () => {
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-10') });
  for (const t of Object.values(db.tabelas)) await t.clear();
});
test.afterEach(() => mock.timers.reset());

test('sem nada guardado: lista vazia, desafio inexistente e gravar tentativa não faz nada', async () => {
  assert.deepEqual(await d.listarDesafios(), []);
  assert.equal(await d.obterDesafio(lido.codigo), null);
  assert.equal(await d.gravarTentativa(lido.codigo, { acertos: 9, total: 10 }), null);
  assert.deepEqual(await d.bimestresComPar(), []);
});

test('abrir cria o desafio vazio uma vez só e abrir de novo devolve o mesmo', async () => {
  const a = await d.abrirDesafio(lido);
  assert.deepEqual(a, { codigo: lido.codigo, bimestre: 1, tentativas: [] });
  await d.gravarTentativa(lido.codigo, { acertos: 5, total: 10 });
  const b = await d.abrirDesafio(lido);
  assert.equal(b.tentativas.length, 1);
  assert.equal((await d.listarDesafios()).length, 1);
});

test('tentativas: guarda dia, para na 3ª, ignora total 0 e registra um evento por tentativa', async () => {
  await d.abrirDesafio(lido);
  await d.gravarTentativa(lido.codigo, { acertos: 4, total: 10 });
  await d.gravarTentativa(lido.codigo, { acertos: 0, total: 0 });
  await d.gravarTentativa(lido.codigo, { acertos: 6, total: 10 });
  await d.gravarTentativa(lido.codigo, { acertos: 7, total: 10 });
  const r = await d.gravarTentativa(lido.codigo, { acertos: 10, total: 10 });
  assert.deepEqual(r.tentativas.map((t) => [t.acertos, t.dia]), [[4, '2027-03-10'], [6, '2027-03-10'], [7, '2027-03-10']]);
  assert.deepEqual(await d.obterDesafio(lido.codigo), r);
  const eventos = (await db.eventos.toArray()).filter((e) => e.tipo === 'desafio_tentativa');
  assert.equal(eventos.length, 3);
});

test('par ativo: só quem fez 80% e só até a prova do bimestre; sem data vale sempre', async () => {
  await d.abrirDesafio(lido);
  await d.gravarTentativa(lido.codigo, { acertos: 7, total: 10 });
  assert.deepEqual(await d.bimestresComPar(), []);
  await d.gravarTentativa(lido.codigo, { acertos: 8, total: 10 });
  assert.deepEqual(await d.bimestresComPar(), [1]);
  await repo.definirConfig('calendario', { provas: [{ bimestre: 1, data: '2027-03-10' }] });
  assert.deepEqual(await d.bimestresComPar(), [1]);
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-11') });
  assert.deepEqual(await d.bimestresComPar(), []);
  assert.equal((await d.obterDesafio(lido.codigo)).tentativas.length, 2);
});

test('zerar o progresso apaga os desafios', async () => {
  await d.abrirDesafio(lido);
  await zerarProgresso();
  assert.deepEqual(await d.listarDesafios(), []);
});

test('situacaoPar: par ativo até a prova e depois desafio concluído', async () => {
  await d.abrirDesafio(lido);
  await d.gravarTentativa(lido.codigo, { acertos: 9, total: 10 });
  await repo.definirConfig('calendario', { provas: [{ bimestre: 1, data: '2027-03-10' }] });
  assert.deepEqual(await d.situacaoPar(), { ativo: { bimestre: 1, fim: '2027-03-10', nota: 90 }, concluidos: [] });
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: em('2027-03-11') });
  assert.deepEqual(await d.situacaoPar(), { ativo: null, concluidos: [{ bimestre: 1, fim: '2027-03-10', nota: 90 }] });
});
