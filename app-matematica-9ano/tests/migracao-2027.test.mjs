// Parte 3a: conteúdo 2027 no banco do celular e habilidade marcada nas respostas de 2026.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';
import { mapaHabilidades, habilidadeDe, marcarRespostas, marcarSessoes } from '../js/motor/migracao-2027.js';

instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const { carregarConteudo2027 } = await import('../js/db/seed-2027.js');

const QUESTOES = [
  { id: 'b01_q01', habilidade: '9N1.5' }, { id: 'b01_q02', habilidade: '9N1.5' }, { id: 'b01_q03', habilidade: '9N2.1' },
  { id: 'h9N1.8_001', habilidade: '9N1.8' }
];

test('mapa: questão pela própria habilidade; bloco pela habilidade mais frequente', () => {
  const mapa = mapaHabilidades(QUESTOES);
  assert.equal(habilidadeDe('b01_q03', 1, mapa), '9N2.1');
  assert.equal(habilidadeDe('b01_q99', 1, mapa), '9N1.5');
  assert.equal(habilidadeDe('b07_q01', 7, mapa), null);
});

test('marcar: só as respostas sem habilidade, sem perder bloco_id', () => {
  const mapa = mapaHabilidades(QUESTOES);
  const marcadas = marcarRespostas([
    { id: 'r1', questao_id: 'b01_q03', bloco_id: 1 },
    { id: 'r2', questao_id: 'b01_q01', bloco_id: 1, habilidade: '9N1.5' },
    { id: 'r3', questao_id: 'b07_q01', bloco_id: 7 }
  ], mapa);
  assert.deepEqual(marcadas, [{ id: 'r1', questao_id: 'b01_q03', bloco_id: 1, habilidade: '9N2.1' }]);
  const sessoes = marcarSessoes([{ id: 's1', bloco_id: 1, questoes_ids: ['b01_q01', 'b01_q03', 'b01_q02'] }], mapa);
  assert.deepEqual(sessoes[0].habilidades, ['9N1.5', '9N2.1']);
});

const raiz = new URL('../', import.meta.url);
function instalarFetch() {
  return mock.method(globalThis, 'fetch', async (caminho) => {
    try {
      const texto = readFileSync(new URL(caminho, raiz), 'utf8');
      return { ok: true, json: async () => JSON.parse(texto) };
    } catch { return { ok: false }; }
  });
}

test('carga: guarda habilidades, questões e lições do 2027 e marca as respostas antigas', async () => {
  await db.respostas.put({ id: 'r1', questao_id: 'b01_q01', bloco_id: 1, correta: true });
  await db.sessoes.put({ id: 's1', bloco_id: 1, questoes_ids: ['b01_q01'] });
  const f = instalarFetch();
  const r = await carregarConteudo2027();
  const indice = JSON.parse(readFileSync(new URL('js/data/2027/indice.json', raiz), 'utf8'));
  assert.equal(r.atualizado, true);
  assert.equal(r.marcadas, 1);
  assert.equal((await db.habilidades.toArray()).length, indice.habilidades.length);
  assert.equal((await db.questoes_hab.toArray()).length, indice.bimestres.reduce((s, b) => s + b.questoes, 0));
  assert.equal((await db.respostas.get('r1')).habilidade, '9N1.5');
  assert.equal((await db.respostas.get('r1')).bloco_id, 1);
  assert.deepEqual((await db.sessoes.get('s1')).habilidades, ['9N1.5']);

  // Mesma versão: não baixa de novo; nada a marcar.
  const deNovo = await carregarConteudo2027();
  assert.deepEqual(deNovo, { atualizado: false, marcadas: 0 });
  f.mock.restore();
});

test('correção publicada chega ao celular que já tem conteúdo, mesmo sem subir a content_version', async () => {
  const indice = JSON.parse(readFileSync(new URL('js/data/2027/indice.json', raiz), 'utf8'));
  const f = instalarFetch();
  // Celular de antes da correção: mesma content_version, lição velha e sem a marca do conteúdo.
  await db.meta.put({ key: 'content_version_2027', value: indice.content_version });
  await db.meta.put({ key: 'marca_conteudo_2027', value: 'marca-velha' });
  await db.licoes_hab.put({ id: '9N2.1_l01', habilidade: '9N2.1', titulo: 'Texto velho', telas: [] });
  assert.equal((await carregarConteudo2027()).atualizado, true);
  assert.notEqual((await db.licoes_hab.get('9N2.1_l01')).titulo, 'Texto velho');
  assert.equal((await db.meta.get('marca_conteudo_2027')).value, indice.marca);
  f.mock.restore();
});

test('índice novo com bimestre velho (cópia da internet): guarda, mas tenta de novo na próxima abertura', async () => {
  await db.meta.put({ key: 'marca_conteudo_2027', value: 'marca-velha' });
  const f = mock.method(globalThis, 'fetch', async (url) => {
    const dados = JSON.parse(readFileSync(new URL(String(url).replace('js/data/2027/../', 'js/data/'), raiz), 'utf8'));
    return { ok: true, json: async () => (dados.bimestre === 1 ? { ...dados, marca: 'velha' } : dados) };
  });
  assert.equal((await carregarConteudo2027()).atualizado, true);
  assert.equal((await db.meta.get('marca_conteudo_2027')).value, 'marca-velha');
  f.mock.restore();
  const g = instalarFetch();
  assert.equal((await carregarConteudo2027()).atualizado, true);
  assert.equal((await carregarConteudo2027()).atualizado, false);
  g.mock.restore();
});

test('carga sem rede: não trava e mantém o que já estava', async () => {
  const f = mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const r = await carregarConteudo2027();
  assert.equal(r.atualizado, false);
  assert.ok((await db.questoes_hab.toArray()).length > 0);
  f.mock.restore();
});
