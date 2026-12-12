// Testes do tradutor de texto para fala (F2.1, js/motor/fala.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoParaFala, dividirFrases, notaDaVoz, escolherVoz } from '../js/motor/fala.js';

test('fração vira "sobre" (não entrega a leitura por extenso)', () => {
  assert.equal(textoParaFala('Como se lê a fração <span class="frac"><span>7</span><span>12</span></span>?'),
    'Como se lê a fração 7 sobre 12?');
  assert.equal(textoParaFala('Escreva 3/4 na forma decimal.'), 'Escreva 3 sobre 4 na forma decimal.');
});

test('potências, raízes e operações', () => {
  assert.equal(textoParaFala('2<sup>2</sup> × 3 × 5'), '2 ao quadrado vezes 3 vezes 5');
  assert.equal(textoParaFala('x<sup>3</sup> e 10<sup>5</sup>'), 'x ao cubo e 10 elevado a 5');
  assert.equal(textoParaFala('√49 + ∛8 = 9'), 'raiz quadrada de 49 mais raiz cúbica de 8 igual a 9');
  assert.equal(textoParaFala('12 ÷ 4 − 1'), '12 dividido por 4 menos 1');
});

test('negativos, porcentagem, graus e comparações', () => {
  assert.equal(textoParaFala('A temperatura foi de −3 °C.'), 'A temperatura foi de menos 3 graus Celsius.');
  assert.equal(textoParaFala('Desconto de 25%'), 'Desconto de 25 por cento');
  assert.equal(textoParaFala('-5 &lt; 2'), 'menos 5 menor que 2');
  assert.equal(textoParaFala('Um ângulo de 90°'), 'Um ângulo de 90 graus');
});

test('tira destaque [[ ]], tags e espaços', () => {
  assert.equal(textoParaFala('O [[expoente]] diz <strong>quantas vezes</strong>.'), 'O expoente diz quantas vezes.');
  assert.equal(textoParaFala('Complete: 5 + ___ = 8'), 'Complete: 5 mais lacuna igual a 8');
  assert.equal(textoParaFala(''), '');
});

test('divide em frases sem cortar decimais', () => {
  assert.deepEqual(dividirFrases('Ana pagou R$ 3,50. Quanto sobrou? Resposta: 1.200 reais.'),
    ['Ana pagou R$ 3,50.', 'Quanto sobrou?', 'Resposta:', '1.200 reais.']);
  const longa = Array(40).fill('palavra').join(' ');
  assert.ok(dividirFrases(longa, 60).every((f) => f.length <= 60));
});

test('escolhe a voz mais natural em português do Brasil', () => {
  const vozes = [
    { name: 'English', lang: 'en-US' },
    { name: 'Joana', lang: 'pt-PT' },
    { name: 'Luciana', lang: 'pt-BR', localService: true },
    { name: 'Google português do Brasil', lang: 'pt-BR', localService: false }
  ];
  assert.equal(notaDaVoz(vozes[0]), -1);
  assert.equal(escolherVoz(vozes).name, 'Google português do Brasil');
  assert.equal(escolherVoz(vozes, 'Luciana').name, 'Luciana');
  assert.equal(escolherVoz(vozes, 'English').name, 'Google português do Brasil');
  assert.equal(escolherVoz([{ name: 'English', lang: 'en-US' }]), null);
});
