// Regras puras do "Jogo da memória" (F8.1): cartas, par, aprovação e só habilidades liberadas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montarCartas, formamPar, aprovado, montarPartida, PARES_POR_TABULEIRO, TABULEIROS_POR_PARTIDA } from '../js/motor/jogo-memoria.js';

const dados = JSON.parse(readFileSync(new URL('../js/data/jogos-memoria.json', import.meta.url), 'utf8'));
const pares = (p) => Array.from({ length: 5 }, (_, i) => [`${p}${i}a`, `${p}${i}b`]);
const conjuntos = [{ id: 'x', titulo: 'X', dica: 'd', habilidade: 'H1', pares: pares('x') }, { id: 'y', titulo: 'Y', dica: 'd', habilidade: 'H2', pares: pares('y') }];

test('cada par vira duas cartas e só as duas faces do mesmo par combinam', () => {
  const c = montarCartas([['2³', '8'], ['5²', '25']]);
  assert.equal(c.length, 4);
  const a = c.find((x) => x.id === '0a'); const b = c.find((x) => x.id === '0b'); const o = c.find((x) => x.id === '1a');
  assert.equal(formamPar(a, b), true);
  assert.equal(formamPar(a, o), false);
  assert.equal(formamPar(a, a), false);
});

test('aprovado: até um erro por par', () => {
  assert.equal(aprovado(0), true);
  assert.equal(aprovado(PARES_POR_TABULEIRO), true);
  assert.equal(aprovado(PARES_POR_TABULEIRO + 1), false);
});

test('a partida só usa habilidades liberadas e tem 3 tabuleiros de 8 cartas', () => {
  assert.deepEqual(montarPartida(conjuntos, []), []);
  const p = montarPartida(conjuntos, ['H1']);
  assert.equal(p.length, TABULEIROS_POR_PARTIDA);
  assert.ok(p.every((t) => t.conjunto === 'x' && t.cartas.length === PARES_POR_TABULEIRO * 2));
  assert.deepEqual(new Set(montarPartida(conjuntos, ['H1', 'H2']).map((t) => t.conjunto)).size >= 1, true);
});

test('dados: faces de cada conjunto são todas diferentes e há pares suficientes', () => {
  for (const c of dados.conjuntos) {
    assert.ok(c.pares.length >= PARES_POR_TABULEIRO, c.id);
    const faces = c.pares.flat();
    assert.equal(new Set(faces).size, faces.length, `${c.id}: face repetida`);
  }
});
