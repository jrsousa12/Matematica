// Celular compartilhado (parte C1): número do aluno ativo, nomes de banco e de chave, lista de alunos e senha.
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
let quebrado = false;
globalThis.localStorage = {
  getItem: (k) => { if (quebrado) throw new Error('sem armazenamento'); return mem[k] ?? null; },
  setItem: (k, v) => { if (quebrado) throw new Error('sem armazenamento'); mem[k] = String(v); }
};
const ativo = await import('../js/util/aluno-ativo.js');
const regras = await import('../js/motor/alunos-aparelho.js');
const dados = await import('../js/db/alunos-aparelho.js');
const limpar = () => { quebrado = false; for (const k of Object.keys(mem)) delete mem[k]; };

test('aluno 1 usa os nomes de sempre; os outros ganham sufixo', () => {
  assert.equal(ativo.nomeDoBanco(1, false), 'app_matematica_9ano');
  assert.equal(ativo.nomeDoBanco(1, true), 'app_matematica_9ano_teste');
  assert.equal(ativo.nomeDoBanco(2, false), 'app_matematica_9ano_a2');
  assert.equal(ativo.nomeDoBanco(4, true), 'app_matematica_9ano_teste_a4');
  assert.equal(ativo.chaveDoAluno('mat9_tema', 1, false), 'mat9_tema');
  assert.equal(ativo.chaveDoAluno('mat9_tema', 3, true), 'teste_mat9_tema_a3');
});

test('número ativo: vazio, estragado ou sem armazenamento vira 1', () => {
  limpar();
  assert.equal(ativo.lerNumeroAtivo(), 1);
  for (const ruim of ['0', '5', '-1', '2.5', 'abc', '']) {
    mem.mat9_aluno_ativo = ruim;
    assert.equal(ativo.lerNumeroAtivo(), 1, `"${ruim}"`);
  }
  dados.marcarAtivo(3);
  assert.equal(ativo.lerNumeroAtivo(), 3);
  quebrado = true;
  assert.equal(ativo.lerNumeroAtivo(), 1);
  limpar();
});

test('senha: só 4 números', () => {
  assert.ok(regras.senhaValida('0427'));
  for (const ruim of ['', '123', '12345', '12a4', ' 1234', null, undefined]) assert.ok(!regras.senhaValida(ruim), String(ruim));
});

test('lista: descarta o estragado e o repetido, e põe em ordem', () => {
  assert.deepEqual(regras.normalizarLista('x'), []);
  const lista = regras.normalizarLista([{ n: 2, nome: ' Bia ', sal: 's', senha: 'h' }, null, { n: 9, nome: 'Fora' }, { n: 3, nome: ' ' },
    { n: 1, nome: 'Ana' }, { n: 2, nome: 'Outra' }]);
  assert.deepEqual(lista, [{ n: 1, nome: 'Ana', sal: null, senha: null }, { n: 2, nome: 'Bia', sal: 's', senha: 'h' }]);
});

test('até 4 alunos; quem sai libera o número', () => {
  let lista = [];
  for (const nome of ['Ana', 'Bia', 'Caio', 'Davi']) {
    assert.equal(regras.precisaEscolher(lista), lista.length > 1);
    lista = regras.guardarAluno(lista, { n: regras.proximoNumero(lista), nome });
  }
  assert.deepEqual(lista.map((a) => a.n), [1, 2, 3, 4]);
  assert.equal(regras.proximoNumero(lista), null);
  lista = regras.tirarAluno(lista, 2);
  assert.equal(regras.proximoNumero(lista), 2);
  assert.deepEqual(regras.guardarAluno(lista, { n: 3, nome: 'Carla' }).map((a) => a.nome), ['Ana', 'Carla', 'Davi']);
  assert.throws(() => regras.guardarAluno(lista, { n: 5, nome: 'Eva' }), RangeError);
});

test('senha guardada embaralhada, diferente para cada aluno', async () => {
  limpar();
  await dados.registrarAluno({ n: 1, nome: 'Ana', senha: '1234' });
  await dados.registrarAluno({ n: 2, nome: 'Bia', senha: '1234' });
  const [ana, bia] = dados.lerAlunos();
  assert.match(ana.senha, /^[0-9a-f]{64}$/);
  assert.notEqual(ana.senha, bia.senha, 'a mesma senha não sai igual');
  assert.ok(!JSON.parse(mem.mat9_alunos).some((a) => a.senha.includes('1234') && a.senha.length < 64));
  assert.ok(await dados.conferirSenha(1, '1234'));
  assert.ok(!(await dados.conferirSenha(1, '4321')));
  assert.ok(!(await dados.conferirSenha(1, '12')));
  assert.ok(!(await dados.conferirSenha(4, '1234')), 'aluno que não existe');
  await dados.registrarAluno({ n: 1, nome: 'Ana', senha: '9876' });
  assert.ok(await dados.conferirSenha(1, '9876') && !(await dados.conferirSenha(1, '1234')), 'senha trocada');
  await assert.rejects(dados.registrarAluno({ n: 3, nome: 'Caio', senha: '1' }), RangeError);
  assert.equal(dados.lerAlunos().length, 2);
});

test('aluno sem senha não entra com nenhuma; lista estragada vira vazia; falha ao gravar aparece', async () => {
  limpar();
  dados.gravarAlunos([{ n: 1, nome: 'Ana' }]);
  assert.ok(!(await dados.conferirSenha(1, '1234')));
  mem.mat9_alunos = '{quebrado';
  assert.deepEqual(dados.lerAlunos(), []);
  quebrado = true;
  assert.throws(() => dados.gravarAlunos([{ n: 1, nome: 'Ana' }]));
  limpar();
});

test('nome repetido ignora maiúsculas, acentos e espaços; primeiro nome', () => {
  const lista = [{ n: 1, nome: 'José  Souza' }];
  assert.equal(regras.nomeRepetido(lista, ' jose SOUZA '), true);
  assert.equal(regras.nomeRepetido(lista, 'José Lima'), false);
  assert.equal(regras.primeiroNome(' Ana Souza '), 'Ana');
  assert.equal(regras.primeiroNome(undefined), '');
});

test('sem sessionStorage, o app pergunta de novo em vez de quebrar', () => {
  assert.equal(dados.jaEntrou(), false);
  assert.doesNotThrow(() => dados.marcarEntrada(1));
});

test('nome da lista acompanha o do cadastro; sem lista, ou sem espaço, nada quebra', async () => {
  limpar();
  dados.sincronizarNome('Ana');
  assert.deepEqual(dados.lerAlunos(), []);
  await dados.registrarAluno({ n: 1, nome: 'Ana', senha: '1234' });
  dados.sincronizarNome('Ana Souza');
  assert.equal(dados.lerAlunos()[0].nome, 'Ana Souza');
  assert.equal(await dados.conferirSenha(1, '1234'), true, 'a senha continua a mesma');
  const gravar = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = () => { throw new Error('cheio'); };
  assert.doesNotThrow(() => dados.sincronizarNome('Outra'));
  globalThis.localStorage.setItem = gravar;
  assert.equal(dados.lerAlunos()[0].nome, 'Ana Souza');
  limpar();
});
