// "Sair deste celular": apaga só o aluno ativo, na ordem segura, e nenhuma preferência de aluno fica para trás.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const mem = {}; const passos = []; let bancoFalha = false;
globalThis.localStorage = {
  getItem: (k) => mem[k] ?? null,
  setItem: (k, v) => { mem[k] = String(v); passos.push(`grava ${k}`); },
  removeItem: (k) => { delete mem[k]; }
};
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem: (k) => passos.push(`esquece ${k}`) };
globalThis.history = { replaceState() {} };
globalThis.location = { pathname: '/', reload: () => passos.push('recarrega') };
globalThis.Dexie = class {
  constructor(nome) { this.nome = nome; }
  version() { return { stores: () => ({ upgrade() {} }) }; }
  async delete() { if (bancoFalha) throw new Error('bloqueado'); passos.push(`apaga ${this.nome}`); }
};
mem.mat9_aluno_ativo = '2';
const { CHAVES_DO_ALUNO, chaveDoAluno } = await import('../js/util/aluno-ativo.js');
const { sairDesteCelular } = await import('../js/db/alunos-remover.js');
const { registrarAluno } = await import('../js/db/alunos-aparelho.js');

const montar = (...ns) => {
  for (const k of Object.keys(mem)) delete mem[k];
  mem.mat9_aluno_ativo = '2'; mem.mat9_voz = 'do aparelho';
  mem.mat9_alunos = JSON.stringify(ns.map((n) => ({ n, nome: `Aluno ${n}`, sal: 's', senha: 'h' })));
  for (const n of ns) for (const c of CHAVES_DO_ALUNO) mem[chaveDoAluno(c, n)] = `do ${n}`;
  passos.length = 0; bancoFalha = false;
};
const lista = () => JSON.parse(mem.mat9_alunos).map((a) => a.n);

test('sai o ativo; os outros e os ajustes do aparelho ficam; o banco vai antes da lista', async () => {
  montar(1, 2, 3);
  await sairDesteCelular();
  assert.deepEqual(lista(), [1, 3]);
  assert.equal(mem.mat9_aluno_ativo, '1');
  assert.equal(mem.mat9_voz, 'do aparelho');
  for (const c of CHAVES_DO_ALUNO) {
    assert.equal(mem[chaveDoAluno(c, 2)], undefined, c);
    assert.equal(mem[chaveDoAluno(c, 1)], 'do 1'); assert.equal(mem[chaveDoAluno(c, 3)], 'do 3');
  }
  assert.deepEqual(passos, ['apaga app_matematica_9ano_a2', 'grava mat9_alunos', 'grava mat9_aluno_ativo', 'esquece mat9_entrou', 'recarrega']);
});

test('banco que não apaga: nada muda, e o aluno pode tentar de novo', async () => {
  montar(1, 2); bancoFalha = true;
  await assert.rejects(sairDesteCelular());
  assert.deepEqual(lista(), [1, 2]);
  assert.equal(mem[chaveDoAluno('mat9_tema', 2)], 'do 2');
  assert.deepEqual(passos, []);
});

test('o único aluno do celular não sai', async () => {
  montar(2);
  await assert.rejects(sairDesteCelular(), /único/);
  assert.deepEqual(passos, []);
});

test('toda preferência criada com chaveDoAluno está na lista do que é apagado', () => {
  const raiz = new URL('../js/', import.meta.url).pathname;
  const achadas = readdirSync(raiz, { recursive: true }).filter((f) => f.endsWith('.js'))
    .flatMap((f) => [...readFileSync(raiz + f, 'utf8').matchAll(/chaveDoAluno\('([^']+)'/g)].map((m) => m[1]));
  assert.ok(achadas.length >= 15);
  assert.deepEqual([...new Set(achadas)].sort(), [...CHAVES_DO_ALUNO].sort());
});

test('o código usado é guardado junto com a senha nova e não some na próxima troca', async () => {
  montar(1, 2);
  await registrarAluno({ n: 1, nome: 'Aluno 1', senha: '1234', codigoUsado: 'A-2222' });
  await registrarAluno({ n: 1, nome: 'Aluno 1', senha: '4321', codigoUsado: 'A-3333' });
  assert.deepEqual(JSON.parse(mem.mat9_alunos)[0].usados, ['A-2222', 'A-3333']);
  assert.equal(JSON.parse(mem.mat9_alunos)[1].usados, undefined);
});
