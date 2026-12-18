// Modo avião das imagens (Fase 6, 6.1d): baixa as imagens dos bimestres liberados, apaga as que saíram, para quando a rede cai.
// Banco falso em memória, Cache API e fetch imitados.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
globalThis.document = { documentElement: { dataset: {} } };
const { db } = await import('../js/db/schema.js');
const { sincronizarImagens, NOME_CACHE_IMAGENS, MAXIMO_POR_ABERTURA } = await import('../js/util/imagens-offline.js');

const BASE = 'http://exemplo.test/';
const indiceReal = await carregarConteudo2027(db);
const hab1 = indiceReal.habilidades.find((h) => h.bimestre === 1).codigo;
const hab2 = indiceReal.habilidades.find((h) => h.bimestre === 2).codigo;

// Cache API imitada: nome -> Map(url absoluta -> Response).
const guardado = new Map();
globalThis.caches = { open: async (nome) => {
  if (!guardado.has(nome)) guardado.set(nome, new Map());
  const m = guardado.get(nome);
  return { keys: async () => [...m.keys()].map((url) => ({ url })), delete: async (c) => m.delete(BASE + c),
    put: async (c, r) => { m.set(BASE + c, r); } };
} };
const nomes = () => [...(guardado.get(NOME_CACHE_IMAGENS) ?? new Map()).keys()].map((u) => u.replace(BASE + 'imagens/2027/', ''));

function rede({ b1, b2 = [], falhaEm = null, indiceOk = true }) {
  const indice = { ...indiceReal, bimestres: indiceReal.bimestres.map((b) => ({ ...b, imagens: b.numero === 1 ? b1 : b.numero === 2 ? b2 : undefined })) };
  globalThis.fetch = async (url) => {
    if (url.endsWith('indice.json')) return { ok: indiceOk, json: async () => indice };
    if (falhaEm && url.endsWith(falhaEm)) { if (falhaEm === 'erro.svg') throw new Error('rede caiu'); return { ok: false }; }
    return { ok: true, text: async () => '<svg/>' };
  };
}
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: true } });
test.beforeEach(() => { guardado.clear(); mock.timers.enable({ apis: ['Date'], now: new Date('2027-03-10T10:00:00-03:00').getTime() }); });
test.afterEach(() => mock.timers.reset());

test('o nome do cache não leva versão e, fora do tester, não tem prefixo', () => assert.equal(NOME_CACHE_IMAGENS, 'mat9-imagens'));

test('baixa as imagens do bimestre liberado e deixa a do bimestre fechado', async () => {
  rede({ b1: [`${hab1}/a1.svg`, `${hab1}/a2.svg`], b2: [`${hab2}/b1.svg`] });
  assert.deepEqual(await sincronizarImagens(), { baixadas: 2, apagadas: 0 });
  assert.deepEqual(nomes().sort(), [`${hab1}/a1.svg`, `${hab1}/a2.svg`]);
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 0 }); // de novo: nada a fazer
});

test('apaga a imagem que saiu do conteúdo', async () => {
  rede({ b1: [`${hab1}/a1.svg`, `${hab1}/a2.svg`] });
  await sincronizarImagens();
  rede({ b1: [`${hab1}/a1.svg`] });
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 1 });
  assert.deepEqual(nomes(), [`${hab1}/a1.svg`]);
});

test('baixa poucas por abertura, o resto fica para a próxima', async () => {
  rede({ b1: Array.from({ length: MAXIMO_POR_ABERTURA + 3 }, (_, i) => `${hab1}/i${String(i).padStart(3, '0')}.svg`) });
  assert.equal((await sincronizarImagens()).baixadas, MAXIMO_POR_ABERTURA);
  assert.equal((await sincronizarImagens()).baixadas, 3);
  assert.equal((await sincronizarImagens({ maximo: 1 })).baixadas, 0);
});

test('a rede cai no meio ou o arquivo não vem: para sem erro e continua na próxima abertura', async () => {
  rede({ b1: [`${hab1}/a1.svg`, `${hab1}/erro.svg`, `${hab1}/z.svg`], falhaEm: 'erro.svg' });
  assert.deepEqual(await sincronizarImagens(), { baixadas: 1, apagadas: 0 });
  rede({ b1: [`${hab1}/a1.svg`, `${hab1}/404.svg`, `${hab1}/z.svg`], falhaEm: '404.svg' });
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 0 });
});

test('sem internet, sem indice ou sem Cache API não faz nada', async () => {
  rede({ b1: [`${hab1}/a1.svg`] });
  navigator.onLine = false;
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 0 });
  navigator.onLine = true;
  rede({ b1: [`${hab1}/a1.svg`], indiceOk: false });
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 0 });
  const antes = globalThis.caches; globalThis.caches = undefined;
  assert.deepEqual(await sincronizarImagens(), { baixadas: 0, apagadas: 0 });
  globalThis.caches = antes;
  assert.equal(nomes().length, 0);
});
