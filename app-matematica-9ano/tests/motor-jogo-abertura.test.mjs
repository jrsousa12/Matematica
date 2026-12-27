import test from 'node:test';
import assert from 'node:assert/strict';
import { contarPorHabilidade, opcoesDeHabilidade, falaDoRecorde } from '../js/motor/jogo-abertura.js';

test('conta as unidades por habilidade, com uma ou várias por item', () => {
  const itens = [{ habilidade: 'a' }, { habilidades: ['a', 'b'] }, {}];
  assert.deepEqual(contarPorHabilidade(itens), { a: 2, b: 1 });
  assert.deepEqual(contarPorHabilidade([{ habilidade: 'a', pares: [1, 2, 3] }], (c) => c.pares.length), { a: 3 });
  assert.deepEqual(contarPorHabilidade(null), {});
});

test('só a habilidade que enche uma partida pode ser escolhida sozinha', () => {
  const r = opcoesDeHabilidade({ a: 12, b: 4, c: 30 }, 10, [{ codigo: 'a' }, 'b', 'd']);
  assert.equal(r.total, 2); // c não foi liberada e d não tem conteúdo
  assert.deepEqual(r.sozinhas, [{ codigo: 'a', quantos: 12 }]);
});

test('com uma habilidade só, ou nenhuma que encha a partida, não há o que escolher', () => {
  assert.deepEqual(opcoesDeHabilidade({ a: 12 }, 10, ['a']).sozinhas, []);
  assert.deepEqual(opcoesDeHabilidade({ a: 4, b: 3 }, 8, ['a', 'b']).sozinhas, []);
});

test('fala do astronauta conforme o recorde', () => {
  assert.equal(falaDoRecorde(undefined, 10).titulo, 'Primeira partida!');
  assert.deepEqual(falaDoRecorde(7, 10), { titulo: 'Seu recorde é 7.', frase: 'Vamos passar dele?' });
  assert.equal(falaDoRecorde(10, 10).frase, 'Consegue repetir?');
});
