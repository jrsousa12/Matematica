// Baú das missões guardado (P5d): config "baus_dia", "cartas_bau", moedas no progresso e escudo na loja,
// com banco falso e o conteúdo 2027 real. Pequeno por missão da trilha (até 3), grande com as missões cumpridas.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const missoes = await import('../js/db/missoes-repo.js');
const bau = await import('../js/db/bau-repo.js');
const { TROCA } = await import('../js/motor/bau.js');

const { cartas } = JSON.parse(readFileSync(new URL('../js/data/cartas.json', import.meta.url), 'utf8'));
const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();

async function novoAluno(ra = 'K7Q2M9') {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Maria da Silva', ra, turma_codigo: '9A-2027', criado_em: '2027-02-01' });
  await repo.salvarProgresso({ ...(await repo.obterProgresso()), moedas: 10 });
}
// Cumpre as 3 missões do dia de uma vez (a contagem passa das metas).
async function cumprirTudo() {
  const g = (await missoes.obterMissoesHoje()) && await repo.obterConfig('missoes_dia');
  const trilha = Math.max(1, g.contagem.trilha);
  await repo.definirConfig('missoes_dia', { ...g, contagem: { trilha, seguidas: 9, atual: 9, erros: 9, estudo: 1, relampago: 1, contas: 10 } });
}
// Só o grande esperando: o pequeno da missão da trilha já foi aberto.
async function soGrande(dia) {
  await cumprirTudo();
  await repo.definirConfig('baus_dia', { dia, pequenos: 1, grande: false });
}

test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-02-15') }));
test.afterEach(() => mock.timers.reset());

test('sem missão feita não há baú; cada missão da trilha dá um pequeno, com as moedas no progresso', async () => {
  await novoAluno();
  assert.deepEqual(await bau.bausPendentes(), []);
  assert.equal(await bau.abrirProximoBau(cartas), null);
  await missoes.contarMissao({ tipo: 'missao' });
  assert.deepEqual(await bau.bausPendentes(), ['pequeno']);
  const p = await bau.abrirProximoBau(cartas);
  assert.equal(p.tipo, 'pequeno');
  assert.ok(p.moedas >= 5);
  assert.equal((await repo.obterProgresso()).moedas, 10 + p.moedas);
  assert.deepEqual(await repo.obterConfig('baus_dia'), { dia: '2027-02-15', pequenos: 1, grande: false });
  assert.deepEqual(await bau.bausPendentes(), []);
  const ev = (await db.eventos.toArray()).filter((e) => e.tipo === 'bau_aberto');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].payload.chave, 'pequeno-1');
});

test('até 3 pequenos por dia; o grande sai com as missões cumpridas e só uma vez; no dia seguinte zera', async () => {
  await novoAluno();
  for (let i = 0; i < 5; i += 1) await missoes.contarMissao({ tipo: 'missao' });
  await cumprirTudo();
  assert.deepEqual(await bau.bausPendentes(), ['pequeno', 'pequeno', 'pequeno', 'grande']);
  const tipos = [];
  for (let p = await bau.abrirProximoBau(cartas); p; p = await bau.abrirProximoBau(cartas)) tipos.push(p.tipo);
  assert.deepEqual(tipos, ['pequeno', 'pequeno', 'pequeno', 'grande']);
  assert.deepEqual(await bau.bausPendentes(), []);
  mock.timers.setTime(em('2027-02-16'));
  assert.deepEqual(await bau.bausPendentes(), []);
  await missoes.contarMissao({ tipo: 'missao' });
  assert.deepEqual(await bau.bausPendentes(), ['pequeno']);
});

test('grande: acessório vai para "acessorios", carta vai para "cartas_bau" (com a carta inteira para a tela), escudo para a loja, sem repetir', async () => {
  const vistos = new Set();
  for (let d = 1; d <= 28 && vistos.size < 4; d += 1) {
    await novoAluno(`RA${d}`);
    const dia = `2027-02-${String(d).padStart(2, '0')}`;
    mock.timers.setTime(em(dia));
    await soGrande(dia);
    const p = await bau.abrirProximoBau(cartas);
    assert.equal(p.tipo, 'grande');
    const loja = await repo.obterConfig('loja');
    const doBau = await bau.cartasDoBau();
    if (p.item?.tipo === 'carta') {
      vistos.add('carta');
      assert.deepEqual(doBau, [p.item.id]);
      assert.equal(p.item.carta.id, p.item.id);
      assert.ok(p.item.carta.nome);
    } else if (p.item?.tipo === 'acessorio') {
      vistos.add('acessorio');
      assert.deepEqual(await bau.acessoriosGanhos(), [p.item.id]);
      assert.deepEqual(doBau, []);
    } else if (p.item?.tipo === 'escudo') {
      vistos.add('escudo');
      assert.equal(loja.protecoes, 1);
      assert.deepEqual(doBau, []);
    } else {
      vistos.add('moedas');
      assert.ok(p.moedas >= 20 + TROCA);
    }
  }
  assert.deepEqual([...vistos].sort(), ['acessorio', 'carta', 'escudo', 'moedas']);
});

test('sem a lista de cartas, a carta sorteada vira moedas (sem repetir nem quebrar)', async () => {
  for (let d = 1; d <= 28; d += 1) {
    await novoAluno(`RA${d}`);
    const dia = `2027-02-${String(d).padStart(2, '0')}`;
    mock.timers.setTime(em(dia));
    await soGrande(dia);
    const p = await bau.abrirProximoBau();
    assert.ok(p.item?.tipo !== 'carta');
    assert.deepEqual(await bau.cartasDoBau(), []);
  }
});
