// Senha esquecida: o código A-XXXX serve só para o aluno dono, só uma vez, e erro de digitação não passa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarCodigoSenha, lerCodigoSenha, limparRa, MAX_SORTEIO_SENHA, raValido } from '../js/motor/senha-esquecida.js';
import { normalizarLista } from '../js/motor/alunos-aparelho.js';

// Os mesmos 31 símbolos do código do aluno (js/motor/cadastro.js, que não abre sem banco).
const SIMBOLOS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

test('todo sorteio gera um código que o próprio aluno consegue usar', () => {
  const vistos = new Set();
  for (let s = 0; s <= MAX_SORTEIO_SENHA; s++) {
    const c = criarCodigoSenha('K7P2QX', s);
    assert.match(c, /^A-[2-9A-HJ-NP-Z]{4}$/);
    assert.deepEqual(lerCodigoSenha(c, 'K7P2QX'), { valido: true, usado: false, codigo: c });
    vistos.add(c);
  }
  assert.equal(vistos.size, 1024, 'cada sorteio dá um código diferente');
});

test('o código de um aluno quase nunca serve para outro (perto de 1 em 1.024)', () => {
  let semente = 7;
  const sorteio = () => { semente = (semente * 48271) % 2147483647; return semente / 2147483647; };
  const gerarCodigoAluno = () => Array.from({ length: 6 }, () => SIMBOLOS[Math.floor(sorteio() * SIMBOLOS.length)]).join('');
  let passou = 0;
  for (let i = 0; i < 20000; i++) {
    const [a, b] = [gerarCodigoAluno(), gerarCodigoAluno()];
    if (a !== b && lerCodigoSenha(criarCodigoSenha(a, i % 1024), b).valido) passou += 1;
  }
  assert.ok(passou < 45, `${passou} de 20.000 (o esperado é 20)`);
});

test('professor que troca uma letra do código do aluno: a resposta não serve', () => {
  let passou = 0; let total = 0;
  for (let p = 0; p < 6; p++) for (const l of SIMBOLOS) {
    const errado = `${'K7P2QX'.slice(0, p)}${l}${'K7P2QX'.slice(p + 1)}`;
    if (errado === 'K7P2QX') continue;
    for (let s = 0; s < 50; s++) { total += 1; if (lerCodigoSenha(criarCodigoSenha(errado, s), 'K7P2QX').valido) passou += 1; }
  }
  assert.ok(passou / total < 0.003, `${passou} de ${total}`);
});

test('digitação: aceita minúsculas, espaços e a falta do tracinho; recusa o resto', () => {
  const c = criarCodigoSenha('K7P2QX', 5);
  assert.ok(lerCodigoSenha(` ${c.toLowerCase().replace('-', ' ')} `, 'k7p2-qx').valido);
  for (const ruim of ['', null, 'A-12', `T${c.slice(1)}`, 'A-0O1I', `${c}2`, c.slice(2)]) assert.ok(!lerCodigoSenha(ruim, 'K7P2QX').valido, String(ruim));
  assert.ok(!lerCodigoSenha(c, null).valido, 'sem código de aluno, nenhum serve');
});

test('código já usado é reconhecido, e outro sorteio vale', () => {
  const c = criarCodigoSenha('K7P2QX', 5);
  assert.deepEqual(lerCodigoSenha(c, 'K7P2QX', [c]), { valido: false, usado: true, codigo: c });
  assert.ok(lerCodigoSenha(criarCodigoSenha('K7P2QX', 6), 'K7P2QX', [c]).valido);
});

test('código do aluno: limpa e confere; pedido impossível dá erro', () => {
  assert.equal(limparRa(' k7p2-qx '), 'K7P2QX');
  assert.ok(raValido('900001') && !raValido('K7') && !raValido('') && !raValido(undefined));
  assert.throws(() => criarCodigoSenha('K7', 1), RangeError);
  for (const s of [-1, 1024, 1.5]) assert.throws(() => criarCodigoSenha('K7P2QX', s), RangeError);
});

test('a lista guarda os códigos usados e descarta o estragado', () => {
  const [a, b] = normalizarLista([{ n: 1, nome: 'Ana', usados: ['A-2222', 7] }, { n: 2, nome: 'Bia', usados: 'x' }]);
  assert.deepEqual(a.usados, ['A-2222']);
  assert.ok(!('usados' in b));
});
