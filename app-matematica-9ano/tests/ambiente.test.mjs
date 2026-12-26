import test from 'node:test';
import assert from 'node:assert/strict';
import { emTeste, chave } from '../js/util/ambiente.js';
import * as painel from '../../painel-professor-9ano/js/util/ambiente.js';

test('tester é reconhecido pelo /teste/ no endereço', () => {
  assert.ok(emTeste('/Matematica/teste/app-matematica-9ano/index.html'));
  assert.ok(!emTeste('/Matematica/app-matematica-9ano/index.html'));
  assert.ok(!emTeste('/Matematica/testes/app/')); // só a pasta exata
  assert.ok(painel.emTeste('/x/teste/painel-professor-9ano/'));
});
test('chaves do aparelho ganham prefixo só no tester', () => {
  assert.equal(chave('mat9_visual', false), 'mat9_visual');
  assert.equal(chave('mat9_visual', true), 'teste_mat9_visual');
  assert.equal(painel.chave('painel_pin_hash', true), 'teste_painel_pin_hash');
});

test('os dois modos do tester não dividem chave nem banco', async () => {
  const { chave: c, cartaoModoTeste, MODO_COMUM, TUDO_LIBERADO } = await import('../js/util/ambiente.js');
  const { nomeDoBanco } = await import('../js/util/aluno-ativo.js');
  assert.equal(c('x', true, true), 'teste_comum_x');
  assert.equal(c('x', false, true), 'x');
  assert.equal(nomeDoBanco(2, true, true), 'app_matematica_9ano_teste_comum_a2');
  assert.equal(nomeDoBanco(1, false, true), 'app_matematica_9ano');
  assert.equal(MODO_COMUM, false); // fora do navegador
  assert.equal(TUDO_LIBERADO, false);
  assert.equal(cartaoModoTeste(false), '');
  assert.match(cartaoModoTeste(true, true), /data-modo-teste="comum" aria-pressed="true"/);
});

test('trocar o modo de teste grava ou apaga a chave e recarrega na Início', async () => {
  const { trocarModo, CHAVE_MODO } = await import('../js/util/ambiente.js');
  const guardado = new Map();
  let recargas = 0;
  globalThis.localStorage = { setItem: (k, v) => guardado.set(k, v), removeItem: (k) => guardado.delete(k), getItem: (k) => guardado.get(k) ?? null };
  globalThis.history = { replaceState: () => {} };
  globalThis.location = { reload: () => { recargas += 1; } };
  trocarModo(true);
  assert.equal(guardado.get(CHAVE_MODO), '1');
  trocarModo(false);
  assert.equal(guardado.has(CHAVE_MODO), false);
  assert.equal(recargas, 2);
  delete globalThis.localStorage; delete globalThis.history; delete globalThis.location;
});
