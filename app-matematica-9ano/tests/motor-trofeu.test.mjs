// Troféu em 3D: o modelo sai inteiro e bem formado, e o roteiro da animação vai do pequeno ao cartão sem saltos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarTrofeu, curva, raioDaTaca, MATERIAL, NUMEROS_POR_PONTO } from '../js/motor/trofeu-modelo.js';
import { quadroDoTrofeu, TEMPOS, DURACAO, FRENTE, INCLINACAO } from '../js/motor/trofeu-animacao.js';

test('modelo: triângulos inteiros, direções de tamanho 1, os 4 materiais e dentro da moldura', () => {
  const v = montarTrofeu();
  assert.equal(v.length % (NUMEROS_POR_PONTO * 3), 0);
  const materiais = new Set();
  let [maxX, minX, maxY, minY] = [0, 0, 0, 0];
  for (let i = 0; i < v.length; i += NUMEROS_POR_PONTO) {
    const [x, y, z, a, b, c, m] = v.subarray(i, i + NUMEROS_POR_PONTO);
    if (![x, y, z].every(Number.isFinite) || Math.abs(Math.hypot(a, b, c) - 1) > 1e-3) assert.fail(`ponto ${i} malformado`);
    maxX = Math.max(maxX, x); minX = Math.min(minX, x); maxY = Math.max(maxY, y); minY = Math.min(minY, y);
    materiais.add(m);
  }
  assert.deepEqual([...materiais].sort(), Object.values(MATERIAL).sort());
  assert.ok(Math.abs(maxX + minX) < 1e-6, 'uma alça de cada lado, iguais');
  assert.ok(maxX < 1.15 && maxY < 1 && minY > -1.2, 'cabe na tela');
});

test('curva passa pelos pontos dados e a taça abre para cima', () => {
  const c = curva([[0, 0], [1, 2], [3, 1]], 4);
  assert.equal(c.length, 9);
  assert.deepEqual([c[0], c[4], c[8]], [[0, 0], [1, 2], [3, 1]]);
  assert.ok(raioDaTaca(0.2) < raioDaTaca(0.5) && raioDaTaca(0.5) < raioDaTaca(0.8));
});

test('roteiro: surge pequeno, para de frente, voa e pousa', () => {
  const inicio = quadroDoTrofeu(0);
  assert.equal(inicio.fase, 'cresce');
  assert.equal(inicio.opacidade, 0);
  assert.ok(inicio.tamanho < 0.1 && inicio.giro < FRENTE - 18, 'pequeno, com 3 voltas pela frente');
  assert.ok(quadroDoTrofeu(TEMPOS.cresce * 0.8).tamanho > 1.1, 'passa um pouco do tamanho antes de parar');
  const parado = quadroDoTrofeu(TEMPOS.cresce);
  assert.deepEqual([parado.fase, parado.giro, parado.inclinacao, parado.tamanho, parado.voo], ['brilha', FRENTE, INCLINACAO, 1, 0]);
  const voo = quadroDoTrofeu(TEMPOS.cresce + TEMPOS.brilha + TEMPOS.voa / 2);
  assert.deepEqual([voo.fase, voo.voo, voo.arco], ['voa', 0.5, 1]);
  assert.deepEqual([quadroDoTrofeu(DURACAO).fase, quadroDoTrofeu(DURACAO).voo], ['fim', 1]);
});

test('roteiro sem saltos: de um quadro para o outro quase nada muda', () => {
  const volta = Math.PI * 2;
  for (let t = 0; t < DURACAO; t += 4) {
    const a = quadroDoTrofeu(t), b = quadroDoTrofeu(t + 4);
    assert.ok(Math.abs(a.tamanho - b.tamanho) < 0.02 && Math.abs(a.voo - b.voo) < 0.03 && Math.abs(a.sobe - b.sobe) < 0.1, `salto em ${t} ms`);
    const d = Math.abs(a.giro - b.giro) % volta;
    assert.ok(Math.min(d, volta - d) < 0.15, `giro salta em ${t} ms`);
  }
});
