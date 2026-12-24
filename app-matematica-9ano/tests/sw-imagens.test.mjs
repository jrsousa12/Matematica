// Service worker das imagens (Fase 6, 6.1d): imagem guardada vem do cache; senão busca na rede e guarda; o cache do tester tem outro nome.
// O arquivo é um script clássico (importScripts), então roda aqui dentro de um contexto com self, caches e fetch imitados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ARQUIVO = new URL('../sw-imagens.js', import.meta.url).pathname;

function carregar(pathname) {
  const guardado = new Map();
  const contexto = {
    self: { location: { pathname } }, guardado, chamadas: [],
    caches: { open: async (nome) => { contexto.nomeAberto = nome; return {
      match: async (r) => guardado.get(r.url), put: async (r, resp) => { guardado.set(r.url, resp); } }; } },
    fetch: async (r) => { contexto.chamadas.push(r.url); return contexto.resposta; }
  };
  vm.createContext(contexto);
  vm.runInContext(`${readFileSync(ARQUIVO, 'utf8')}\nthis.imagemPrimeiro = imagemPrimeiro;`, contexto, { filename: ARQUIVO });
  return contexto;
}
const pedido = (u) => ({ url: `http://x.test/imagens/2027/${u}` });

test('imagem já guardada vem do cache, sem ir à rede', async () => {
  const c = carregar('/app/sw.js');
  c.guardado.set(pedido('H/a.svg').url, { ok: true, id: 'do-cache' });
  assert.equal((await c.imagemPrimeiro(pedido('H/a.svg'))).id, 'do-cache');
  assert.equal(c.chamadas.length, 0);
  assert.equal(c.nomeAberto, 'mat9-imagens');
});

test('imagem que falta vem da rede e fica guardada; resposta com erro não fica', async () => {
  const c = carregar('/app/sw.js');
  c.resposta = { ok: true, clone() { return { ok: true, id: 'copia' }; } };
  assert.equal(await c.imagemPrimeiro(pedido('H/b.svg')), c.resposta);
  assert.equal(c.guardado.get(pedido('H/b.svg').url).id, 'copia');
  c.resposta = { ok: false };
  assert.equal(await c.imagemPrimeiro(pedido('H/c.svg')), c.resposta);
  assert.equal(c.guardado.has(pedido('H/c.svg').url), false);
});

test('no tester o cache das imagens tem o prefixo "teste-"', async () => {
  const c = carregar('/teste/sw.js');
  c.resposta = { ok: false };
  await c.imagemPrimeiro(pedido('H/d.svg'));
  assert.equal(c.nomeAberto, 'teste-mat9-imagens');
});
