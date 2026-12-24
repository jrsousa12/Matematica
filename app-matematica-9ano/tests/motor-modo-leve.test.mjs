// Modo leve (P1d): pistas do aparelho, fluidez medida e a escolha do aluno.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinaisLentos, fluidezRuim, decidirLeve, LIMITES, ESCOLHAS_MODO_LEVE } from '../js/motor/modo-leve.js';

const quadros = (n, ms) => Array(n).fill(ms);

test('pistas do aparelho: núcleos, memória e economia de dados', () => {
  assert.equal(sinaisLentos({ nucleos: 2, memoria: 4 }), true);
  assert.equal(sinaisLentos({ nucleos: 8, memoria: 1 }), true);
  assert.equal(sinaisLentos({ nucleos: 8, memoria: 0.5 }), true);
  assert.equal(sinaisLentos({ nucleos: 8, memoria: 8, economia: true }), true);
  assert.equal(sinaisLentos({ nucleos: 4, memoria: 2, economia: false }), false);
  assert.equal(sinaisLentos({ nucleos: 6 }), false, 'iPhone não informa a memória: não conta');
  assert.equal(sinaisLentos({ nucleos: 0, memoria: undefined }), false, 'valor estranho não conta');
  assert.equal(sinaisLentos(), false);
});

test('fluidez: 1 em cada 4 quadros acima de 50 ms é ruim', () => {
  assert.equal(fluidezRuim(quadros(60, 16.7)), false, '60 quadros por segundo');
  assert.equal(fluidezRuim([...quadros(30, 16), ...quadros(10, 80)]), true, '10 de 40 lentos');
  assert.equal(fluidezRuim([...quadros(31, 16), ...quadros(9, 80)]), false, '9 de 40 lentos');
  assert.equal(fluidezRuim(quadros(LIMITES.minQuadros - 1, 120)), false, 'poucos quadros: não deu para medir');
  assert.equal(fluidezRuim([...quadros(25, 100), NaN, -5, 0]), true, 'ignora valores inválidos');
  assert.equal(fluidezRuim(), false);
});

test('decisão: "completo" vence; no automático basta uma pista', () => {
  assert.deepEqual(ESCOLHAS_MODO_LEVE, ['auto', 'completo']);
  const fraco = { nucleos: 2 };
  assert.equal(decidirLeve({ sinais: fraco }), true);
  assert.equal(decidirLeve({ medidoLento: true }), true);
  assert.equal(decidirLeve({ escolha: 'completo', sinais: fraco, medidoLento: true }), false);
  assert.equal(decidirLeve({ sinais: { nucleos: 8, memoria: 8 }, medidoLento: false }), false);
  assert.equal(decidirLeve(), false);
});
