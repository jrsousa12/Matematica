// Conquistas de contar (27/12/2026): cada contagem sai do histórico certo, e o banco dá, guarda, exporta e junta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';
import { alcancadas, contarConquistas, juntarFeitos, normalizarFeitos } from '../js/motor/conquistas-contagem.js';
import { METAS } from '../js/motor/conquistas-lista.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';

instalarBancoFalso();
const cartas = readFileSync(new URL('../js/data/cartas.json', import.meta.url), 'utf8');
globalThis.fetch = async () => ({ ok: true, json: async () => JSON.parse(cartas) });
const { db } = await import('../js/db/schema.js');
const { paraBanco } = await import('../js/export/restaurar-2.js');
const repo = await import('../js/db/progress-repo.js');
const { anotarFeito, conferirConquistas, contagensDasConquistas, obterFeitos } = await import('../js/db/conquistas-repo.js');
const { contarMissao, obterMissoesHoje } = await import('../js/db/missoes-repo.js');
const { salvarCodigos } = await import('../js/db/hab-repo.js');
const { codigoLiberacao } = await import('../js/motor/liberacao.js');
const { avisarConquistas } = await import('../js/ui/conquista-aviso.js');

const r = (questao_id, correta, dia, sessao_id = dia, origem = 'missao') =>
  ({ id: `${questao_id}|${sessao_id}`, questao_id, correta, origem, sessao_id, habilidade: '9N1.5', respondida_em: `${dia}T10:00:00-03:00` });
const s = (tipo, acertos, dia, total = 10) => ({ id: `${tipo}${dia}`, tipo, acertos, total, data: `${dia}T11:00:00-03:00` });

test('sem nada feito, tudo é zero e nenhuma conquista sai', () => {
  const c = contarConquistas({});
  assert.ok(Object.values(c).every((n) => n === 0));
  assert.deepEqual(alcancadas(c), []);
});

test('toda meta usa uma contagem que existe', () => {
  const c = contarConquistas({});
  for (const [id, [campo]] of Object.entries(METAS)) assert.ok(campo in c, id);
});

test('volta por cima: só com 7 dias inteiros parado', () => {
  const voltas = (a, b) => contarConquistas({ respostas: [r('q1', true, a), r('q2', true, b)] }).voltas;
  assert.equal(voltas('2027-03-01', '2027-03-08'), 0, '6 dias parado');
  assert.equal(voltas('2027-03-01', '2027-03-09'), 1, '7 dias parado');
});

test('volta por cima: férias não contam como parado', () => {
  const pausas = [{ de: '2027-07-10', ate: '2027-07-25' }];
  const voltas = (a, b) => contarConquistas({ pausas, respostas: [r('q1', true, a), r('q2', true, b)] }).voltas;
  assert.equal(voltas('2027-07-09', '2027-07-26'), 0, 'parou só nas férias');
  assert.equal(voltas('2027-07-05', '2027-07-28'), 0, '4 dias antes e 2 depois das férias');
  assert.equal(voltas('2027-07-05', '2027-07-29'), 1, '4 dias antes e 3 depois: 7 dias');
});

test('viradas: questão diferente, em outra sessão, e erro da diagnóstica não vale', () => {
  const c = contarConquistas({ respostas: [r('q1', true, '2027-03-03'), r('q1', false, '2027-03-01'), r('q1', true, '2027-03-04'),
    r('q2', false, '2027-03-01'), r('q2', true, '2027-03-01', '2027-03-01'),
    r('q3', false, '2027-03-01', 'd', 'diagnostica'), r('q3', true, '2027-03-02')] });
  assert.equal(c.viradas, 1);
  assert.deepEqual([c.questoes, c.dias], [7, 4]);
});

test('difíceis sem repetir, revisão só com acerto', () => {
  const c = contarConquistas({ dificeis: new Set(['q1', 'q2']), respostas: [r('q1', true, '2027-03-01'), r('q1', true, '2027-03-02'),
    r('q2', false, '2027-03-01'), r('q3', true, '2027-03-01', 'x', 'revisao'), r('q4', false, '2027-03-01', 'x', 'revisao')] });
  assert.deepEqual([c.dificeis, c.revisoes], [1, 1]);
});

test('simulados: a nota sobe pela porcentagem, na ordem das datas; outros tipos não contam', () => {
  const c = contarConquistas({ sessoes: [s('simulado_codigo', 12, '2027-04-01', 20), s('mini_simulado', 5, '2027-03-01'), s('chefao', 10, '2027-04-02')] });
  assert.deepEqual([c.simulados, c.subidas], [2, 1]);
  assert.equal(contarConquistas({ sessoes: [s('mini_simulado', 6, '2027-03-01'), s('mini_simulado', 6, '2027-03-02')] }).subidas, 0, 'nota igual não sobe');
});

test('áreas: dominadas pela medalha de prata ou ouro, selos pelas rodadas perfeitas', () => {
  const c = contarConquistas({ dominio: [{ habilidade: '9N1.5', medalha: 'prata' }, { habilidade: '9N2.1', medalha: 'ouro' }, { habilidade: '9G2.1', medalha: 'bronze' }],
    selos: { N: { perfeitas: 2 }, A: { perfeitas: 0 }, G: { perfeitas: 1 } } });
  assert.deepEqual([c.dominadas, c.areasDominadas, c.areasComSelo], [2, 1, 2]);
});

test('feitos: dado estragado vira vazio; juntar não repete', () => {
  assert.deepEqual(normalizarFeitos({ licoes: 'x', usados: [1, 'a', 'a'] }), { licoes: [], usados: ['a'], dias: [], caderno: [], labs: [] });
  assert.deepEqual(juntarFeitos({ licoes: ['l1'] }, { licoes: ['l1', 'l2'], dias: ['2027-03-01'] }), { licoes: ['l1', 'l2'], usados: [], dias: ['2027-03-01'], caderno: [], labs: [] });
});

test('exportar e restaurar leva os feitos; vazio não entra no arquivo', () => {
  const base = { quando: '2027-03-01T10:00:00-03:00', perfil: { nome: 'Ana', ra: '1', turma_codigo: '9A-2027' }, progresso: {} };
  assert.equal('feitos' in montarSnapshot2({ ...base, feitos: normalizarFeitos(null) }), false);
  const arquivo = montarSnapshot2({ ...base, feitos: { licoes: ['l1'], usados: [], dias: [] } });
  assert.deepEqual(paraBanco(arquivo).config.feitos, { licoes: ['l1'], usados: [], dias: [], caderno: [], labs: [] });
});

test('banco: metas batem com o conteúdo publicado', async () => {
  await carregarConteudo2027(db);
  assert.equal(METAS.dominadas_59[1], await db.habilidades.count());
  assert.equal(METAS.galeria[1], JSON.parse(cartas).cartas.length);
});

test('banco: a 5ª lição dá Leitor atento uma vez só', async () => {
  for (const id of ['a', 'b', 'c', 'd']) await anotarFeito('licoes', id);
  assert.deepEqual(await conferirConquistas(), []);
  assert.equal(await anotarFeito('licoes', 'd'), false, 'repetida não conta');
  assert.equal(await anotarFeito('licoes', 'e'), true);
  assert.deepEqual(await conferirConquistas(), ['licoes_5']);
  assert.deepEqual(await conferirConquistas(), []);
  assert.ok((await repo.listarBadges()).some((b) => b.id === 'licoes_5' && b.conquistada_em));
});

test('banco: as cartas do baú contam para a Galeria', async () => {
  await repo.definirConfig('cartas_bau', JSON.parse(cartas).cartas.map((c) => c.id));
  assert.equal((await contagensDasConquistas()).cartas, METAS.galeria[1]);
  assert.deepEqual(await conferirConquistas(), ['galeria']);
});

test('banco: o dia só conta quando todas as missões fecham, e uma vez', async () => {
  await salvarCodigos([{ codigo: codigoLiberacao(METAS.dominadas_59[1]), em: '2027-03-01' }]); // sem habilidade aberta não há missão
  const { lista } = await obterMissoesHoje();
  assert.ok(lista.length > 0);
  await contarMissao({ tipo: 'resposta', certa: false });
  assert.equal((await obterFeitos()).dias.length, 0);
  const tudo = [{ tipo: 'missao' }, { tipo: 'estudo' }, { tipo: 'relampago' }, ...Array.from({ length: 5 }, () => ({ tipo: 'resposta', certa: true })),
    ...Array.from({ length: 3 }, () => ({ tipo: 'erro_revisado' })), ...Array.from({ length: 10 }, () => ({ tipo: 'conta' }))];
  await contarMissao(...tudo);
  await contarMissao({ tipo: 'missao' });
  assert.equal((await obterFeitos()).dias.length, 1);
});

test('aviso: sem novidade ou com falha não abre nada', async () => {
  assert.equal(await avisarConquistas('licoes', 'a'), 0, 'já lida');
  assert.equal(await avisarConquistas('licoes', 'f'), 0, 'lida, mas sem conquista nova');
  assert.equal(await avisarConquistas('nao_existe', 'f'), 0, 'erro não derruba o app');
});
