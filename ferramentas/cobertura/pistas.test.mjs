// Testes de ponta a ponta em pistas (medicao.mjs): rodam juntos sem disputar porta, e param na falha quando pedido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { emPistas, portasDoTeste } from './medicao.mjs';

test('portas: a do app servido para todos não prende; o emulador sem porta própria usa a de sempre', () => {
  assert.deepEqual([...portasDoTeste('localhost:8080 waitForTimeout(8000) servirTester(8097)')], ['8097']);
  assert.deepEqual([...portasDoTeste("servirTester(8121); import './auxiliar-nuvem.mjs'")], ['8121', '8185']);
  assert.deepEqual([...portasDoTeste("subirPainel({ porta: 8124, emulador: 8188 }) './auxiliar-painel-nuvem.mjs'")], ['8124', '8188']);
  assert.deepEqual([...portasDoTeste("join(raiz, 'snapshots-2.0')")], ['alunos fictícios']);
});

test('pistas: todos rodam, no máximo N juntos, e nunca dois com a mesma porta', async () => {
  const itens = [['a', '1'], ['b', '1'], ['c'], ['d', '2'], ['e', '1', '2'], ['f']].map(([nome, ...p]) => ({ nome, portas: new Set(p) }));
  const juntos = new Set(), feitos = [];
  let maximo = 0;
  await emPistas(itens, 3, async (item) => {
    for (const outro of juntos) assert.ok(![...item.portas].some((p) => outro.portas.has(p)), `${item.nome} com ${outro.nome}`);
    juntos.add(item); maximo = Math.max(maximo, juntos.size);
    await new Promise((r) => setTimeout(r, 5));
    juntos.delete(item); feitos.push(item.nome);
  });
  assert.deepEqual([feitos.sort().join(''), maximo], ['abcdef', 3]);
});

test('pistas: depois de uma falha não começa mais nenhum', async () => {
  const feitos = [];
  await emPistas(['a', 'b', 'c'].map((nome) => ({ nome, portas: new Set() })), 1, async ({ nome }) => { feitos.push(nome); return nome !== 'b'; });
  assert.deepEqual(feitos, ['a', 'b']);
});

test('o teste que mede tempo de tela roda sozinho', async () => {
  assert.deepEqual([...portasDoTeste('// RODA SOZINHO na bateria')], ['sozinho']);
  let agora = 0;
  const juntos = {};
  const item = (nome, ...portas) => ({ nome, portas: new Set(portas) });
  await emPistas([item('a'), item('lento', 'sozinho'), item('b'), item('c'), item('d')], 3, async ({ nome }) => {
    agora += 1;
    juntos[nome] = agora;
    await new Promise((r) => setTimeout(r, 5));
    juntos[nome] = Math.max(juntos[nome], agora);
    agora -= 1;
  });
  assert.equal(juntos.lento, 1);
  assert.ok(juntos.a > 1);
});
