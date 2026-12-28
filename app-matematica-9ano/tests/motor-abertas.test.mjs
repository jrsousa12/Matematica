// Atividades abertas (F10.4): situação, exportação, volta e junção de dois celulares; e o banco do aluno (banco falso).
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';
import * as m from '../js/motor/abertas.js';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
globalThis.document = { documentElement: { dataset: {} } };
globalThis.fetch = async (u) => ({ ok: true, json: async () => (u.includes('abertas') ? ATIVIDADES : []) });
const ID = '9N2.3_a01';
const ATIVIDADES = [{ id: ID, habilidade: '9N2.3', titulo: 'T', enunciado: 'E' }, { id: '9N1.5_a01', habilidade: '9N1.5', titulo: 'U', enunciado: 'F' }];
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const a = await import('../js/db/abertas-repo.js');
const { montarSnapshot2 } = await import('../js/export/montador-2.js');
const { paraBanco } = await import('../js/export/restaurar-2.js');
const { juntar } = await import('../js/motor/juntar.js');

const H1 = '2027-03-10T10:00:00-03:00', H2 = '2027-03-11T10:00:00-03:00';
const envio = (texto, enviada_em = H1) => ({ texto, enviada_em });
const corr = (marca, resposta_em = H1, comentario = 'c') => ({ marca, comentario, resposta_em });

test.beforeEach(async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse(H1) });
  for (const t of Object.values(db.tabelas)) await t.clear();
  await repo.salvarProgresso({ moedas: 10, xp_total: 7 });
});
test.afterEach(() => mock.timers.reset());

test('situação: rascunho, enviada, corrigida e reescrevendo', () => {
  const frase = (r, c) => m.textoDaSituacao(m.situacaoAberta(r, c));
  assert.equal(frase(), 'Atividade para escrever');
  assert.equal(frase({ rascunho: 'x' }), 'Continue de onde parou');
  assert.equal(frase({ envios: [envio('x')] }), 'Enviada');
  assert.equal(frase({ envios: [envio('x')] }, corr('certo')), 'Corrigida: certo');
  assert.equal(frase({ envios: [envio('x')] }, corr('certo', H2)), 'Enviada', 'correção de outro envio não vale');
  const s = m.situacaoAberta({ rascunho: 'novo', envios: [envio('x')] }, corr('parte'));
  assert.deepEqual([s.fase, s.texto, s.podeMelhorar, s.correcao.marca], ['escrever', 'novo', true, 'parte']);
  assert.equal(m.situacaoAberta({ rascunho: 'novo', envios: [envio('x')] }, corr('certo')).fase, 'corrigida', 'certo não se reescreve');
  assert.equal(m.situacaoAberta({ rascunho: '', envios: [envio('x'), envio('y', H2)] }, corr('ainda', H2)).podeMelhorar, false, 'só mais uma vez');
});

test('tamanho do texto e correção que vem da nuvem', () => {
  assert.deepEqual([' ab ', 'abc', 'x'.repeat(1000), 'x'.repeat(1001)].map(m.podeEnviar), [false, true, true, false]);
  const c = { id: ID, ...corr('certo') };
  assert.ok(m.correcaoValida(c));
  for (const e of [{ id: 'x' }, { marca: 'toString' }, { comentario: 3 }, { resposta_em: null }]) assert.ok(!m.correcaoValida({ ...c, ...e }));
  assert.ok(!m.correcaoValida(null));
});

test('ida e volta: o rascunho não vai, e item estranho fica de fora', () => {
  const guardado = { [ID]: { rascunho: 'segredo', envios: [envio('um'), envio('dois', H2)] }, '9N1.5_a01': { rascunho: 'só rascunho' } };
  const lista = m.listaDeEnvios(guardado);
  assert.deepEqual(lista.map((x) => x.texto), ['um', 'dois']);
  assert.deepEqual(m.lerEnvios([...lista].reverse()), { [ID]: { rascunho: '', envios: [envio('um'), envio('dois', H2)] } });
  assert.deepEqual(m.lerEnvios([{ atividade: '__proto__', texto: 'x', enviada_em: H1 }, { atividade: ID, texto: 5, enviada_em: H1 }, { atividade: ID, texto: 'x' }, null].filter(Boolean)), {});
  assert.deepEqual(m.lerEnvios('nada'), {});
  assert.deepEqual(m.listaDeEnvios(null), []);
  assert.deepEqual(m.comRascunhos(m.lerEnvios(lista), guardado)[ID].rascunho, 'segredo');
  assert.deepEqual(m.comRascunhos({}, guardado)['9N1.5_a01'], { rascunho: 'só rascunho', envios: [] });
  assert.deepEqual(m.comRascunhos({}, null), {});
});

test('dois celulares: junta sem repetir, na ordem', () => {
  const x = { atividade: ID, texto: 'um', enviada_em: H1 }, y = { atividade: ID, texto: 'dois', enviada_em: H2 };
  assert.deepEqual(m.juntarEnvios([y, x], [x]), [x, y]);
  assert.deepEqual(m.juntarEnvios(), []);
  const arquivo = (abertas) => montarSnapshot2({ quando: H2, perfil: { nome: 'A', ra: '1', turma_codigo: 't', criado_em: H1 }, progresso: { xp_total: 0, moedas: 0 }, liberacao: { codigos: [] },
    sessoes: [], respostas: [], dominio: [], revisao: [], badges: [], abertas });
  assert.ok(!('abertas' in arquivo([])), 'sem envio, o campo não vai');
  assert.deepEqual(juntar(arquivo([y]), arquivo([x]), { id: 'eu', raiz: 'x' }, { hoje: '2027-03-12' }).arquivo.abertas, [x, y]);
});

test('banco: 5 moedas só no primeiro envio, um segundo envio depois de corrigida, sem XP', async () => {
  const s = async () => (await a.abertasDaHabilidade('9N2.3'))[0].situacao;
  const moedas = async () => { const p = await repo.obterProgresso(); return [p.moedas, p.xp_total]; };
  await Promise.all(['2', '20', '200'].map((t) => a.guardarRascunho(ID, t)));
  assert.equal((await s()).texto, '200');
  assert.deepEqual(await a.enviarAberta(ID, ' a '), { ok: false, moedas: 0 });
  assert.deepEqual(await a.enviarAberta(ID, ' 200 + 20 '), { ok: true, moedas: 5 });
  assert.deepEqual(await moedas(), [15, 7]);
  assert.deepEqual(await a.enviarAberta(ID, 'de novo'), { ok: false, moedas: 0 }, 'enviada: espera a correção');
  assert.equal(await a.guardarRascunho(ID, 'x'), false);
  assert.equal(await a.comecarDeNovo(ID), false);
  const [e] = await a.obterEnvios();
  assert.deepEqual([e.atividade, e.texto], [ID, '200 + 20']);
  assert.deepEqual(await a.guardarCorrecoes([{ id: ID, ...corr('parte', e.enviada_em), corrigida_em: 'z' }, { id: 'ruim' }]), [ID]);
  assert.equal(await a.comecarDeNovo(ID), true);
  assert.equal((await s()).texto, '200 + 20');
  assert.equal(await a.guardarRascunho(ID, ''), true, 'apagou tudo antes de escrever de novo');
  assert.deepEqual([(await s()).fase, (await s()).texto], ['escrever', '']);
  await a.gravarEnvios(m.lerEnvios(await a.obterEnvios()));
  assert.equal((await s()).fase, 'escrever', 'estudo do outro celular chegou com o campo vazio');
  assert.equal(await a.guardarRascunho(ID, 'mel'), true);
  mock.timers.setTime(Date.parse(H2));
  assert.deepEqual(await a.enviarAberta(ID, 'melhor'), { ok: true, moedas: 0 });
  assert.deepEqual(await moedas(), [15, 7]);
  assert.equal((await s()).fase, 'enviada');
  await a.guardarRascunho('9N1.5_a01', 'aqui');
  await a.gravarEnvios({});
  assert.deepEqual([(await s()).fase, (await a.abertasDaHabilidade('9N1.5'))[0].situacao.texto], ['escrever', 'aqui']);
});

test('restaurar um arquivo sem atividades não deixa as respostas de quem estava no celular', () => {
  const arquivo = montarSnapshot2({ quando: H2, perfil: { nome: 'A', ra: '1', turma_codigo: 't', criado_em: H1 }, progresso: { xp_total: 0, moedas: 0 }, liberacao: { codigos: [] },
    sessoes: [], respostas: [], dominio: [], revisao: [], badges: [], abertas: [] });
  assert.deepEqual(paraBanco(arquivo).config.abertas, {});
});

test('conteúdo publicado: o app nunca leva a resposta esperada', () => {
  for (const x of JSON.parse(readFileSync(new URL('../js/data/2027/abertas.json', import.meta.url)))) assert.deepEqual(Object.keys(x), ['id', 'habilidade', 'titulo', 'enunciado']);
});
