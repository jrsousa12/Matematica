// "Tudo liberado" do app de teste (db/tudo-liberado.js), com banco falso e o conteúdo 2027 real.
// No principal não grava nada; no teste abre tudo uma vez e não desfaz o que o professor fizer depois.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const hab = await import('../js/db/hab-repo.js');
const { liberarTudo, XP_TESTE, MOEDAS_TESTE } = await import('../js/db/tudo-liberado.js');
const { resumoSelos } = await import('../js/motor/selos.js');
const { avatarTem } = await import('../js/motor/loja.js');
const { figurinhasDoAlbum } = await import('../js/motor/album.js');
const { contarAcertos, cartasDesbloqueadas, ACERTOS_DE_TESTE } = await import('../js/motor/cartas.js');
const { cartas } = JSON.parse(readFileSync(new URL('../js/data/cartas.json', import.meta.url), 'utf8'));

test('no app principal não grava nada', async () => {
  await carregarConteudo2027(db);
  assert.equal(await liberarTudo(false), false);
  assert.equal(await liberarTudo(), false); // fora do navegador não é o app de teste
  assert.equal((await db.dominio_habilidade.toArray()).length, 0);
  assert.equal(await repo.obterConfig('loja'), undefined);
});

test('sem conteúdo ainda, espera', async () => {
  await db.habilidades.clear();
  assert.equal(await liberarTudo(true), false);
  assert.equal(await repo.obterConfig('tudo_liberado'), undefined);
});

test('no app de teste abre habilidades, figurinhas, selos, conquistas, troféus, acessórios, loja, moedas e nível', async () => {
  await carregarConteudo2027(db);
  assert.equal(await liberarTudo(true), true);
  const habilidades = await hab.listarHabilidades();
  assert.equal((await hab.liberadasHoje(habilidades)).liberadas.length, habilidades.length);
  assert.ok(figurinhasDoAlbum(habilidades, await hab.listarDominioHab()).every((f) => f.nivel === 3));
  const selos = resumoSelos(await repo.obterConfig('selos'));
  assert.equal(selos.ganhos, selos.total);
  assert.ok((await repo.listarBadges()).every((b) => b.conquistada));
  assert.equal(Object.keys(await repo.obterConfig('trofeus_bimestre')).length, 4);
  assert.equal((await repo.obterConfig('acessorios')).length, 8);
  const loja = await repo.obterConfig('loja');
  assert.ok(loja.temas.length === 3 && avatarTem(loja, 'buraco-negro'));
  const p = await repo.obterProgresso();
  assert.deepEqual([p.xp_total, p.moedas, p.nivel], [XP_TESTE, MOEDAS_TESTE, 15]);
});

test('só na primeira vez: moedas gastas continuam gastas', async () => {
  await repo.salvarProgresso({ ...(await repo.obterProgresso()), moedas: 5 });
  assert.equal(await liberarTudo(true), false);
  assert.equal((await repo.obterProgresso()).moedas, 5);
});

test('cartas: os acertos de sobra dão os 3 acabamentos, só no app de teste', () => {
  assert.equal(contarAcertos([], false), 0);
  assert.equal(contarAcertos([], true), ACERTOS_DE_TESTE);
  assert.ok(cartasDesbloqueadas(cartas, contarAcertos([], true)).every((c) => c.nivel === 3));
});
